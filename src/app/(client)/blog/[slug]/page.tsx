import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";
import { prisma } from "@/utils/db";
import { parseArticle } from "@/utils/catalogue";
import { Container, PageHeader } from "@/components/site";
import { Button } from "@/app/components/ui/button";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://benincadeau.com";
const dateFr = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

async function getPost(slug: string) {
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return post?.published ? post : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article introuvable | Bénin Cadeau" };
  const description = post.metaDescription || post.excerpt.slice(0, 160);
  return {
    title: `${post.title} | Blog Bénin Cadeau`,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: (post.publishedAt ?? post.createdAt).toISOString(),
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const blocks = parseArticle(post.content);
  const others = await prisma.blogPost.findMany({
    where: { published: true, id: { not: post.id } },
    orderBy: { publishedAt: "desc" },
    take: 2,
    select: { title: true, slug: true, coverImage: true },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: (post.publishedAt ?? post.createdAt).toISOString(),
    dateModified: post.updatedAt.toISOString(),
    ...(post.coverImage ? { image: `${SITE}${post.coverImage}` } : {}),
    author: { "@type": "Organization", name: "Bénin Cadeau" },
    publisher: { "@type": "Organization", name: "Bénin Cadeau", logo: { "@type": "ImageObject", url: `${SITE}/1-19.png` } },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHeader art="gifts" crumbs={[{ label: "Blog" }, { label: post.title }]} title={post.title} />
      <Container className="max-w-3xl py-8 md:py-12">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="size-4" /> Publié le {dateFr(post.publishedAt ?? post.createdAt)}
        </p>
        {post.coverImage && (
          <img src={post.coverImage} alt="" className="mt-4 aspect-[16/9] w-full rounded-2xl object-cover shadow-sm" />
        )}
        <p className="mt-6 text-lg font-medium leading-relaxed text-foreground">{post.excerpt}</p>
        <article className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted-foreground md:text-base">
          {blocks.map((b, i) =>
            b.type === "h2" ? (
              <h2 key={i} className="pt-4 text-xl font-bold tracking-tight text-foreground">{b.text}</h2>
            ) : (
              <p key={i} className="whitespace-pre-line">{b.text}</p>
            )
          )}
        </article>

        <div className="mt-10 flex flex-col items-start gap-3 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold">Envie de passer à l&apos;action ?</p>
          <Button variant="sun" asChild>
            <Link href="/catalogue">Voir les cadeaux <ArrowRight /></Link>
          </Button>
        </div>

        {others.length > 0 && (
          <div className="mt-10">
            <p className="mb-3 font-semibold">À lire aussi</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {others.map((o) => (
                <Link key={o.slug} href={`/blog/${o.slug}`} className="group flex items-center gap-3 rounded-xl border bg-card p-3 transition-shadow hover:shadow-md">
                  {o.coverImage && <img src={o.coverImage} alt="" loading="lazy" className="size-16 shrink-0 rounded-lg object-cover" />}
                  <span className="line-clamp-2 text-sm font-semibold group-hover:text-primary">{o.title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <Button variant="ghost" className="mt-8" asChild>
          <Link href="/blog"><ArrowLeft /> Tous les articles</Link>
        </Button>
      </Container>
    </div>
  );
}
