"use client";

import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  PackageSearch,
  RefreshCw,
  Search,
  Truck,
  User,
  XCircle,
} from "lucide-react";
import { useRouter } from "@/lib/context";
import { whatsappLink } from "@/components/brand";
import { Container, EmptyState, PageHeader } from "@/components/site";
import { cn } from "@/app/components/ui/utils";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";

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

  return (
    <>
      <PageHeader
        art="delivery"
        crumbs={[{ label: "Suivre ma commande" }]}
        title="Suivre ma commande"
        description="Saisissez votre numéro de commande pour connaître l'état de votre livraison. Aucune connexion requise."
      />

      <Container className="py-6 md:py-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          {/* Colonne principale */}
          <div className="flex flex-col gap-6">
            <Card className="gap-4 py-6">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Rechercher une commande</CardTitle>
                <CardDescription>Le numéro figure dans votre e-mail de confirmation (format : BC-OR…).</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSearch} className="grid gap-2">
                  <Label htmlFor="order-code">Numéro de commande</Label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="order-code"
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="Ex : BC-OR42"
                        autoComplete="off"
                        className="h-11 pl-9 font-mono tracking-wider"
                      />
                    </div>
                    <Button type="submit" size="lg" disabled={loading || !code.trim()} className="h-11">
                      {loading ? <Loader2 className="animate-spin" /> : <Search />}
                      {loading ? "Recherche..." : "Rechercher"}
                    </Button>
                  </div>
                </form>
                {error && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {order && statusCfg ? (
              <Card className="gap-0 overflow-hidden py-0">
                <CardHeader className="flex flex-col gap-3 border-b bg-muted/60 py-5 sm:flex-row sm:items-center sm:justify-between [.border-b]:pb-5">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Commande</p>
                    <CardTitle className="mt-1 font-mono text-xl font-bold tracking-wide">{order.orderNumber}</CardTitle>
                  </div>
                  <Badge variant={statusCfg.variant} className="px-3 py-1 text-sm">
                    <statusCfg.icon className="size-4" />
                    {statusCfg.label}
                  </Badge>
                </CardHeader>

                <CardContent className="grid gap-6 py-6 md:grid-cols-[1.1fr_1fr] md:gap-8">
                  {/* Timeline */}
                  <div>
                    <h2 className="font-semibold">Progression</h2>
                    {isCancelled ? (
                      <Alert variant="destructive" className="mt-4">
                        <XCircle />
                        <AlertDescription>
                          Cette commande a été annulée. Contactez-nous si vous avez des questions.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <ol className="mt-4">
                        {STEPS.map((step, idx) => {
                          const StepIcon = step.icon;
                          const done = currentStep > idx + 1;
                          const active = currentStep === idx + 1;
                          const reached = done || active;
                          const last = idx === STEPS.length - 1;
                          return (
                            <li key={step.key} className="relative flex gap-4 pb-5 last:pb-0">
                              {!last && (
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "absolute left-4 top-9 bottom-0 w-0.5 -translate-x-1/2",
                                    done ? "bg-primary" : "bg-border"
                                  )}
                                />
                              )}
                              <span
                                className={cn(
                                  "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border",
                                  done && "border-primary bg-primary text-primary-foreground",
                                  active && "border-primary bg-secondary text-primary ring-4 ring-primary/10",
                                  !reached && "bg-muted text-muted-foreground"
                                )}
                              >
                                {done ? <CheckCircle2 className="size-4" /> : <StepIcon className="size-4" />}
                              </span>
                              <div className="pt-1">
                                <p className={cn("flex flex-wrap items-center gap-2 text-sm font-semibold", !reached && "text-muted-foreground")}>
                                  {step.label}
                                  {active && <Badge variant="secondary">Étape actuelle</Badge>}
                                </p>
                                <p className="mt-0.5 text-sm text-muted-foreground">{step.text}</p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>

                  {/* Détails */}
                  <div>
                    <h2 className="font-semibold">Détails</h2>
                    <dl className="mt-4 divide-y rounded-lg border">
                      {[
                        { icon: User, label: "Client", value: order.clientName },
                        { icon: MapPin, label: "Zone de livraison", value: order.shippingZone?.name || "–" },
                        { icon: MapPin, label: "Adresse de livraison", value: order.shippingAddress },
                        { icon: CalendarDays, label: "Date de commande", value: formatDate(order.createdAt) },
                        { icon: RefreshCw, label: "Dernière mise à jour", value: formatDate(order.updatedAt) },
                      ].map(({ icon: Icon, label, value }) => (
                        <div key={label} className="flex items-start gap-3 p-3">
                          <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                          <div className="min-w-0">
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
                          </div>
                        </div>
                      ))}
                    </dl>
                  </div>
                </CardContent>

                <Separator />
                <div className="flex flex-col gap-3 bg-muted/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">Une question sur cette commande ?</p>
                  <Button variant="outline" asChild>
                    <a
                      href={whatsappLink(`Bonjour Bénin Cadeau, j'ai une question sur ma commande ${order.orderNumber}.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle /> Nous écrire sur WhatsApp
                    </a>
                  </Button>
                </div>
              </Card>
            ) : (
              <EmptyState
                icon={PackageSearch}
                title={loading ? "Recherche en cours..." : "Aucune commande affichée"}
                description="Saisissez votre numéro de commande ci-dessus : l'état de la livraison, les étapes et les détails s'afficheront ici."
                className="bg-card"
                action={
                  <Button variant="outline" onClick={() => navigate("catalogue")}>
                    Voir le catalogue
                  </Button>
                }
              />
            )}
          </div>

          {/* Colonne d'aide */}
          <div className="flex flex-col gap-4">
            <Card className="gap-4 py-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <Mail className="size-4 text-primary" /> Où trouver mon numéro ?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Dans l&apos;e-mail de confirmation reçu après votre commande.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Sur la page de confirmation affichée après le paiement.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    Dans « Mes commandes » si vous avez un compte client.
                  </li>
                </ul>
                <p className="mt-4 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                  Format : <span className="font-mono font-semibold text-foreground">BC-OR…</span>
                </p>
              </CardContent>
            </Card>

            <Card className="gap-4 py-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <MessageCircle className="size-4 text-primary" /> Besoin d&apos;aide ?
                </CardTitle>
                <CardDescription>
                  Numéro introuvable ou question sur la livraison ? Écrivez-nous, nous vérifions pour vous.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button variant="sun" className="w-full" asChild>
                  <a
                    href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des nouvelles de ma commande.")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle /> Écrire sur WhatsApp
                  </a>
                </Button>
                <Button variant="ghost" className="w-full" onClick={() => navigate("contact")}>
                  Autres moyens de contact
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </>
  );
}
