"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Clock,
  Loader2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Package,
  ArrowLeft,
  ArrowRight,
  Phone,
  Mail,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Gift,
  AlertCircle,
  Lock,
  User,
  KeyRound,
  ShieldCheck,
  Truck,
  Hourglass,
  PackageCheck,
  CreditCard,
  XCircle,
  Sparkles,
  Tag,
} from "lucide-react";
import { whatsappLink } from "@/components/brand";
import { Container, PageHeader } from "@/components/site";
import { Star, FlowLines } from "@/components/decor";
import { Reveal, Tilt } from "@/components/motion";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Badge } from "@/app/components/ui/badge";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { cn } from "@/app/components/ui/utils";
import { useAuth, useRouter } from "@/lib/context";
import { formatPrice } from "@/components/ProductCard";
import RepayButton from "@/components/RepayButton";
import CopyOrderNumberButton from "@/components/CopyOrderNumberButton";
import { toast } from "sonner";

type AuthTab = "login" | "register";

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: typeof Package; dot: string }> = {
  EN_ATTENTE:     { label: "En attente de paiement", className: "border-sun bg-sun/20 text-ink", icon: Hourglass, dot: "bg-sun" },
  PAYEE:          { label: "Payée", className: "border-transparent bg-secondary text-primary", icon: CreditCard, dot: "bg-primary/60" },
  EN_PREPARATION: { label: "En préparation", className: "border-primary/30 bg-secondary text-primary", icon: Gift, dot: "bg-primary/80" },
  EXPEDIEE:       { label: "Expédiée", className: "border-primary bg-card text-primary", icon: Truck, dot: "bg-primary" },
  LIVREE:         { label: "Livrée", className: "border-transparent bg-primary text-primary-foreground", icon: PackageCheck, dot: "bg-primary" },
  ANNULEE:        { label: "Annulée", className: "border-destructive/30 bg-destructive/10 text-destructive", icon: XCircle, dot: "bg-destructive" },
};

// Étapes affichées dans la mini-frise de chaque commande.
const STEPS = [
  { key: "PAYEE", label: "Payée", icon: CreditCard },
  { key: "EN_PREPARATION", label: "Préparation", icon: Gift },
  { key: "EXPEDIEE", label: "Expédiée", icon: Truck },
  { key: "LIVREE", label: "Livrée", icon: PackageCheck },
];
const STEP_INDEX: Record<string, number> = { EN_ATTENTE: 0, PAYEE: 1, EN_PREPARATION: 2, EXPEDIEE: 3, LIVREE: 4 };
const PROGRESS_WIDTH = ["w-0", "w-1/3", "w-2/3", "w-full", "w-full"];

const ITEMS_PER_PAGE = 5;

// Première image d'un produit (le champ images est un JSON : tableau d'URLs).
function firstImage(images: unknown): string | undefined {
  if (Array.isArray(images)) return typeof images[0] === "string" ? images[0] : undefined;
  if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed) && typeof parsed[0] === "string") return parsed[0];
    } catch {
      if (images.startsWith("/") || images.startsWith("http")) return images;
    }
  }
  return undefined;
}

