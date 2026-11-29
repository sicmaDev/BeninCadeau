import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { prisma } from "@/utils/db";
import { Container, PageHeader } from "@/components/site";
import { Reveal } from "@/components/motion";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";
import { Button } from "@/app/components/ui/button";
import { whatsappLink } from "@/components/brand";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Questions fréquentes | Bénin Cadeau",
  description: "Commande, livraison, paiement, personnalisation, cadeaux d'entreprise : toutes les réponses à vos questions sur Bénin Cadeau.",
  alternates: { canonical: "/faq" },
};

// FAQ gérée depuis l'admin, regroupée par thème.
export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({
    where: { active: true },
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
  });
  const groups = [...new Set(faqs.map((f) => f.category))].map((category) => ({
    category,
    items: faqs.filter((f) => f.category === category),
  }));

  // Données structurées : Google peut afficher les réponses directement dans les résultats
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  let n = 0;
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHeader
        art="checking-boxes"
        crumbs={[{ label: "Questions fréquentes" }]}
        title="Questions fréquentes"
        description="Commande, livraison, paiement : les réponses aux questions que l'on nous pose le plus souvent."
      />
      <Container className="max-w-3xl py-8 md:py-12">
        {groups.length > 0 && (
          <nav className="mb-8 flex flex-wrap justify-center gap-2" aria-label="Thèmes">
            {groups.map((g) => (
              <a
                key={g.category}
                href={`#${encodeURIComponent(g.category)}`}
                className="rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {g.category}
              </a>
            ))}
          </nav>
        )}

        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.category} id={encodeURIComponent(g.category)} className="scroll-mt-28">
              <h2 className="mb-4 text-xl font-bold tracking-tight">{g.category}</h2>
              <Accordion type="single" collapsible className="flex flex-col gap-3">
                {g.items.map((f) => {
                  const i = ++n;
                  return (
                    <Reveal key={f.id} index={i % 6}>
                      <AccordionItem
                        value={`faq-${f.id}`}
                        className="rounded-2xl border bg-card px-4 shadow-sm transition-shadow last:border-b data-[state=open]:border-primary/40 data-[state=open]:shadow-lg md:px-5"
                      >
                        <AccordionTrigger className="items-center gap-3 text-base hover:no-underline">
                          <span className="flex items-center gap-3">
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sun text-sm font-extrabold text-ink">{i}</span>
                            {f.question}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="whitespace-pre-line pl-11 text-muted-foreground">{f.answer}</AccordionContent>
                      </AccordionItem>
                    </Reveal>
                  );
                })}
              </Accordion>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl bg-primary p-6 text-center text-primary-foreground md:p-8">
          <p className="text-lg font-bold">Vous ne trouvez pas votre réponse ?</p>
          <p className="text-sm text-primary-foreground/75">Notre équipe vous répond rapidement, par message ou par téléphone.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button variant="sun" asChild>
              <Link href="/contact">Nous écrire</Link>
            </Button>
            <Button variant="outline" className="border-white/30 bg-white/10 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground" asChild>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"><MessageCircle /> WhatsApp</a>
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
