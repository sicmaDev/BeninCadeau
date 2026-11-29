"use client";

import { ArrowRight, Briefcase, Check, CreditCard, Gift, MapPin, MessageCircle, Sparkles, Truck } from "lucide-react";
import { useRouter } from "@/lib/context";
import { ADDRESS, whatsappLink } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";

const VALUES = [
  {
    icon: Gift,
    title: "Sélection soignée",
    desc: "Chaque produit de notre catalogue est sélectionné pour sa qualité et son caractère unique. Pas de produits génériques, que des cadeaux qui marquent.",
  },
  {
    icon: Truck,
    title: "Livraison rapide",
    desc: "Livraison en 24h à Cotonou et sous 48h partout au Bénin. Parce qu'un cadeau urgent ne doit jamais être en retard.",
  },
  {
    icon: Sparkles,
    title: "Personnalisation",
    desc: "Ajoutez un message personnel, un prénom à graver ou une couleur souhaitée. Chaque cadeau devient unique.",
  },
];

const FACTS = [
  { icon: MapPin, title: "Basés à Cotonou", text: ADDRESS },
  { icon: Truck, title: "Livraison au Bénin", text: "24h à Cotonou, 48h ailleurs, emballage soigné" },
  { icon: CreditCard, title: "Paiement mobile", text: "FedaPay : MTN MoMo, Moov Money ou carte" },
  { icon: Briefcase, title: "Entreprises", text: "Goodies et cadeaux d'entreprise sur mesure" },
];

export default function AboutPage() {
  const { navigate } = useRouter();

  return (
    <>
      <PageHeader
        crumbs={[{ label: "À propos" }]}
        title="À propos de Bénin Cadeau"
        description="Depuis Cotonou, nous vous aidons à faire plaisir avec des cadeaux soigneusement choisis, emballés et livrés."
      />

      {/* Histoire */}
      <Container className="py-6 md:py-8">
        <Card className="gap-0 overflow-hidden p-0 md:grid md:grid-cols-2">
          <div className="aspect-[16/10] bg-muted md:aspect-auto">
            <img
              src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200&auto=format&fit=crop&q=80"
              alt="Coffret cadeau Bénin Cadeau"
              className="size-full object-cover"
            />
          </div>
          <CardContent className="flex flex-col justify-center gap-4 p-6 md:p-10">
            <Badge variant="secondary" className="w-fit">
              <Gift /> Notre mission
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Rendre chaque occasion inoubliable</h2>
            <div className="space-y-3 text-muted-foreground">
              <p>
                Bénin Cadeau est née d&apos;une conviction simple : offrir un cadeau doit être une expérience agréable,
                accessible et mémorable. Nous sélectionnons nos produits pour leur qualité, leur originalité et leur
                signification.
              </p>
              <p>
                Notre équipe se charge de l&apos;emballage et de la livraison de vos cadeaux avec le plus grand soin, pour
                que chaque boîte déballée soit un moment de joie.
              </p>
            </div>
            <ul className="space-y-2 text-sm">
              {["Cadeaux pour toutes les occasions", "Personnalisation : prénom, date ou message", "Solutions sur mesure pour les entreprises"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" /> {t}
                </li>
              ))}
            </ul>
            <Button className="w-fit" onClick={() => navigate("catalogue")}>
              Découvrir nos cadeaux <ArrowRight />
            </Button>
          </CardContent>
        </Card>
      </Container>

      {/* Valeurs */}
      <section className="border-y bg-muted/60 py-10 md:py-12">
        <Container>
          <SectionHeader title="Ce qui nous différencie" description="Trois engagements pris pour chaque commande." />
          <div className="grid gap-4 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="gap-0 py-5">
                <CardContent className="flex flex-col gap-3 px-5">
                  <span className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Infos pratiques */}
      <Container className="pt-10 md:pt-12">
        <SectionHeader title="En pratique" description="L'essentiel à savoir avant de commander." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="gap-0 py-4">
              <CardContent className="flex items-start gap-3 px-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>

      {/* CTA */}
      <Container className="py-10 md:py-12">
        <div className="flex flex-col gap-6 rounded-2xl bg-primary p-6 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-10">
          <div className="flex gap-4">
            <span className="hidden size-12 shrink-0 place-items-center rounded-xl bg-sun text-primary sm:grid">
              <Gift className="size-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold md:text-2xl">Prêt à faire plaisir ?</h2>
              <p className="mt-1 max-w-xl text-sm text-primary-foreground/75 md:text-base">
                Parcourez notre catalogue ou écrivez-nous sur WhatsApp pour une demande sur mesure.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button variant="sun" size="lg" onClick={() => navigate("catalogue")}>
              Voir le catalogue <ArrowRight />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              asChild
            >
              <a
                href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos cadeaux.")}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle /> WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
}
