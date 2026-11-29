"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Hash,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Package,
  PackageSearch,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { useRouter } from "@/lib/context";
import { whatsappLink } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { FlowArrow, FlowLines, GapArrow, Star } from "@/components/decor";
import { Reveal, Tilt } from "@/components/motion";
import { cn } from "@/app/components/ui/utils";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Alert, AlertDescription } from "@/app/components/ui/alert";

// ── Types ────────────────────────────────────────────────────────────────────

type OrderStatus =
  | "EN_ATTENTE"
  | "PAYEE"
  | "EN_PREPARATION"
  | "EXPEDIEE"
  | "LIVREE"
  | "ANNULEE";

interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  clientName: string;
  shippingAddress: string;
  shippingZone: { name: string } | null;
}

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ElementType; step: number }
> = {
  EN_ATTENTE: { label: "En attente", variant: "secondary", icon: Clock, step: 1 },
  PAYEE: { label: "Payée", variant: "default", icon: CreditCard, step: 2 },
  EN_PREPARATION: { label: "En préparation", variant: "default", icon: Package, step: 3 },
  EXPEDIEE: { label: "Expédiée", variant: "default", icon: Truck, step: 4 },
  LIVREE: { label: "Livrée", variant: "default", icon: CheckCircle2, step: 5 },
  ANNULEE: { label: "Annulée", variant: "destructive", icon: XCircle, step: 0 },
};

const STEPS = [
  { key: "EN_ATTENTE", label: "Commande reçue", text: "Votre commande a bien été enregistrée.", icon: Clock },
  { key: "PAYEE", label: "Paiement confirmé", text: "Le paiement de la commande est validé.", icon: CreditCard },
  { key: "EN_PREPARATION", label: "En préparation", text: "Nous préparons et emballons votre cadeau.", icon: Package },
  { key: "EXPEDIEE", label: "Expédiée", text: "Votre colis est en route vers le destinataire.", icon: Truck },
  { key: "LIVREE", label: "Livrée", text: "Le cadeau a été remis. Merci pour votre confiance !", icon: CheckCircle2 },
];

const HOW_IT_WORKS = [
  { icon: Mail, art: "mail", title: "Retrouvez votre numéro", text: "Il figure dans votre e-mail de confirmation, au format BC-OR…" },
  { icon: Search, art: "checking-boxes", title: "Saisissez-le", text: "Dans le champ de recherche ci-dessus. Aucune connexion requise." },
  { icon: Truck, art: "free-shipping", title: "Suivez votre cadeau", text: "Étape actuelle, zone et adresse de livraison, dernière mise à jour." },
];

