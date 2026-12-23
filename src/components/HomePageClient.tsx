"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  Gift,
  MessageCircle,
  PenLine,
  ShoppingBag,
  CreditCard,
  PackageCheck,
  Building2,
  Check,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Product } from "@/lib/context";
import { useRouter } from "@/lib/context";
import ProductCard, { formatPrice } from "@/components/ProductCard";
import { FlowLines, BlueBackdrop, Star, FlowArrow, GapArrow } from "@/components/decor";
import { Reveal, Tilt } from "@/components/motion";
import { cn } from "@/app/components/ui/utils";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent } from "@/app/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/app/components/ui/carousel";
import { Container, SectionHeader } from "@/components/site";
import { getCategoryIcon, getCategoryImage, whatsappLink } from "@/components/brand";
import { useFestiveTheme } from "@/lib/festive-theme";

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  count: number;
}

export interface Testimonial {
  id: number;
  rating: number;
  comment: string;
  author: string;
  productName: string;
  productSlug: string;
}

interface Props {
  categories: Category[];
  products: Product[];
  totalProducts: number;
  testimonials?: Testimonial[];
}

const HERO_IMAGE = "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=1200&auto=format&fit=crop&q=80";

function Hero({ categories, products, totalProducts }: Props) {
  const { navigate } = useRouter();
  const { isChristmas, theme } = useFestiveTheme();
  const showChristmasHero = isChristmas && theme.heroChristmas;
  const [query, setQuery] = useState("");
  const featured = products.find((p) => p.images[0] && p.images[0] !== "/1-19.png");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("catalogue", query.trim() ? { search: query.trim() } : {});
  };

  return (
    <section className="relative isolate overflow-hidden text-primary-foreground">
      <BlueBackdrop />
      <Star className="absolute left-[8%] top-16 size-5 text-sun/70" />
      <Star className="absolute right-[45%] top-10 hidden size-4 text-white/40 lg:block" />
      <Star className="absolute bottom-24 left-[46%] hidden size-6 text-sun/60 lg:block" />

      <Container className="relative grid items-center gap-10 pb-20 pt-10 md:pb-28 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
        <div>
          <span
            className={cn(
              "inline-flex animate-rise items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
              showChristmasHero
                ? "border-sun/45 bg-[#E0352B]/25 text-white shadow-sm"
                : "border-white/20 bg-white/10"
            )}
          >
            {showChristmasHero ? (
              <>
                <span aria-hidden="true">🎄</span> Spécial Noël · Cadeaux livrés partout au Bénin
              </>
            ) : (
              <>
                <Gift className="size-3.5 text-sun" /> Cadeaux livrés partout au Bénin
              </>
            )}
          </span>
          <h1 className="mt-5 animate-rise text-4xl font-extrabold [animation-delay:80ms] leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">
            Offrez un cadeau qui{" "}
            <span className="relative whitespace-nowrap text-sun">
              fait sourire
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun/60" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-xl animate-rise text-base text-primary-foreground/80 [animation-delay:160ms] sm:text-lg">
            Coffrets, fleurs, objets personnalisés et paniers garnis. Nous emballons avec soin et livrons en 24h à Cotonou.
          </p>

          <form onSubmit={submit} className="mt-7 flex max-w-xl animate-rise [animation-delay:240ms] items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-xl">
            <Search className="size-5 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Que voulez-vous offrir ?"
              className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base"
            />
            <Button type="submit" variant="sun" className="h-10 rounded-full px-5">
              Rechercher
            </Button>
          </form>

          <div className="mt-4 hidden animate-rise flex-wrap gap-2 [animation-delay:320ms] sm:flex">
            {categories.slice(0, 4).map((cat) => (
              <button
                key={cat.id}
                onClick={() => navigate("catalogue", { category: cat.slug })}
                className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-primary-foreground/85 transition-colors hover:border-sun hover:bg-sun hover:text-ink"
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="mt-8 hidden animate-rise flex-wrap gap-x-8 gap-y-4 [animation-delay:400ms] sm:flex">
            {[
              { icon: Gift, value: `${totalProducts} cadeaux`, label: "en boutique" },
              { icon: Truck, value: "24h", label: "livraison Cotonou" },
              { icon: ShieldCheck, value: "MoMo · Moov", label: "paiement sécurisé" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-white/10 text-sun"><Icon className="size-5" /></span>
                <div>
                  <p className="text-sm font-bold">{value}</p>
                  <p className="text-xs text-primary-foreground/65">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Composition visuelle */}
        <div className="relative mx-auto h-[280px] w-full max-w-[330px] animate-pop [animation-delay:200ms] sm:h-[440px] sm:max-w-[520px] lg:h-[480px]">
          <div className="absolute right-[4%] top-[4%] size-[78%] rounded-full bg-sun" />
          <div className="absolute right-[2%] top-0 size-[76%] overflow-hidden rounded-[58%_42%_47%_53%/48%_44%_56%_52%] border-[6px] border-white/20 shadow-2xl">
            <img src={HERO_IMAGE} alt="Coffrets cadeaux emballés" className="size-full object-cover" />
          </div>
          {showChristmasHero ? (
            <img
              src="/illustrations/hero-christmas.svg"
              alt="Sapin de Noël décoré et coffrets cadeaux Bénin Cadeau"
              className="absolute -bottom-5 -left-4 w-[58%] drop-shadow-2xl sm:-bottom-10 sm:-left-10 sm:w-[70%]"
            />
          ) : (
            <img
              src="/illustrations/hero-gift.svg"
              alt="Une personne émerveillée en recevant un cadeau"
              className="absolute -bottom-4 -left-3 w-[58%] drop-shadow-2xl sm:-bottom-10 sm:-left-10 sm:w-[74%]"
            />
          )}

          {featured && (
            <button
              onClick={() => navigate("product", { slug: featured.slug })}
              className="absolute left-0 top-[4%] flex w-48 animate-float items-center gap-2 rounded-xl bg-white p-2 text-left text-foreground shadow-xl sm:w-64 sm:gap-3 sm:p-2.5"
            >
              <img src={featured.images[0]} alt="" className="size-10 shrink-0 rounded-lg object-cover sm:size-14" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold sm:text-sm">{featured.name}</span>
                <span className="block text-xs font-bold text-primary sm:text-sm">{formatPrice(featured.price)}</span>
              </span>
            </button>
          )}
          <div className="absolute bottom-[14%] right-0 flex animate-float-slow items-center gap-2 rounded-xl bg-white px-2.5 py-2 text-foreground shadow-xl sm:gap-2.5 sm:px-3.5 sm:py-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary"><Truck className="size-4" /></span>
            <span>
              <span className="block text-sm font-semibold">Livré en 24h</span>
              <span className="block text-xs text-muted-foreground">à Cotonou</span>
            </span>
          </div>
          <div className="absolute right-[38%] top-[-2%] hidden items-center gap-2 rounded-full bg-ribbon px-3 py-1.5 text-xs font-bold text-white shadow-lg sm:flex">
            <PenLine className="size-3.5" /> Personnalisable
          </div>
        </div>
      </Container>
    </section>
  );
}

// Fait défiler un carrousel tout seul, sauf si l'utilisateur interagit.
function useAutoplay(api: CarouselApi | undefined, delay = 3500) {
  useEffect(() => {
    if (!api) return;
    let timer = setInterval(() => api.scrollNext(), delay);
    const reset = () => {
      clearInterval(timer);
      timer = setInterval(() => api.scrollNext(), delay);
    };
    api.on("pointerDown", reset);
    return () => {
      clearInterval(timer);
      api.off("pointerDown", reset);
    };
  }, [api, delay]);
}

function Benefits() {
  const items = [
    { icon: Truck, title: "Livraison rapide", text: "24h à Cotonou, 48h ailleurs" },
    { icon: ShieldCheck, title: "Paiement sécurisé", text: "MoMo, Moov, carte via FedaPay" },
    { icon: Gift, title: "Emballage soigné", text: "Prêt à offrir" },
    { icon: MessageCircle, title: "Service client", text: "Réponse sur WhatsApp" },
  ];
  const item = ({ icon: Icon, title, text }: (typeof items)[number]) => (
    <div className="group flex shrink-0 items-center gap-3 px-6">
      <span className="grid size-10 place-items-center rounded-full bg-sun/20 text-primary transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-sm font-semibold leading-tight">{title}</p>
        <p className="text-xs text-muted-foreground">{text}</p>
      </div>
    </div>
  );

  return (
    <section aria-label="Nos engagements" className="relative -mt-2 overflow-hidden py-5">
      {/* Desktop : une seule ligne, quatre engagements séparés par un trait */}
      <Container className="hidden lg:block">
        <div className="flex animate-rise items-center justify-between divide-x [animation-delay:350ms]">
          {items.map((it) => (
            <div key={it.title} className="flex flex-1 justify-center">
              {item(it)}
            </div>
          ))}
        </div>
      </Container>
      {/* Mobile et tablette : bandeau qui défile en continu */}
      <div className="flex w-max animate-marquee lg:hidden">
        {[...items, ...items].map((it, i) => (
          <div key={i} className="flex items-center">
            {item(it)}
            <span className="size-1.5 rounded-full bg-sun" />
          </div>
        ))}
      </div>
    </section>
  );
}

function Categories({ categories }: { categories: Category[] }) {
  const { navigate } = useRouter();
  const [api, setApi] = useState<CarouselApi>();
  useAutoplay(api, 4000);

  return (
    <Container className="py-10 md:py-12">
      <SectionHeader
        title="Acheter par occasion"
        description="Trouvez vite le cadeau adapté au moment."
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="rounded-full" onClick={() => api?.scrollPrev()} aria-label="Précédent">
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full" onClick={() => api?.scrollNext()} aria-label="Suivant">
              <ChevronRight />
            </Button>
          </div>
        }
      />
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }}>
        <CarouselContent className="-ml-3 md:-ml-4">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.slug, cat.name);
            return (
              <CarouselItem key={cat.id} className="basis-[62%] pl-3 sm:basis-[38%] md:basis-1/3 md:pl-4 lg:basis-1/4 xl:basis-1/5">
                <Tilt>
                <button
                  onClick={() => navigate("catalogue", { category: cat.slug })}
                  className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted text-left shadow-sm transition-shadow hover:shadow-xl"
                >
                  <img
                    src={cat.image || getCategoryImage(cat.slug)}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-sun text-ink shadow">
                    <Icon className="size-4" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-semibold leading-tight">{cat.name}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-white/75">
                      {cat.count > 0 ? `${cat.count} produit${cat.count > 1 ? "s" : ""}` : "Bientôt disponible"}
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                </button>
                </Tilt>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
      <div className="mt-6 flex justify-center">
        <Button variant="outline" onClick={() => navigate("catalogue")}>
          Voir tout le catalogue <ArrowRight />
        </Button>
      </div>
    </Container>
  );
}

function BestSellers({ products }: { products: Product[] }) {
  const { navigate } = useRouter();
  if (products.length === 0) return null;
  return (
    <section className="bg-muted/60 py-10 md:py-12">
      <Container>
        <SectionHeader
          title="Les plus offerts"
          description="Nos cadeaux préférés des clients."
          action={
            <Button variant="ghost" onClick={() => navigate("catalogue")}>
              Tout voir <ArrowRight />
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
      </Container>
    </section>
  );
}

// Témoignages : avis clients validés dans l'admin (4 ou 5 étoiles), qui défilent en continu.
// Ordinateur : deux lignes en sens opposés. Mobile : une seule ligne. Pause au survol.
function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="relative flex w-[280px] shrink-0 flex-col rounded-2xl border bg-card p-5 shadow-sm sm:w-[340px]">
      <span aria-hidden="true" className="absolute right-5 top-2 font-serif text-6xl leading-none text-sun/40">”</span>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={cn("size-4", n <= t.rating ? "text-sun" : "text-muted-foreground/25")} />
        ))}
      </div>
      <blockquote className="mt-3 line-clamp-4 flex-1 text-[15px] leading-relaxed text-foreground">{t.comment}</blockquote>
      <figcaption className="mt-4 flex items-center gap-3 border-t pt-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-sun">{t.author.charAt(0)}</span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{t.author}</span>
          <span className="block truncate text-xs text-muted-foreground">a offert : {t.productName}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function MarqueeRow({ items, reverse = false, className }: { items: Testimonial[]; reverse?: boolean; className?: string }) {
  // Pause pendant le survol (souris) ou tant que le doigt est posé (téléphone), pour lire l'avis
  const [paused, setPaused] = useState(false);
  // Une moitié doit couvrir tout l'écran (6 cartes minimum), puis la liste est doublée :
  // l'animation glisse de la moitié, la boucle reste invisible
  let base = items;
  while (base.length < 6) base = [...base, ...items];
  return (
    <div
      className={cn("overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
    >
      <div
        className={cn(
          "flex w-max gap-4 py-2",
          reverse ? "animate-[marquee_46s_linear_infinite_reverse]" : "animate-[marquee_40s_linear_infinite]",
          paused && "[animation-play-state:paused]"
        )}
      >
        {[...base, ...base].map((t, i) => (
          <TestimonialCard key={`${t.id}-${i}`} t={t} />
        ))}
      </div>
    </div>
  );
}

function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  // Deux moitiés pour les deux lignes (la même liste s'il y a peu d'avis)
  const half = Math.ceil(items.length / 2);
  const top = items.length >= 4 ? items.slice(0, half) : items;
  const bottom = items.length >= 4 ? items.slice(half) : [...items].reverse();
  return (
    <section className="overflow-hidden py-10 md:py-14">
      <Container>
        <SectionHeader className="justify-center text-center" title="Ils ont offert avec nous" description="Les avis de nos clients, après livraison." />
      </Container>
      <MarqueeRow items={items} className="md:hidden" />
      <div className="hidden space-y-4 md:block">
        <MarqueeRow items={top} />
        <MarqueeRow items={bottom} reverse />
      </div>
    </section>
  );
}

function Budgets() {
  const { navigate } = useRouter();
  // Chaque carte a la même structure (mention + montant) pour garder des hauteurs égales.
  const budgets: { hint: string; amount: string; params: Record<string, string> }[] = [
    { hint: "Moins de", amount: "10 000 F", params: { max: "10000" } },
    { hint: "Entre", amount: "10 et 25 000 F", params: { min: "10000", max: "25000" } },
    { hint: "Entre", amount: "25 et 50 000 F", params: { min: "25000", max: "50000" } },
    { hint: "Plus de", amount: "50 000 F", params: { min: "50000" } },
  ];
  return (
    <Container className="py-10 md:py-12">
      <SectionHeader title="Acheter par budget" description="Des idées pour toutes les bourses." />
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {budgets.map((b, i) => (
          <Reveal key={b.amount} index={i} className="h-full">
            <Tilt>
              <button
                onClick={() => navigate("catalogue", b.params)}
                className="group flex h-full min-h-[76px] w-full items-center justify-between gap-2 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary hover:bg-secondary md:p-5"
              >
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{b.hint}</span>
                  <span className="block whitespace-nowrap text-sm font-bold sm:text-base">{b.amount}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary max-[359px]:hidden" />
              </button>
            </Tilt>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}

function Personalization({ products }: { products: Product[] }) {
  const { navigate } = useRouter();
  const custom = products.find((p) => p.isPersonalizable && p.images[0] && p.images[0] !== "/1-19.png");
  return (
    <Container className="pb-10 md:pb-12">
      <Reveal>
      <Card className="gap-0 overflow-hidden p-0 md:grid md:grid-cols-2">
        <div className="relative aspect-[16/10] bg-muted md:aspect-auto md:min-h-80">
          <img
            src={custom?.images[0] || getCategoryImage("cadeaux-personnalises")}
            alt={custom?.name || "Cadeau personnalisé"}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <CardContent className="flex flex-col justify-center gap-4 p-6 md:p-10">
          <Badge variant="secondary" className="w-fit"><PenLine /> Personnalisation</Badge>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Un prénom, une date, un message</h2>
          <p className="text-muted-foreground">
            Gravure sur bracelets et gourdes, impression sur mugs et cadres. Indiquez votre texte au moment d&apos;ajouter le produit au panier.
          </p>
          <ul className="space-y-2 text-sm">
            {["Gravure durable", "Impression photo ou texte", "Aperçu sur WhatsApp si besoin"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="size-4 text-primary" /> {t}</li>
            ))}
          </ul>
          <Button className="w-fit" onClick={() => navigate("catalogue", { personnalisable: "1" })}>
            Voir les cadeaux personnalisables <ArrowRight />
          </Button>
        </CardContent>
      </Card>
      </Reveal>
    </Container>
  );
}

function HowItWorks() {
  const steps = [
    { icon: ShoppingBag, art: "window-shopping", title: "Choisissez", text: "Par occasion, par budget ou avec la recherche. Ajoutez votre message si le cadeau est personnalisable." },
    { icon: CreditCard, art: "credit-card-payment", title: "Payez", text: "MTN MoMo, Moov Money ou carte bancaire via FedaPay, en toute sécurité." },
    { icon: PackageCheck, art: "free-shipping", title: "Recevez", text: "Livraison en 24h à Cotonou, 48h ailleurs. Suivez votre colis avec votre numéro." },
  ];
  return (
    <section className="relative overflow-hidden border-y bg-secondary/50 py-12 md:py-16">
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
        <path d="M-20 320 C 300 200, 600 400, 900 280 S 1300 140, 1460 220" fill="none" strokeWidth="2" className="stroke-sun/50" />
      </svg>
      <Container className="relative">
        <SectionHeader className="justify-center text-center" title="Comment ça marche" description="Trois étapes, moins de deux minutes." />
        <div className="grid md:grid-cols-3 md:gap-24">
          {steps.map(({ icon: Icon, art, title, text }, i) => (
            <div key={title} className="relative">
              <Reveal index={i} className={`md:mx-0 md:h-full ${i % 2 === 0 ? "mr-8" : "ml-8"}`}>
              <Tilt className="md:h-full">
              <div className="relative h-full overflow-hidden rounded-2xl border bg-card p-6 shadow-sm">
                <img
                  src={`/illustrations/${art}.svg`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className={`pointer-events-none absolute -bottom-10 w-48 opacity-[0.13] ${i % 2 === 1 ? "-left-12 -scale-x-100 md:left-auto md:-right-12 md:scale-x-100" : "-right-12"}`}
                />
                <div className={i % 2 === 1 ? "relative text-right md:text-left" : "relative"}>
                  <div className={`flex items-center gap-3 ${i % 2 === 1 ? "flex-row-reverse md:flex-row" : ""}`}>
                    <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md">
                      <Icon className="size-6" />
                    </span>
                    <span className="text-4xl font-extrabold text-sun">0{i + 1}</span>
                  </div>
                  <p className="mt-4 text-lg font-bold">{title}</p>
                  <p className={`mt-1 max-w-[16rem] text-sm text-muted-foreground ${i % 2 === 1 ? "ml-auto md:ml-0" : ""}`}>{text}</p>
                </div>
              </div>
              </Tilt>
              </Reveal>
              {i < steps.length - 1 && (
                <>
                  <GapArrow down={i % 2 === 1} className="absolute -right-[92px] top-1/2 hidden -translate-y-1/2 md:block" />
                  <FlowArrow variant={i % 2 === 0 ? "center-right" : "center-left"} className="my-1 md:hidden" />
                </>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Corporate() {
  const { navigate } = useRouter();
  return (
    <Container className="py-10 md:py-14">
      <Reveal>
      <div className="relative isolate grid items-center gap-6 overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground md:p-10 lg:grid-cols-[1fr_auto_220px]">
        <FlowLines className="-z-10" />
        <div className="absolute -right-20 -top-20 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(247_190_20/0.2)_35%,transparent)]" />
        <div className="flex gap-4">
          <span className="hidden size-12 shrink-0 place-items-center rounded-xl bg-sun text-ink sm:grid">
            <Building2 className="size-6" />
          </span>
          <div>
            <h2 className="text-xl font-bold md:text-2xl">Cadeaux d&apos;entreprise</h2>
            <p className="mt-1 max-w-xl text-sm text-primary-foreground/75 md:text-base">
              Fin d&apos;année, séminaires, clients, équipes : coffrets à votre image, devis selon vos quantités et livraison à chaque destinataire.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button variant="sun" size="lg" onClick={() => (window.location.href = "/entreprises")}>Demander un devis</Button>
          <Button variant="outline" size="lg" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild>
            <a href={whatsappLink("Bonjour Bénin Cadeau, je souhaite un devis pour des cadeaux d'entreprise.")} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </Button>
        </div>
        <img src="/illustrations/work-anniversary.svg" alt="" aria-hidden="true" loading="lazy" className="hidden w-full lg:block" />
      </div>
      </Reveal>
    </Container>
  );
}

export default function HomePageClient({ categories, products, totalProducts, testimonials = [] }: Props) {
  return (
    <>
      <Hero categories={categories} products={products} totalProducts={totalProducts} />
      <Benefits />
      <Categories categories={categories} />
      <BestSellers products={products} />
      <Budgets />
      <Personalization products={products} />
      <HowItWorks />
      <Testimonials items={testimonials} />
      <Corporate />
    </>
  );
}
