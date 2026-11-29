"use client";

import {
  ArrowRight,
  Check,
  CreditCard,
  Gift,
  MapPin,
  MessageCircle,
  PackageCheck,
  PenLine,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { useRouter } from "@/lib/context";
import { ADDRESS, whatsappLink } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { FlowLines, Star } from "@/components/decor";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/app/components/ui/utils";

const VALUES = [
  {
    icon: Gift,
    art: "gift",
    title: "Sélection soignée",
    desc: "Chaque produit est choisi pour sa qualité et son caractère. Pas de produits génériques, que des cadeaux qui marquent.",
    tone: "bg-primary text-primary-foreground",
    muted: "text-primary-foreground/75",
    chip: "bg-sun text-ink",
  },
  {
    icon: Truck,
    art: "delivery",
    title: "Livraison rapide",
    desc: "24h à Cotonou, 48h partout au Bénin. Parce qu'un cadeau attendu ne doit jamais être en retard.",
    tone: "bg-sun text-ink",
    muted: "text-ink/75",
    chip: "bg-primary text-primary-foreground",
  },
  {
    icon: Sparkles,
    art: "sign-up",
    title: "Personnalisation",
    desc: "Un message, un prénom à graver, une couleur souhaitée : chaque cadeau devient unique.",
    tone: "border bg-card text-foreground",
    muted: "text-muted-foreground",
    chip: "bg-secondary text-primary",
  },
];

const JOURNEY = [
  { icon: ShoppingBag, title: "Vous commandez", text: "Sur le site ou sur WhatsApp, avec votre message personnalisé." },
  { icon: CreditCard, title: "Paiement sécurisé", text: "MTN MoMo, Moov Money ou carte, via FedaPay." },
  { icon: Gift, title: "On prépare", text: `Emballage soigné depuis notre boutique : ${ADDRESS}.` },
  { icon: PackageCheck, title: "On livre", text: "24h à Cotonou, 48h ailleurs, suivi avec votre numéro." },
];

export default function AboutPage() {
  const { navigate } = useRouter();

  return (
    <>
      <PageHeader
        art="team-spirit"
        crumbs={[{ label: "À propos" }]}
        title="À propos de Bénin Cadeau"
        description="Depuis Cotonou, nous vous aidons à faire plaisir avec des cadeaux choisis, emballés et livrés avec soin."
      />

      {/* Mission */}
      <section className="relative overflow-hidden py-12 md:py-16">
        <svg viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          <path d="M-20 420 C 260 300, 520 520, 820 380 S 1300 200, 1460 300" fill="none" strokeWidth="2" className="stroke-sun/40" />
          <path d="M-20 120 C 240 40, 520 220, 780 120 S 1220 0, 1460 80" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/15" />
        </svg>
        <Container className="relative grid items-center gap-12 lg:grid-cols-2">
          {/* Composition visuelle */}
          <div className="relative mx-auto h-[360px] w-full max-w-[520px] sm:h-[440px]">
            <div className="absolute inset-x-[8%] inset-y-[6%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
            <div className="absolute right-[10%] top-[4%] size-24 rounded-full bg-sun/70" />
            <div className="absolute bottom-[8%] left-[6%] size-14 rounded-full bg-primary/15" />
            <img src="/illustrations/send-gift.svg" alt="Cadeau remis avec le sourire" className="absolute inset-0 m-auto w-[92%]" />
            <Star className="absolute left-[4%] top-[12%] size-6 text-sun" />
            <Star className="absolute bottom-[18%] right-[2%] size-4 text-primary/40" />

            <div className="absolute left-0 top-[18%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-sun text-ink"><Truck className="size-4" /></span>
              <span>
                <span className="block text-sm font-semibold">Livré en 24h</span>
                <span className="block text-xs text-muted-foreground">à Cotonou</span>
              </span>
            </div>
            <div className="absolute bottom-[6%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><PenLine className="size-4" /></span>
              <span>
                <span className="block text-sm font-semibold">Personnalisable</span>
                <span className="block text-xs text-muted-foreground">prénom, date, message</span>
              </span>
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <Gift className="size-3.5" /> Notre mission
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[44px]">
              Rendre chaque occasion{" "}
              <span className="relative whitespace-nowrap text-primary">
                inoubliable
                <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                  <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun" />
                </svg>
              </span>
            </h2>
            <p className="mt-6 text-base text-muted-foreground sm:text-lg">
              Bénin Cadeau est née d&apos;une conviction simple : offrir doit être une expérience agréable, accessible et
              mémorable. Nous choisissons nos produits pour leur qualité, leur originalité et leur sens.
            </p>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              Notre équipe emballe et livre chaque commande avec soin, pour que chaque boîte ouverte soit un moment de joie.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {["Cadeaux pour toutes les occasions", "Prénom, date ou message gravé", "Coffrets sur mesure pour les entreprises", "Conseil direct sur WhatsApp"].map((t) => (
                <li key={t} className="flex items-center gap-2.5 text-sm font-medium">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sun text-ink"><Check className="size-3.5" strokeWidth={3} /></span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="xl" onClick={() => navigate("catalogue")}>
                Découvrir nos cadeaux <ArrowRight />
              </Button>
              <Button size="xl" variant="outline" asChild>
                <a href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos cadeaux.")} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> Nous écrire
                </a>
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Valeurs */}
      <section className="border-y bg-muted/60 py-12 md:py-16">
        <Container>
          <SectionHeader title="Ce qui nous différencie" description="Trois engagements pris pour chaque commande." />
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {VALUES.map(({ icon: Icon, art, title, desc, tone, muted, chip }, i) => (
              <div key={title} className={cn("relative min-h-64 overflow-hidden rounded-2xl p-6 shadow-sm", tone)}>
                <img
                  src={`/illustrations/${art}.svg`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-8 -right-10 w-56 opacity-25"
                />
                <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 size-52 opacity-20">
                  <circle cx="100" cy="100" r="80" fill="none" strokeWidth="2" strokeDasharray="5 8" className="stroke-current" />
                </svg>
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className={cn("grid size-12 place-items-center rounded-xl shadow-md", chip)}>
                      <Icon className="size-6" />
                    </span>
                    <span className="text-5xl font-extrabold opacity-20">0{i + 1}</span>
                  </div>
                  <p className="mt-5 text-xl font-bold">{title}</p>
                  <p className={cn("mt-2 max-w-[17rem] text-sm leading-relaxed", muted)}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Parcours */}
      <section className="py-12 md:py-16">
        <Container>
          <SectionHeader
            className="justify-center text-center"
            title="Le parcours de votre cadeau"
            description="De votre commande jusqu'au sourire de la personne qui le reçoit."
          />
          <div className="relative">
            {/* Chemin courbe sous les étapes (desktop) */}
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2 hidden h-28 w-full lg:block">
              <path
                d="M150 60 C 260 -10, 380 130, 450 60 S 640 -10, 750 60 S 940 130, 1050 60"
                fill="none"
                strokeWidth="3"
                strokeDasharray="8 10"
                strokeLinecap="round"
                className="stroke-primary/35"
              />
              <path d="M1036 50 L1052 60 L1036 72" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary/60" />
            </svg>
            {/* Ligne verticale ondulée (mobile et tablette) */}
            <svg viewBox="0 0 40 400" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute bottom-10 left-7 top-10 w-10 lg:hidden">
              <path d="M20 0 C 40 60, 0 140, 20 200 S 40 340, 20 400" fill="none" strokeWidth="3" strokeDasharray="8 10" strokeLinecap="round" className="stroke-primary/35" />
            </svg>

            <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
              {JOURNEY.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex gap-5 lg:flex-col lg:items-center lg:text-center">
                  <span
                    className={cn(
                      "relative grid size-14 shrink-0 place-items-center rounded-full shadow-lg ring-8 ring-background lg:size-[72px]",
                      i % 2 === 0 ? "bg-primary text-primary-foreground" : "bg-sun text-ink"
                    )}
                  >
                    <Icon className="size-6 lg:size-7" />
                    <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-card text-xs font-bold text-foreground shadow">
                      {i + 1}
                    </span>
                  </span>
                  <div className="lg:mt-5">
                    <p className="text-lg font-bold">{title}</p>
                    <p className="mt-1 max-w-xs text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <Container className="pb-12 md:pb-16">
        <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground md:p-12 lg:grid-cols-[1fr_300px]">
          <FlowLines className="-z-10" />
          <div className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-sun/20 blur-3xl" />
          <div>
            <h2 className="text-2xl font-extrabold md:text-4xl">
              Prêt à faire <span className="text-sun">plaisir</span> ?
            </h2>
            <p className="mt-3 max-w-xl text-primary-foreground/80 md:text-lg">
              Parcourez le catalogue ou écrivez-nous sur WhatsApp pour une demande sur mesure : nous trouvons le cadeau ensemble.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button variant="sun" size="xl" onClick={() => navigate("catalogue")}>
                Voir le catalogue <ArrowRight />
              </Button>
              <Button
                variant="outline"
                size="xl"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                asChild
              >
                <a href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos cadeaux.")} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> WhatsApp
                </a>
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-primary-foreground/70">
              <MapPin className="size-4 text-sun" /> {ADDRESS}
            </p>
          </div>
          <img src="/illustrations/gifts.svg" alt="" aria-hidden="true" loading="lazy" className="mx-auto hidden w-full max-w-xs drop-shadow-2xl lg:block" />
        </div>
      </Container>
    </>
  );
}