function OrderProgress({ status }: { status: string }) {
  if (status === "ANNULEE") {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
        <XCircle className="size-4 shrink-0" /> Commande annulée. Vous pouvez relancer le paiement si besoin.
      </p>
    );
  }
  const current = STEP_INDEX[status] ?? 0;
  return (
    <div className="relative px-3">
      <div className="absolute inset-x-6 top-4 h-1 rounded-full bg-muted">
        <div className={cn("h-full rounded-full bg-gradient-to-r from-primary to-sun transition-all duration-700", PROGRESS_WIDTH[Math.max(0, current - 1)])} />
      </div>
      <ol className="relative grid grid-cols-4">
        {STEPS.map(({ key, label, icon: Icon }, i) => {
          const done = current >= i + 1;
          const active = current === i + 1;
          return (
            <li key={key} className="flex flex-col items-center gap-1.5 text-center">
              <span
                className={cn(
                  "grid size-8 place-items-center rounded-full border-2 transition-colors",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground",
                  active && "ring-4 ring-sun/40"
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <span className={cn("text-[11px] font-medium leading-tight", done ? "text-foreground" : "text-muted-foreground")}>{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// Composition illustrée : forme organique, illustration, pastilles flottantes.
function ArtComposition({
  art,
  alt,
  chips,
  className,
}: {
  art: string;
  alt: string;
  chips: { icon: typeof Package; title: string; text: string }[];
  className?: string;
}) {
  return (
    <div className={cn("relative mx-auto h-[280px] w-full max-w-[480px] sm:h-[380px]", className)}>
      <div className="absolute inset-x-[8%] inset-y-[6%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
      <div className="absolute right-[10%] top-[4%] size-20 rounded-full bg-sun/70 sm:size-24" />
      <div className="absolute bottom-[8%] left-[6%] size-14 rounded-full bg-primary/15" />
      <img src={`/illustrations/${art}.svg`} alt={alt} className="absolute inset-0 m-auto w-[86%] animate-pop" />
      <Star className="absolute left-[4%] top-[12%] size-6 text-sun" />
      <Star className="absolute bottom-[20%] right-[2%] size-4 text-primary/40" />
      {chips[0] && (
        <div className="absolute left-0 top-[14%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3 py-2 shadow-xl sm:px-3.5 sm:py-2.5">
          <span className="grid size-8 place-items-center rounded-full bg-sun text-ink sm:size-9">
            {(() => { const I = chips[0].icon; return <I className="size-4" />; })()}
          </span>
          <span>
            <span className="block text-sm font-semibold">{chips[0].title}</span>
            <span className="block text-xs text-muted-foreground">{chips[0].text}</span>
          </span>
        </div>
      )}
      {chips[1] && (
        <div className="absolute bottom-[6%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3 py-2 shadow-xl sm:px-3.5 sm:py-2.5">
          <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground sm:size-9">
            {(() => { const I = chips[1].icon; return <I className="size-4" />; })()}
          </span>
          <span>
            <span className="block text-sm font-semibold">{chips[1].title}</span>
            <span className="block text-xs text-muted-foreground">{chips[1].text}</span>
          </span>
        </div>
      )}
    </div>
  );
}

const ACCOUNT_BENEFITS = [
  {
    icon: Tag,
    title: "Offres exclusives",
    text: "Recevoir des offres promotionnelles et codes de réduction exclusifs.",
    tone: "bg-primary text-primary-foreground",
    muted: "text-primary-foreground/75",
    chip: "bg-sun text-ink",
  },
  {
    icon: MapPin,
    title: "Adresses enregistrées",
    text: "Gérer et sauvegarder vos adresses de livraison par défaut pour commander plus vite.",
    tone: "bg-sun text-ink",
    muted: "text-ink/75",
    chip: "bg-primary text-primary-foreground",
  },
  {
    icon: Package,
    title: "Historique complet",
    text: "Accéder à votre historique de commande complet en un clic sans code OTP temporaire.",
    tone: "border bg-card text-foreground",
    muted: "text-muted-foreground",
    chip: "bg-secondary text-primary",
  },
];

function BenefitCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {ACCOUNT_BENEFITS.map(({ icon: Icon, title, text, tone, muted, chip }, i) => (
        <Reveal key={title} index={i}>
          <Tilt>
            <div className={cn("relative h-full overflow-hidden rounded-2xl p-5 shadow-sm", tone)}>
              <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-44 opacity-20">
                <circle cx="100" cy="100" r="80" fill="none" strokeWidth="2" strokeDasharray="5 8" className="stroke-current" />
              </svg>
              <div className="relative flex items-start gap-4">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl shadow-md", chip)}>
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-bold">{title}</p>
                  <p className={cn("mt-1 text-sm leading-relaxed", muted)}>{text}</p>
                </div>
              </div>
            </div>
          </Tilt>
        </Reveal>
      ))}
    </div>
  );
}

// Champ avec icône à gauche.
function IconInput({ icon: Icon, className, ...props }: React.ComponentProps<typeof Input> & { icon: typeof Mail }) {
  return (
    <div className="group relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
      <Input {...props} className={cn("h-12 rounded-xl bg-muted/40 pl-10 text-base transition-colors focus-visible:bg-background md:text-sm", className)} />
    </div>
  );
}

export default function OrdersHistoryPage() {
  const { user, login, register } = useAuth();
  const { navigate } = useRouter();

  // Standard Login/Register state
  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const [showPwd, setShowPwd] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({ name: "", email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  // Guest OTP state
  const [guestMode, setGuestMode] = useState(false);
  const [guestEmail, setGuestEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [guestVerified, setGuestVerified] = useState(false);
  const [guestOrders, setGuestOrders] = useState<any[]>([]);

  // Authenticated user orders state
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Charger les commandes pour l'utilisateur connecté
  useEffect(() => {
    if (user) {
      setLoadingOrders(true);
      fetch("/api/orders")
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Erreur de chargement des commandes.");
        })
        .then((data) => {
          if (data.orders) setOrders(data.orders);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoadingOrders(false));
    }
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      setLoginError("Veuillez remplir tous les champs.");
      return;
    }
    setLoginError("");
    setLoadingAuth(true);
    const success = await login(loginForm.email, loginForm.password);
    setLoadingAuth(false);
    if (!success) {
      setLoginError("Email ou mot de passe incorrect.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.name || !regForm.email || !regForm.password) {
      setLoginError("Veuillez remplir tous les champs.");
      return;
    }
    setLoginError("");
    setLoadingAuth(true);
    const success = await register(regForm.name, regForm.email, regForm.password);
    setLoadingAuth(false);
    if (!success) {
      setLoginError("Cet e-mail est déjà utilisé ou mot de passe trop court.");
    }
  };

  // OTP : Envoyer le code
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestEmail.trim()) {
      setOtpError("Veuillez saisir votre adresse e-mail.");
      return;
    }
    setOtpError("");
    setLoadingOtp(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", email: guestEmail }),
      });
      const data = await res.json();
      setLoadingOtp(false);
      if (res.ok) {
        setOtpSent(true);
        toast.success("Code de vérification envoyé à " + guestEmail);
      } else {
        setOtpError(data.error || "Erreur lors de l'envoi du code.");
      }
    } catch (err) {
      setLoadingOtp(false);
      setOtpError("Erreur réseau. Veuillez réessayer.");
    }
  };

  // OTP : Vérifier le code et charger les commandes de cet e-mail
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setOtpError("Veuillez saisir le code reçu.");
      return;
    }
    setOtpError("");
    setLoadingOtp(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email: guestEmail, code: otpCode }),
      });
      const data = await res.json();
      setLoadingOtp(false);
      if (res.ok && data.success) {
        setGuestOrders(data.orders || []);
        setGuestVerified(true);
        toast.success("Identité vérifiée avec succès !");
      } else {
        setOtpError(data.error || "Code incorrect ou expiré.");
      }
    } catch (err) {
      setLoadingOtp(false);
      setOtpError("Erreur réseau. Veuillez réessayer.");
    }
  };

  const toggleExpand = (orderId: number) => {
    setExpandedOrder((prev) => (prev === orderId ? null : orderId));
  };

  // Décider de la liste de commandes et du statut d'authentification
  const isAuthenticated = !!user;
  const isVerified = isAuthenticated || guestVerified;
  const activeOrders = isAuthenticated ? orders : guestOrders;

  const errorAlert = (message: string) => (
    <Alert variant="destructive" className="animate-rise rounded-xl">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );

  const pwdToggle = (
    <button
      type="button"
      onClick={() => setShowPwd(!showPwd)}
      aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  );

  const sectionCurves = (
    <svg viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
      <path d="M-20 420 C 260 300, 520 520, 820 380 S 1300 200, 1460 300" fill="none" strokeWidth="2" className="stroke-sun/40" />
      <path d="M-20 120 C 240 40, 520 220, 780 120 S 1220 0, 1460 80" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/15" />
    </svg>
  );

  // Si l'utilisateur n'est ni connecté ni authentifié par OTP
  if (!isVerified) {
    if (guestMode) {
      // Formulaire pour le mode invité / OTP
      return (
        <div>
          <PageHeader
            art="checking-boxes"
            crumbs={[{ label: "Mes commandes" }]}
            title="Suivre mes commandes"
            description="Saisissez l'e-mail utilisé pour recevoir un code temporaire."
          />
          <section className="relative overflow-hidden py-10 md:py-14">
            {sectionCurves}
            <Container className="relative grid items-center gap-10 lg:grid-cols-2">
              <div className="order-2 lg:order-1">
                <ArtComposition
                  art="mail"
                  alt="Un code de vérification reçu par e-mail"
                  chips={[
                    { icon: KeyRound, title: "Code à usage unique", text: "envoyé par e-mail" },
                    { icon: ShieldCheck, title: "Sans mot de passe", text: "accès sécurisé" },
                  ]}
                />
              </div>

              {/* Formulaire OTP */}
              <div className="order-1 mx-auto w-full max-w-md lg:order-2">
                <div className="relative">
                  <div aria-hidden="true" className="absolute -right-3 -top-3 size-14 rotate-12 rounded-2xl bg-sun/80" />
                  <div className="relative animate-rise rounded-3xl border bg-card p-6 shadow-2xl shadow-primary/10 sm:p-8">
                    {/* Étapes */}
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "grid size-9 place-items-center rounded-full text-sm font-bold transition-colors",
                        otpSent ? "bg-secondary text-primary" : "bg-primary text-primary-foreground ring-4 ring-sun/40"
                      )}>
                        {otpSent ? <CheckCircle2 className="size-4" /> : 1}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">E-mail</span>
                      <span className="relative mx-1 h-1 flex-1 overflow-hidden rounded-full bg-muted">
                        <span className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary to-sun transition-all duration-700", otpSent ? "w-full" : "w-1/3")} />
                      </span>
                      <span className={cn(
                        "grid size-9 place-items-center rounded-full text-sm font-bold transition-colors",
                        otpSent ? "bg-primary text-primary-foreground ring-4 ring-sun/40" : "bg-muted text-muted-foreground"
                      )}>
                        2
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">Code</span>
                    </div>

                    <h2 className="mt-6 text-2xl font-extrabold tracking-tight">
                      {otpSent ? "Saisissez le code reçu" : "Votre adresse e-mail"}
                    </h2>
                    <p className="mt-1.5 break-words text-sm text-muted-foreground">
                      {otpSent ? `Code envoyé à ${guestEmail}` : "Nous vous envoyons un code de vérification à usage unique."}
                    </p>

                    <div className="mt-6 space-y-4">
                      {otpError && errorAlert(otpError)}

                      {!otpSent ? (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="otp-email" className="font-semibold">Adresse e-mail</Label>
                            <IconInput
                              icon={Mail}
                              id="otp-email"
                              type="email"
                              required
                              autoComplete="email"
                              value={guestEmail}
                              onChange={(e) => setGuestEmail(e.target.value)}
                              placeholder="votre-email@exemple.bj"
                            />
                          </div>
                          <Button type="submit" variant="sun" size="xl" className="w-full rounded-xl font-bold shadow-lg shadow-sun/30" disabled={loadingOtp}>
                            {loadingOtp ? <Loader2 className="animate-spin" /> : <Mail />}
                            Recevoir le code OTP
                          </Button>
                        </form>
                      ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="otp-code" className="font-semibold">Code de vérification (OTP)</Label>
                            <Input
                              id="otp-code"
                              type="text"
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              required
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value)}
                              placeholder="Saisir les 6 chiffres"
                              className="h-14 rounded-xl border-2 border-dashed border-primary/30 bg-secondary/40 text-center text-2xl font-extrabold tracking-[0.5em] text-primary placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus-visible:border-primary"
                            />
                          </div>
                          <Button type="submit" variant="sun" size="xl" className="w-full rounded-xl font-bold shadow-lg shadow-sun/30" disabled={loadingOtp}>
                            {loadingOtp && <Loader2 className="animate-spin" />}
                            Vérifier et voir mes commandes
                          </Button>
                          <Button type="button" variant="link" className="w-full" onClick={() => setOtpSent(false)}>
                            Modifier mon adresse e-mail
                          </Button>
                        </form>
                      )}
                    </div>

                    <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
                      Vous avez un compte ?{" "}
                      <button type="button" onClick={() => setGuestMode(false)} className="cursor-pointer font-semibold text-primary hover:underline">
                        S&apos;inscrire ou se connecter
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Container>
          </section>

          <Container className="pb-12 md:pb-16">
            <h3 className="mb-4 text-center text-lg font-extrabold tracking-tight md:text-xl">Pourquoi créer un compte ?</h3>
            <BenefitCards />
          </Container>
        </div>
      );
    }

    // Formulaire de connexion/inscription par défaut
    return (
      <div>
        <PageHeader
          art="checking-boxes"
          crumbs={[{ label: "Mes commandes" }]}
          title="Mes commandes"
          description="Connectez-vous pour consulter votre historique d'achats."
        />
        <section className="relative overflow-hidden py-10 md:py-14">
          {sectionCurves}
          <Container className="relative grid items-center gap-10 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <span className="mx-auto flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary lg:mx-0">
                <Sparkles className="size-3.5" /> Votre espace client
              </span>
              <h2 className="mt-4 text-center text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-left">
                Tous vos cadeaux,{" "}
                <span className="relative whitespace-nowrap text-primary">
                  suivis de près
                  <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                    <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun" />
                  </svg>
                </span>
              </h2>
              <ArtComposition
                className="mt-4"
                art="login"
                alt="Connexion à l'espace client"
                chips={[
                  { icon: Truck, title: "Suivi de livraison", text: "étape par étape" },
                  { icon: Package, title: "Historique", text: "toutes vos commandes" },
                ]}
              />
            </div>

            <div className="order-1 mx-auto flex w-full max-w-md flex-col gap-4 lg:order-2">
              <div className="relative">
                <div aria-hidden="true" className="absolute -right-3 -top-3 size-14 rotate-12 rounded-2xl bg-sun/80" />
                <div className="relative animate-rise rounded-3xl border bg-card p-6 shadow-2xl shadow-primary/10 sm:p-8">
                  <h2 className="text-2xl font-extrabold tracking-tight">Accéder à mon espace</h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">Connectez-vous ou créez un compte en quelques secondes.</p>

                  <div className="mt-6 space-y-4">
                    <Tabs value={authTab} onValueChange={(v) => { setAuthTab(v as AuthTab); setLoginError(""); }}>
                      <TabsList className="grid h-12 w-full grid-cols-2 rounded-xl p-1">
                        <TabsTrigger value="login" className="rounded-lg font-semibold data-[state=active]:shadow-md">
                          <Lock className="size-4" /> Connexion
                        </TabsTrigger>
                        <TabsTrigger value="register" className="rounded-lg font-semibold data-[state=active]:shadow-md">
                          <User className="size-4" /> Inscription
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>

                    {loginError && errorAlert(loginError)}

                    {authTab === "login" ? (
                      <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="mc-email" className="font-semibold">Email</Label>
                          <IconInput
                            icon={Mail}
                            id="mc-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={loginForm.email}
                            onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                            placeholder="kossi@exemple.bj"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mc-pwd" className="font-semibold">Mot de passe</Label>
                          <div className="relative">
                            <IconInput
                              icon={Lock}
                              id="mc-pwd"
                              type={showPwd ? "text" : "password"}
                              required
                              autoComplete="current-password"
                              value={loginForm.password}
                              onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                              placeholder="••••••••"
                              className="pr-11"
                            />
                            {pwdToggle}
                          </div>
                        </div>
                        <Button type="submit" variant="sun" size="xl" className="w-full rounded-xl font-bold shadow-lg shadow-sun/30" disabled={loadingAuth}>
                          {loadingAuth && <Loader2 className="animate-spin" />}
                          Se connecter
                        </Button>
                      </form>
                    ) : (
                      <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="mc-name" className="font-semibold">Nom complet *</Label>
                          <IconInput
                            icon={User}
                            id="mc-name"
                            type="text"
                            required
                            autoComplete="name"
                            value={regForm.name}
                            onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                            placeholder="Kossi Adjovi"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mc-remail" className="font-semibold">Email *</Label>
                          <IconInput
                            icon={Mail}
                            id="mc-remail"
                            type="email"
                            required
                            autoComplete="email"
                            value={regForm.email}
                            onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                            placeholder="kossi@exemple.bj"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="mc-rpwd" className="font-semibold">Mot de passe *</Label>
                          <div className="relative">
                            <IconInput
                              icon={Lock}
                              id="mc-rpwd"
                              type={showPwd ? "text" : "password"}
                              required
                              autoComplete="new-password"
                              value={regForm.password}
                              onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                              placeholder="Minimum 8 caractères"
                              className="pr-11"
                            />
                            {pwdToggle}
                          </div>
                        </div>
                        <Button type="submit" variant="sun" size="xl" className="w-full rounded-xl font-bold shadow-lg shadow-sun/30" disabled={loadingAuth}>
                          {loadingAuth && <Loader2 className="animate-spin" />}
                          Créer mon compte
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              </div>

              {/* Commande sans compte */}
              <div className="relative isolate overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-xl sm:p-6">
                <FlowLines className="-z-10" />
                <div className="absolute -right-16 -top-16 -z-10 size-48 rounded-full bg-sun/30 blur-2xl" />
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun text-ink shadow-md">
                    <KeyRound className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold">Commande sans compte ?</p>
                    <p className="mt-1 text-sm text-primary-foreground/75">
                      Retrouvez vos commandes avec l&apos;adresse e-mail utilisée, grâce à un code temporaire.
                    </p>
                  </div>
                </div>
                <Button variant="sun" className="mt-4 w-full rounded-xl font-semibold" onClick={() => setGuestMode(true)}>
                  <Mail /> Continuer avec mon e-mail (OTP)
                </Button>
              </div>
            </div>
          </Container>
        </section>

        <Container className="pb-12 md:pb-16">
          <h3 className="mb-4 text-center text-lg font-extrabold tracking-tight md:text-xl">Pourquoi créer un compte ?</h3>
          <BenefitCards />
        </Container>
      </div>
    );
  }

  // Calculs de pagination
  const totalPages = Math.max(1, Math.ceil(activeOrders.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedOrders = activeOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const pendingCount = activeOrders.filter((o) => o.status === "EN_ATTENTE").length;
  const inProgressCount = activeOrders.filter((o) => ["PAYEE", "EN_PREPARATION", "EXPEDIEE"].includes(o.status)).length;
  const deliveredCount = activeOrders.filter((o) => o.status === "LIVREE").length;

  const stats = [
    { label: "En attente", value: pendingCount, icon: Hourglass, tone: "bg-sun text-ink", muted: "text-ink/70", chip: "bg-ink/10" },
    { label: "En cours", value: inProgressCount, icon: Truck, tone: "bg-primary text-primary-foreground", muted: "text-primary-foreground/70", chip: "bg-white/15" },
    { label: "Livrées", value: deliveredCount, icon: PackageCheck, tone: "border bg-card text-foreground", muted: "text-muted-foreground", chip: "bg-secondary text-primary" },
  ];

  return (
    <div>
      <PageHeader
        art="checking-boxes"
        crumbs={[{ label: "Mon compte", page: "account" }, { label: "Mes commandes" }]}
        title="Mes commandes"
        description={
          <span className="break-words">
            {isAuthenticated
              ? "Consultez l'historique et l'avancement de vos achats."
              : `Commandes associées à l'adresse e-mail : ${guestEmail}`}
          </span>
        }
        actions={
          <Button
            variant="outline"
            className="rounded-full border-white/30 bg-white/10 text-primary-foreground backdrop-blur hover:bg-white/20 hover:text-primary-foreground"
            onClick={() => {
              if (guestVerified) {
                setGuestVerified(false);
                setGuestOrders([]);
                setGuestEmail("");
                setOtpCode("");
                setOtpSent(false);
              } else {
                navigate("home");
              }
            }}
          >
            <ArrowLeft />
            {guestVerified ? "Quitter le suivi" : "Boutique"}
          </Button>
        }
      />

      <Container className="py-6 md:py-10">
        {/* Résumé */}
        <div className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-4 md:mb-8">
          {stats.map(({ label, value, icon: Icon, tone, muted, chip }, i) => (
            <Reveal key={label} index={i}>
              <Tilt>
                <div className={cn("relative h-full overflow-hidden rounded-2xl p-3 shadow-sm sm:p-5", tone)}>
                  <svg viewBox="0 0 200 200" aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-32 opacity-20 sm:size-40">
                    <circle cx="100" cy="100" r="80" fill="none" strokeWidth="2" strokeDasharray="5 8" className="stroke-current" />
                  </svg>
                  <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl sm:size-12", chip)}>
                      <Icon className="size-4 sm:size-6" />
                    </span>
                    <div>
                      <p className="text-2xl font-extrabold leading-none sm:text-3xl">{loadingOrders ? "–" : value}</p>
                      <p className={cn("mt-1 text-xs font-medium sm:text-sm", muted)}>{label}</p>
                    </div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:gap-8">
          <div className="min-w-0">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight md:text-2xl">Historique</h2>
                <p className="text-sm text-muted-foreground">
                  {activeOrders.length} commande{activeOrders.length > 1 ? "s" : ""} au total
                </p>
              </div>
            </div>

            {loadingOrders ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border bg-card p-4 md:p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="size-14 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-56" />
                      </div>
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                    <Skeleton className="mt-5 h-8 w-full rounded-full" />
                  </div>
                ))}
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Chargement de vos commandes...
                </p>
              </div>
            ) : activeOrders.length > 0 ? (
              <div className="space-y-4">
                {paginatedOrders.map((order, idx) => {
                  const statusConf = STATUS_CONFIG[order.status] || { label: order.status, className: "", icon: Package, dot: "bg-muted-foreground" };
                  const StatusIcon = statusConf.icon;
                  const orderDate = new Date(order.createdAt).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  });
                  const isExpanded = expandedOrder === order.id;
                  const thumbs: string[] = (order.orderItems || [])
                    .map((item: any) => firstImage(item.product?.images))
                    .filter(Boolean)
                    .slice(0, 3);
                  const itemTotal = (order.orderItems || []).reduce((s: number, it: any) => s + (it.quantity || 0), 0);

                  return (
                    <Reveal key={order.id} index={idx}>
                      <article className={cn(
                        "group relative overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-lg",
                        isExpanded && "shadow-lg ring-2 ring-primary/15"
                      )}>
                        <span aria-hidden="true" className={cn("absolute inset-y-0 left-0 w-1", statusConf.dot)} />

                        {/* En-tête cliquable */}
                        <button
                          type="button"
                          onClick={() => toggleExpand(order.id)}
                          aria-expanded={isExpanded}
                          className="flex w-full cursor-pointer flex-col gap-4 p-4 pl-5 text-left transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between md:px-6"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {/* Vignettes produits */}
                            <div className="flex shrink-0 -space-x-4">
                              {thumbs.length > 0 ? (
                                thumbs.map((src, i) => (
                                  <img
                                    key={i}
                                    src={src}
                                    alt=""
                                    className="size-14 rounded-xl border-2 border-card bg-muted object-cover shadow-sm"
                                  />
                                ))
                              ) : (
                                <span className="grid size-14 place-items-center rounded-xl bg-secondary text-primary">
                                  <Package className="size-6" />
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-bold text-foreground">{order.orderNumber}</p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock className="size-3" />
                                Passée le {orderDate}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {itemTotal} article{itemTotal > 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-4 sm:justify-end">
                            <Badge variant="outline" className={cn("gap-1 rounded-full px-2.5 py-1", statusConf.className)}>
                              <StatusIcon className="size-3.5" />
                              {statusConf.label}
                            </Badge>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <p className="text-xs text-muted-foreground">Montant total</p>
                                <p className="text-lg font-extrabold text-primary">{formatPrice(order.totalAmount)}</p>
                              </div>
                              <span className={cn(
                                "grid size-9 place-items-center rounded-full border transition-all",
                                isExpanded ? "rotate-180 border-primary bg-primary text-primary-foreground" : "text-muted-foreground group-hover:border-primary group-hover:text-primary"
                              )}>
                                <ChevronDown className="size-4" />
                              </span>
                            </div>
                          </div>
                        </button>

                        {/* Avancement */}
                        <div className="px-4 pb-4 pl-5 md:px-6">
                          <OrderProgress status={order.status} />
                        </div>

                        {/* Articles (toujours visibles) */}
                        <div className="border-t bg-muted/40 px-4 py-3 pl-5 md:px-6">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Articles</p>
                          <ul className="space-y-2">
                            {order.orderItems.map((item: any, i: number) => {
                              const img = firstImage(item.product?.images);
                              return (
                                <li key={i} className="flex items-center justify-between gap-3 text-sm">
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    {img ? (
                                      <img src={img} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
                                    ) : (
                                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                                        <Gift className="size-4" />
                                      </span>
                                    )}
                                    <span className="line-clamp-1 text-foreground">{item.product.name}</span>
                                    <Badge variant="secondary" className="shrink-0 rounded-full">x{item.quantity}</Badge>
                                  </div>
                                  <span className="shrink-0 font-semibold">{formatPrice(item.price * item.quantity)}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        {/* Détails supplémentaires */}
                        {isExpanded && (
                          <div className="animate-rise space-y-4 border-t p-4 pl-5 md:px-6">
                            <div className="grid gap-3 text-sm sm:grid-cols-2">
                              <div className="rounded-xl border bg-secondary/40 p-4">
                                <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
                                  <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"><MapPin className="size-3.5" /></span>
                                  Destinataire & adresse
                                </p>
                                <p className="font-semibold">{order.clientName}</p>
                                <p className="mt-0.5 text-muted-foreground">{order.shippingAddress}</p>
                                <p className="mt-0.5 text-muted-foreground">Zone : {order.shippingZone?.name}</p>
                              </div>
                              <div className="rounded-xl border bg-sun-soft/60 p-4">
                                <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink">
                                  <span className="grid size-6 place-items-center rounded-full bg-sun text-ink"><Phone className="size-3.5" /></span>
                                  Contact & paiement
                                </p>
                                <p className="text-muted-foreground">Tél : {order.clientPhone}</p>
                                <p className="break-all text-muted-foreground">Email : {order.clientEmail}</p>
                                {order.transactionId && (
                                  <p className="mt-1 break-all font-mono text-xs text-muted-foreground">Tx ID : {order.transactionId}</p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                              <div className="flex flex-wrap items-center gap-2">
                                <CopyOrderNumberButton orderNumber={order.orderNumber} />
                                <Button variant="outline" size="sm" asChild>
                                  <a
                                    href={whatsappLink(`Bonjour Bénin Cadeau, je souhaite des informations sur ma commande ${order.orderNumber}`)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <MessageCircle /> Aide WhatsApp
                                  </a>
                                </Button>
                              </div>
                              {(order.status === "EN_ATTENTE" || order.status === "ANNULEE") && (
                                <RepayButton
                                  orderNumber={order.orderNumber}
                                  text="Procéder au paiement"
                                  size="default"
                                  variant="sun"
                                  className="w-full font-semibold sm:w-auto"
                                />
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    </Reveal>
                  );
                })}

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="flex items-center justify-between gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft />
                      <span className="hidden sm:inline">Précédent</span>
                    </Button>
                    <div className="flex flex-wrap items-center justify-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => (
                        <Button
                          key={i}
                          variant={currentPage === i + 1 ? "default" : "outline"}
                          size="icon"
                          className="size-9 rounded-full"
                          onClick={() => setCurrentPage(i + 1)}
                          aria-current={currentPage === i + 1 ? "page" : undefined}
                        >
                          {i + 1}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <span className="hidden sm:inline">Suivant</span>
                      <ChevronRight />
                    </Button>
                  </nav>
                )}
              </div>
            ) : (
              <div className="grid items-center gap-6 rounded-3xl border bg-card p-6 shadow-sm md:grid-cols-[1fr_1.1fr] md:p-8">
                <ArtComposition
                  className="h-[240px] sm:h-[300px]"
                  art="gifts"
                  alt="Des cadeaux qui attendent d'être offerts"
                  chips={[{ icon: Truck, title: "Livré en 24h", text: "à Cotonou" }]}
                />
                <div className="text-center md:text-left">
                  <h3 className="text-2xl font-extrabold tracking-tight">Aucune commande trouvée</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Aucune commande trouvée pour l&apos;adresse e-mail renseignée.</p>
                  <Button variant="sun" size="xl" className="mt-5 rounded-xl font-bold shadow-lg shadow-sun/30" onClick={() => navigate("catalogue")}>
                    Découvrir le catalogue <ArrowRight />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-[124px] lg:self-start">
            <div className="relative isolate overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl">
              <FlowLines className="-z-10" />
              <div className="absolute -right-16 -top-16 -z-10 size-48 rounded-full bg-sun/30 blur-2xl" />
              <img src="/illustrations/contact-us.svg" alt="" aria-hidden="true" className="mx-auto -mt-2 w-40 animate-float drop-shadow-xl" />
              <p className="mt-2 text-lg font-extrabold">Besoin d&apos;aide ?</p>
              <p className="mt-1 text-sm text-primary-foreground/75">Une question sur une livraison ou un paiement ? Notre équipe vous répond.</p>
              <div className="mt-4 grid gap-2">
                <Button variant="sun" className="w-full rounded-xl font-semibold" asChild>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> Nous écrire sur WhatsApp
                  </a>
                </Button>
                {isAuthenticated && (
                  <Button
                    variant="ghost"
                    className="w-full rounded-xl text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                    onClick={() => navigate("account")}
                  >
                    Mon compte <ArrowRight />
                  </Button>
                )}
              </div>
            </div>

            <ul className="space-y-2.5 rounded-3xl border bg-card p-5 text-sm shadow-sm">
              {[
                { icon: Truck, text: "24h à Cotonou, 48h partout au Bénin" },
                { icon: ShieldCheck, text: "Paiement FedaPay : MTN MoMo, Moov, carte" },
                { icon: Gift, text: "Emballage cadeau soigné" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-muted-foreground">{text}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Container>
    </div>
  );
}
