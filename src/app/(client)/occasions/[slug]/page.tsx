import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/utils/db";
import { OCCASIONS, OCCASION_TEXTS, toStringList } from "@/utils/catalogue";
import { toClientProducts } from "@/utils/products";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { Reveal } from "@/components/motion";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/app/components/ui/button";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const text = OCCASION_TEXTS[slug];
  if (!text) return { title: "Occasion introuvable | Bénin Cadeau" };
  return {
    title: `${text.title} livrés au Bénin | Bénin Cadeau`,
    description: text.intro.slice(0, 160),
    alternates: { canonical: `/occasions/${slug}` },
    openGraph: { title: text.title, description: text.intro },
  };
}

// Page d'atterrissage d'une occasion : texte d'accroche, sélection de produits, autres occasions.
export default async function OccasionPage({ params }: Props) {
  const { slug } = await params;
  const occasion = OCCASIONS.find((o) => o.slug === slug);
  const text = OCCASION_TEXTS[slug];
  if (!occasion || !text) notFound();

  const rows = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ orderItems: { _count: "desc" } }, { createdAt: "desc" }],
    include: { category: { select: { slug: true, name: true } } },
  });
  const products = await toClientProducts(rows.filter((p) => toStringList(p.occasions).includes(slug)));
  const others = OCCASIONS.filter((o) => o.slug !== slug && rows.some((p) => toStringList(p.occasions).includes(o.slug)));

  return (
    <div>
      <PageHeader
        art="gift"
        crumbs={[{ label: "Occasions" }, { label: occasion.label }]}
        title={text.title}
        description={text.intro}
      />
      <Container className="py-8 md:py-12">
        {products.length > 0 ? (
          <>
            <SectionHeader
              title={`${products.length} idée${products.length > 1 ? "s" : ""} pour ${occasion.label.toLowerCase()}`}
              action={
                <Button variant="ghost" asChild>
                  <Link href={`/catalogue?occasion=${slug}`}>
                    Filtrer dans le catalogue <ArrowRight />
                  </Link>
                </Button>
              }
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {products.map((p, i) => (
                <Reveal key={p.id} index={i}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <p className="text-center text-muted-foreground">Les idées pour cette occasion arrivent bientôt.</p>
        )}

        {others.length > 0 && (
          <div className="mt-12 rounded-2xl border bg-card p-5 md:p-6">
            <p className="font-semibold">Autres occasions</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {others.map((o) => (
                <Link
                  key={o.slug}
                  href={`/occasions/${o.slug}`}
                  className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {o.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
