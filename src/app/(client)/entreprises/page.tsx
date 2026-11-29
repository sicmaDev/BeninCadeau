import type { Metadata } from "next";
import { Gift, PenLine, Truck, Users, Receipt } from "lucide-react";
import { prisma } from "@/utils/db";
import { toStringList } from "@/utils/catalogue";
import { toClientProducts } from "@/utils/products";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { Reveal, Tilt } from "@/components/motion";
import ProductCard from "@/components/ProductCard";
import QuoteForm from "@/components/QuoteForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cadeaux d'entreprise au Bénin | Bénin Cadeau",
  description: "Coffrets personnalisés pour vos clients et vos équipes, devis selon vos quantités et livraison à chaque destinataire à Cotonou et partout au Bénin.",
  alternates: { canonical: "/entreprises" },
};

const BENEFITS = [
  { icon: PenLine, title: "À vos couleurs", text: "Logo, carte au nom de chaque destinataire, emballage aux couleurs de l'entreprise." },
  { icon: Users, title: "En quantité", text: "De 10 à plusieurs centaines de cadeaux, avec un prix dégressif." },
  { icon: Truck, title: "Livraison à chacun", text: "Nous livrons chaque destinataire à son adresse, à Cotonou et partout au Bénin." },
  { icon: Receipt, title: "Facture au nom de la société", text: "Devis, bon de commande et facture pour votre comptabilité." },
];

const STEPS = [
  { title: "Vous décrivez votre projet", text: "Occasion, nombre de cadeaux, budget et date : le formulaire prend deux minutes." },
  { title: "Nous proposons une sélection", text: "Sous 24 h ouvrées, un devis détaillé avec photos des cadeaux proposés." },
  { title: "Nous préparons et livrons", text: "Personnalisation, emballage et livraison à chaque destinataire, à la date voulue." },
];

// Page « Entreprises » : offre B2B et formulaire de devis.
export default async function EntreprisesPage() {
  const rows = await prisma.product.findMany({
    where: { active: true },
    include: { category: { select: { slug: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  const selection = await toClientProducts(rows.filter((p) => toStringList(p.occasions).includes("entreprise")).slice(0, 4));

  return (
    <div>
      <PageHeader
        art="team-spirit"
        crumbs={[{ label: "Entreprises" }]}
        title="Cadeaux d'entreprise"
        description="Clients, partenaires, équipes : des coffrets à votre image, livrés à chaque destinataire."
      />

      <Container className="py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <div>
            <SectionHeader title="Pourquoi Bénin Cadeau ?" description="Un seul interlocuteur, du choix des cadeaux à la livraison." />
            <div className="grid gap-3 sm:grid-cols-2">
              {BENEFITS.map(({ icon: Icon, title, text }, i) => (
                <Reveal key={title} index={i}>
                  <Tilt className="h-full">
                    <div className="h-full rounded-2xl border bg-card p-5 shadow-sm">
                      <span className="grid size-11 place-items-center rounded-xl bg-primary text-sun shadow-md">
                        <Icon className="size-5" />
                      </span>
                      <p className="mt-3 font-bold">{title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                    </div>
                  </Tilt>
                </Reveal>
              ))}
            </div>

            <ol className="mt-8 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="text-3xl font-extrabold text-sun">0{i + 1}</span>
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div id="devis" className="scroll-mt-28">
            <QuoteForm />
          </div>
        </div>
      </Container>

      {selection.length > 0 && (
        <section className="border-t bg-muted/60 py-10 md:py-12">
          <Container>
            <SectionHeader title="Idées pour les entreprises" description="Quelques cadeaux souvent choisis, personnalisables à vos couleurs." />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {selection.map((p, i) => (
                <Reveal key={p.id} index={i}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Gift className="size-4 text-primary" /> Tout le catalogue peut être commandé en quantité.
            </p>
          </Container>
        </section>
      )}
    </div>
  );
}
