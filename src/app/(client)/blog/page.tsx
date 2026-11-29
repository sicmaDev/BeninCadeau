import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { prisma } from "@/utils/db";
import { Container, EmptyState, PageHeader } from "@/components/site";
import { Reveal, Tilt } from "@/components/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conseils et idées cadeaux | Blog Bénin Cadeau",
  description: "Nos idées et conseils pour choisir, personnaliser et offrir le bon cadeau, pour chaque occasion.",
  alternates: { canonical: "/blog" },
};

const dateFr = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, publishedAt: true, createdAt: true },
  });
  const [first, ...rest] = posts;

  return (
    <div>
      <PageHeader
        art="gifts"
        crumbs={[{ label: "Blog" }]}
        title="Idées et conseils cadeaux"
        description="Pour trouver l'inspiration et offrir le bon cadeau au bon moment."
      />
      <Container className="py-8 md:py-12">
        {!first ? (
          <EmptyState icon={CalendarDays} title="Les premiers articles arrivent bientôt" />
        ) : (
          <>
            {/* Article à la une */}
            <Reveal>
              <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-3xl border bg-card shadow-sm transition-shadow hover:shadow-xl md:grid-cols-2">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted md:aspect-auto">
                  {first.coverImage && (
                    <img src={first.coverImage} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  <span className="absolute left-4 top-4 rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">À la une</span>
                </div>
                <div className="flex flex-col justify-center p-6 md:p-10">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" /> {dateFr(first.publishedAt ?? first.createdAt)}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight group-hover:text-primary md:text-3xl">{first.title}</h2>
                  <p className="mt-3 text-muted-foreground">{first.excerpt}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Lire l&apos;article <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>

            {rest.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p, i) => (
                  <Reveal key={p.id} index={i}>
                    <Tilt className="h-full">
                      <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-xl">
                        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                          {p.coverImage && (
                            <img src={p.coverImage} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <p className="text-xs text-muted-foreground">{dateFr(p.publishedAt ?? p.createdAt)}</p>
                          <h2 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug group-hover:text-primary">{p.title}</h2>
                          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{p.excerpt}</p>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-primary">
                            Lire <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                      </Link>
                    </Tilt>
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
}
