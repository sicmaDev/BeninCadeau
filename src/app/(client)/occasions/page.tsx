import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/utils/db";
import { OCCASIONS, toStringList } from "@/utils/catalogue";
import { Container, PageHeader } from "@/components/site";
import { Reveal } from "@/components/motion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Idées cadeaux par occasion | Bénin Cadeau",
  description: "Anniversaire, mariage, Saint-Valentin, naissance, fêtes : trouvez le cadeau idéal pour chaque occasion, livré à Cotonou et partout au Bénin.",
  alternates: { canonical: "/occasions" },
};

export default async function OccasionsPage() {
  const products = await prisma.product.findMany({ where: { active: true }, select: { images: true, occasions: true } });
  // Pour chaque occasion : nombre de produits et une photo d'illustration,
  // différente d'une carte à l'autre tant que c'est possible
  const used = new Set<string>();
  const cards = OCCASIONS.map((o) => {
    const images = products
      .filter((p) => toStringList(p.occasions).includes(o.slug))
      .map((p) => toStringList(p.images)[0])
      .filter(Boolean);
    const image = images.find((img) => !used.has(img)) ?? images[0];
    if (image) used.add(image);
    return { ...o, count: images.length, image };
  }).filter((o) => o.count > 0);

  return (
    <div>
      <PageHeader
        art="gifts"
        crumbs={[{ label: "Occasions" }]}
        title="Un cadeau pour chaque occasion"
        description="Choisissez le moment à célébrer, nous vous proposons les cadeaux qui vont avec."
      />
      <Container className="py-8 md:py-12">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {cards.map((o, i) => (
            <Reveal key={o.slug} index={i}>
              <Link
                href={`/occasions/${o.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-sm transition-shadow hover:shadow-xl sm:aspect-[4/3]"
              >
                {o.image && (
                  <img src={o.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sun">
                    {o.count} idée{o.count > 1 ? "s" : ""}
                  </p>
                  <p className="mt-0.5 text-base font-bold leading-snug sm:text-lg">{o.label}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-white/80 group-hover:text-sun">
                    Voir les cadeaux <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </div>
  );
}