const PROGRESS_W = ["w-0", "w-1/5", "w-2/5", "w-3/5", "w-4/5", "w-full"];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function TrackOrderPageClient() {
  const { navigate } = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/track?code=${encodeURIComponent(trimmed)}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Impossible de contacter le serveur. Vérifiez votre connexion internet.");
    } finally {
      setLoading(false);
    }
  };

  const statusCfg = order ? STATUS_CONFIG[order.status] : null;
  const currentStep = statusCfg ? statusCfg.step : 0;
  const isCancelled = order?.status === "ANNULEE";
  const isDelivered = order?.status === "LIVREE";

  return (
    <>
      <PageHeader
        art="delivery"
        crumbs={[{ label: "Suivre ma commande" }]}
        title="Suivre ma commande"
        description="Saisissez votre numéro de commande pour connaître l'état de votre livraison. Aucune connexion requise."
      />

      {/* Panneau de recherche */}
      <section className="relative overflow-hidden py-10 md:py-14">
        <svg viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          <path d="M-20 480 C 260 360, 520 600, 820 440 S 1300 240, 1460 340" fill="none" strokeWidth="2" className="stroke-sun/40" />
          <path d="M-20 120 C 240 40, 520 220, 780 120 S 1220 0, 1460 80" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/15" />
        </svg>
        <Container className="relative">
          <Reveal>
            <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl border bg-card p-6 shadow-2xl md:p-10 lg:grid-cols-[1.25fr_1fr] lg:gap-6">
              <div className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-sun/15 blur-3xl" />
              <div className="absolute -bottom-24 right-1/3 -z-10 size-72 rounded-full bg-primary/[0.07] blur-3xl" />

              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                  <PackageSearch className="size-3.5" /> Suivi en temps réel
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Où en est votre{" "}
                  <span className="relative whitespace-nowrap text-primary">
                    cadeau
                    <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                      <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun" />
                    </svg>
                  </span>{" "}
                  ?
                </h2>
                <p className="mt-4 max-w-lg text-muted-foreground">
                  Le numéro figure dans votre e-mail de confirmation (format : <span className="font-mono font-semibold text-foreground">BC-OR…</span>).
                </p>

                <form onSubmit={handleSearch} className="mt-6 max-w-xl">
                  <Label htmlFor="order-code" className="sr-only">
                    Numéro de commande
                  </Label>
                  <div className="flex flex-col gap-2 rounded-3xl border-2 border-primary/15 bg-background p-1.5 shadow-lg transition-colors focus-within:border-primary sm:flex-row sm:items-center sm:rounded-full">
                    <div className="flex min-w-0 flex-1 items-center gap-3 pl-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                        <Hash className="size-4" />
                      </span>
                      <input
                        id="order-code"
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="Ex : BC-OR42"
                        autoComplete="off"
                        className="h-11 min-w-0 flex-1 bg-transparent font-mono text-base tracking-wider text-foreground outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground"
                      />
                    </div>
                    <Button type="submit" variant="sun" size="xl" disabled={loading || !code.trim()} className="rounded-full px-6 shadow-md">
                      {loading ? <Loader2 className="animate-spin" /> : <Search />}
                      {loading ? "Recherche..." : "Rechercher"}
                    </Button>
                  </div>
                </form>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    { icon: ShieldCheck, label: "Aucune connexion requise" },
                    { icon: Mail, label: "Numéro dans l'e-mail de confirmation" },
                    { icon: Truck, label: "24h Cotonou · 48h Bénin" },
                  ].map(({ icon: Icon, label }) => (
                    <span key={label} className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                      <Icon className="size-3.5 text-primary" /> {label}
                    </span>
                  ))}
                </div>

                {error && (
                  <Alert variant="destructive" className="mt-5 max-w-xl">
                    <AlertCircle />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Composition illustrée */}
              <div className="relative mx-auto h-[280px] w-full max-w-[440px] sm:h-[340px]">
                <div className="absolute inset-x-[6%] inset-y-[4%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
                <div className="absolute right-[6%] top-0 size-20 rounded-full bg-sun/70" />
                <div className="absolute bottom-[4%] left-[10%] size-12 rounded-full bg-primary/15" />
                <img src="/illustrations/address.svg" alt="Repérage de l'adresse de livraison sur une carte" className="absolute inset-0 m-auto w-[88%]" />
                <Star className="absolute left-[2%] top-[14%] size-6 text-sun" />
                <Star className="absolute bottom-[24%] right-[2%] size-4 text-primary/40" />
                <div className="absolute left-0 top-[8%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
                  <span className="grid size-9 place-items-center rounded-full bg-sun text-ink"><Truck className="size-4" /></span>
                  <span>
                    <span className="block text-sm font-semibold">Livré en 24h</span>
                    <span className="block text-xs text-muted-foreground">à Cotonou</span>
                  </span>
                </div>
                <div className="absolute bottom-[2%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
                  <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Navigation className="size-4" /></span>
                  <span>
                    <span className="block text-sm font-semibold">48h ailleurs</span>
                    <span className="block text-xs text-muted-foreground">partout au Bénin</span>
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Résultat */}
      {order && statusCfg ? (
        <Container className="pb-12 md:pb-16">
          {/* Bannière de statut */}
          <Reveal>
            <div
              className={cn(
                "relative isolate overflow-hidden rounded-3xl p-6 shadow-xl md:p-8",
                isCancelled ? "bg-destructive text-white" : isDelivered ? "bg-sun text-ink" : "bg-primary text-primary-foreground"
              )}
            >
              {!isDelivered && <FlowLines className="-z-10" />}
              <div className={cn("absolute -right-20 -top-20 -z-10 size-64 rounded-full blur-3xl", isDelivered ? "bg-white/40" : "bg-sun/25")} />
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "grid size-14 shrink-0 animate-pop place-items-center rounded-2xl shadow-lg md:size-16",
                      isDelivered ? "bg-primary text-primary-foreground" : "bg-sun text-ink"
                    )}
                  >
                    <statusCfg.icon className="size-7 md:size-8" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider opacity-75">Commande</p>
                    <h2 className="mt-0.5 break-all font-mono text-2xl font-extrabold tracking-wide md:text-3xl">{order.orderNumber}</h2>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-bold shadow-md",
                    isCancelled ? "bg-white text-destructive" : isDelivered ? "bg-ink text-white" : "bg-white/15 text-white backdrop-blur"
                  )}
                >
                  <span className="relative flex size-2.5">
                    {!isCancelled && !isDelivered && <span className="absolute inline-flex size-full animate-ping rounded-full bg-sun opacity-75" />}
                    <span className={cn("relative inline-flex size-2.5 rounded-full", isCancelled ? "bg-destructive" : "bg-sun")} />
                  </span>
                  {statusCfg.label}
                </span>
              </div>

              {!isCancelled && (
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs font-medium opacity-80">
                    <span>Progression</span>
                    <span>
                      Étape {currentStep} sur {STEPS.length}
                    </span>
                  </div>
                  <div className={cn("mt-2 h-2.5 overflow-hidden rounded-full", isDelivered ? "bg-ink/15" : "bg-white/15")}>
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700",
                        PROGRESS_W[currentStep],
                        isDelivered ? "bg-primary" : "bg-sun"
                      )}
                    />
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
            {/* Timeline */}
            <Reveal index={1}>
              <div className="rounded-3xl border bg-card p-6 shadow-lg md:p-8">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <span className="grid size-8 place-items-center rounded-lg bg-secondary text-primary"><Truck className="size-4" /></span>
                  Progression
                </h3>
                {isCancelled ? (
                  <div className="mt-6 flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 py-8 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-destructive text-white shadow-lg">
                      <XCircle className="size-7" />
                    </span>
                    <p className="mt-4 font-bold">Commande annulée</p>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Cette commande a été annulée. Contactez-nous si vous avez des questions.
                    </p>
                  </div>
                ) : (
                  <ol className="mt-6">
                    {STEPS.map((step, idx) => {
                      const StepIcon = step.icon;
                      const done = currentStep > idx + 1;
                      const active = currentStep === idx + 1;
                      const reached = done || active;
                      const last = idx === STEPS.length - 1;
                      return (
                        <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                          {!last && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute bottom-0 left-6 top-12 w-1 -translate-x-1/2 rounded-full",
                                done ? "bg-sun" : "bg-[repeating-linear-gradient(to_bottom,var(--color-border)_0_6px,transparent_6px_12px)]"
                              )}
                            />
                          )}
                          <span className="relative z-10 shrink-0">
                            {active && !isDelivered && (
                              <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary/25" />
                            )}
                            <span
                              className={cn(
                                "relative grid size-12 place-items-center rounded-full shadow-md transition-colors",
                                done && "bg-sun text-ink",
                                active && "bg-primary text-primary-foreground ring-8 ring-primary/10",
                                !reached && "border bg-muted text-muted-foreground shadow-none"
                              )}
                            >
                              {done ? <Check className="size-5" strokeWidth={3} /> : <StepIcon className="size-5" />}
                            </span>
                          </span>
                          <div
                            className={cn(
                              "min-w-0 flex-1 rounded-2xl px-4 py-2.5 transition-colors",
                              active ? "border border-primary/20 bg-secondary shadow-sm" : "pt-3"
                            )}
                          >
                            <p className={cn("flex flex-wrap items-center gap-2 font-semibold", !reached && "text-muted-foreground")}>
                              {step.label}
                              {active && (
                                <span className="rounded-full bg-sun px-2.5 py-0.5 text-xs font-bold text-ink">Étape actuelle</span>
                              )}
                            </p>
                            <p className="mt-0.5 text-sm text-muted-foreground">{step.text}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            </Reveal>

            {/* Détails */}
            <div className="flex flex-col gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: User, label: "Client", value: order.clientName, wide: false },
                  { icon: Navigation, label: "Zone de livraison", value: order.shippingZone?.name || "–", wide: false },
                  { icon: MapPin, label: "Adresse de livraison", value: order.shippingAddress, wide: true },
                  { icon: CalendarDays, label: "Date de commande", value: formatDate(order.createdAt), wide: false },
                  { icon: RefreshCw, label: "Dernière mise à jour", value: formatDate(order.updatedAt), wide: false },
                ].map(({ icon: Icon, label, value, wide }, i) => (
                  <Reveal key={label} index={i} className={cn(wide && "sm:col-span-2")}>
                    <Tilt>
                      <div className="group relative flex h-full items-start gap-3 overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:border-primary/40 hover:shadow-lg">
                        <span
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-xl shadow-md transition-transform group-hover:-rotate-6 group-hover:scale-110",
                            i % 2 === 0 ? "bg-primary text-primary-foreground" : "bg-sun text-ink"
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        <dl className="min-w-0">
                          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                          <dd className="mt-0.5 break-words text-sm font-semibold">{value}</dd>
                        </dl>
                      </div>
                    </Tilt>
                  </Reveal>
                ))}
              </div>

              <Reveal index={2}>
                <div className="relative isolate overflow-hidden rounded-2xl bg-ink p-5 text-white shadow-lg">
                  <FlowLines className="-z-10" />
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sun text-ink">
                        <MessageCircle className="size-5" />
                      </span>
                      <p className="text-sm font-medium">Une question sur cette commande ?</p>
                    </div>
                    <Button variant="sun" asChild className="rounded-full">
                      <a
                        href={whatsappLink(`Bonjour Bénin Cadeau, j'ai une question sur ma commande ${order.orderNumber}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle /> Nous écrire sur WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      ) : (
        /* État vide : comment fonctionne le suivi */
        <section className="relative overflow-hidden border-y bg-secondary/50 py-12 md:py-16">
          <svg viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
            <path d="M-20 320 C 300 200, 600 400, 900 280 S 1300 140, 1460 220" fill="none" strokeWidth="2" className="stroke-sun/50" />
          </svg>
          <Container className="relative">
            {loading ? (
              <div className="flex flex-col items-center py-10 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
                  <Loader2 className="size-7 animate-spin" />
                </span>
                <p className="mt-4 text-lg font-bold">Recherche en cours...</p>
                <p className="mt-1 text-sm text-muted-foreground">Nous retrouvons votre commande.</p>
              </div>
            ) : (
              <>
                <SectionHeader
                  className="justify-center text-center"
                  title="Comment fonctionne le suivi"
                  description="L'état de la livraison, les étapes et les détails s'afficheront ici après votre recherche."
                />
                <div className="grid md:grid-cols-3 md:gap-24">
                  {HOW_IT_WORKS.map(({ icon: Icon, art, title, text }, i) => (
                    <div key={title} className="relative">
                      <Reveal index={i} className={cn("md:mx-0 md:h-full", i % 2 === 0 ? "mr-8" : "ml-8")}>
                        <Tilt>
                          <div className="relative h-full overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-xl">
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
                      {i < HOW_IT_WORKS.length - 1 && (
                        <>
                          <GapArrow down={i % 2 === 1} className="absolute -right-[92px] top-1/2 hidden -translate-y-1/2 md:block" />
                          <FlowArrow variant={i % 2 === 0 ? "center-right" : "center-left"} className="my-1 md:hidden" />
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <Button variant="outline" size="lg" className="rounded-full" onClick={() => navigate("catalogue")}>
                    Voir le catalogue <ArrowRight />
                  </Button>
                </div>
              </>
            )}
          </Container>
        </section>
      )}

      {/* Aide */}
      <Container className="py-12 md:py-16">
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <Reveal>
            <Tilt>
              <div className="relative h-full min-h-64 overflow-hidden rounded-3xl bg-sun p-6 text-ink shadow-sm md:p-8">
                <img
                  src="/illustrations/mail.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-8 -right-10 w-56 opacity-25"
                />
                <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -left-16 -top-16 size-52 opacity-20">
                  <circle cx="100" cy="100" r="80" fill="none" strokeWidth="2" strokeDasharray="5 8" className="stroke-current" />
                </svg>
                <div className="relative">
                  <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-md">
                    <Mail className="size-6" />
                  </span>
                  <p className="mt-5 text-xl font-bold">Où trouver mon numéro ?</p>
                  <ul className="mt-3 space-y-2.5 text-sm text-ink/80">
                    {[
                      "Dans l'e-mail de confirmation reçu après votre commande.",
                      "Sur la page de confirmation affichée après le paiement.",
                      "Dans « Mes commandes » si vous avez un compte client.",
                    ].map((t) => (
                      <li key={t} className="flex gap-2.5">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-sun">
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 inline-flex rounded-full bg-white/60 px-3 py-1 text-xs">
                    Format : <span className="ml-1 font-mono font-bold">BC-OR…</span>
                  </p>
                </div>
              </div>
            </Tilt>
          </Reveal>

          <Reveal index={1}>
            <Tilt>
              <div className="relative isolate h-full min-h-64 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-sm md:p-8">
                <FlowLines className="-z-10" />
                <div className="absolute -right-20 -top-20 -z-10 size-64 rounded-full bg-sun/20 blur-3xl" />
                <img
                  src="/illustrations/team-work.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-8 -right-10 w-56 opacity-25"
                />
                <div className="relative">
                  <span className="grid size-12 place-items-center rounded-xl bg-sun text-ink shadow-md">
                    <MessageCircle className="size-6" />
                  </span>
                  <p className="mt-5 text-xl font-bold">Besoin d&apos;aide ?</p>
                  <p className="mt-2 max-w-sm text-sm text-primary-foreground/75">
                    Numéro introuvable ou question sur la livraison ? Écrivez-nous, nous vérifions pour vous.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button variant="sun" size="lg" className="rounded-full" asChild>
                      <a
                        href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des nouvelles de ma commande.")}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle /> Écrire sur WhatsApp
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="rounded-full border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                      onClick={() => navigate("contact")}
                    >
                      Autres moyens de contact
                    </Button>
                  </div>
                </div>
              </div>
            </Tilt>
          </Reveal>
        </div>
      </Container>
    </>
  );
}
