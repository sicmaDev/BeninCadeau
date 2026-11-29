"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Mail,
  Lock,
  User,
  Package,
  MapPin,
  Zap,
  Truck,
  ShieldCheck,
  Gift,
  Sparkles,
} from "lucide-react";
import { useAuth, useRouter } from "@/lib/context";
import { useSearchParams } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { FlowLines, Dots, Star } from "@/components/decor";

type AuthTab = "login" | "register";

const BENEFITS = [
  { icon: Package, title: "Historique", text: "Toutes vos commandes au même endroit" },
  { icon: MapPin, title: "Adresse enregistrée", text: "Votre livraison par défaut, prête" },
  { icon: Zap, title: "Commande express", text: "Validez votre panier plus vite" },
  { icon: Truck, title: "Suivi de livraison", text: "Suivez vos cadeaux jusqu'au bout" },
];

// Champ avec icône à gauche (et contenu optionnel à droite).
function IconField({
  id,
  label,
  icon: Icon,
  trailing,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; icon: typeof Mail; trailing?: React.ReactNode }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label}
      </Label>
      <div className="group relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
        <Input id={id} {...props} className="h-12 rounded-xl bg-muted/40 pl-10 pr-11 text-base transition-colors focus-visible:bg-background md:text-sm" />
        {trailing}
      </div>
    </div>
  );
}

export default function ConnexionPage() {
  const { user, login, register } = useAuth();
  const { navigate } = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "account";

  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const [showPwd, setShowPwd] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({ name: "", email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  // Rediriger si déjà connecté
  useEffect(() => {
    if (user) {
      if (redirectTarget === "account") {
        navigate("account");
      } else {
        window.location.href = redirectTarget;
      }
    }
  }, [user, redirectTarget]);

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

  const switchTab = (t: AuthTab) => {
    setAuthTab(t);
    setLoginError("");
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPwd(!showPwd)}
      aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  );

  const errorAlert = loginError && (
    <Alert variant="destructive" role="alert" className="animate-rise rounded-xl">
      <AlertCircle />
      <AlertDescription>{loginError}</AlertDescription>
    </Alert>
  );

  const logo = (
    <button onClick={() => navigate("home")} className="flex cursor-pointer items-center gap-3" aria-label="Bénin Cadeau, accueil">
      <span className="grid size-11 place-items-center rounded-full bg-white shadow-lg">
        <img src="/1-19.png" alt="" className="size-8 object-contain" />
      </span>
      <span className="text-lg font-extrabold tracking-tight">Bénin Cadeau</span>
    </button>
  );

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.1fr_1fr]">
      {/* ── Panneau de marque (desktop) ── */}
      <aside className="relative isolate hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col">
        <FlowLines className="-z-10" />
        <Dots className="-z-10" />
        <div className="absolute -right-32 -top-32 -z-10 size-[520px] rounded-full bg-sun/25 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 -z-10 size-[460px] rounded-full bg-royal/70 blur-3xl" />
        <Star className="absolute left-[12%] top-[22%] size-5 text-sun/70" />
        <Star className="absolute right-[14%] top-[14%] size-4 text-white/40" />
        <Star className="absolute bottom-[30%] right-[8%] size-6 text-sun/60" />

        <div className="flex items-center justify-between p-8 xl:p-10">
          {logo}
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <Gift className="size-3.5 text-sun" /> Espace client
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center px-8 xl:px-14">
          <h1 className="max-w-lg animate-rise text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
            Vos cadeaux,{" "}
            <span className="relative whitespace-nowrap text-sun">
              tout en un clic
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun/60" />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-md animate-rise text-base text-primary-foreground/80 [animation-delay:120ms] xl:text-lg">
            Des cadeaux qui font plaisir, livrés en 24h à Cotonou et sous 48h partout au Bénin.
          </p>

          {/* Composition visuelle */}
          <div className="relative mx-auto mt-6 h-[300px] w-full max-w-[460px] xl:h-[340px]">
            <div className="absolute inset-x-[12%] inset-y-[4%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-white/10" />
            <div className="absolute right-[12%] top-[2%] size-20 rounded-full bg-sun/80" />
            <img
              src="/illustrations/mobile-login.svg"
              alt="Connexion à l'espace client depuis un téléphone"
              className="absolute inset-0 m-auto h-full animate-float object-contain drop-shadow-2xl"
            />
            <div className="absolute left-0 top-[12%] flex animate-float-slow items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-foreground shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-sun text-ink">
                <ShieldCheck className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">Paiement sécurisé</span>
                <span className="block text-xs text-muted-foreground">MoMo · Moov · carte</span>
              </span>
            </div>
            <div className="absolute bottom-[6%] right-0 flex animate-float items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-foreground shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                <Truck className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">Livré en 24h</span>
                <span className="block text-xs text-muted-foreground">à Cotonou</span>
              </span>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-3 p-8 xl:px-14 xl:pb-10">
          {BENEFITS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="flex animate-rise items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur"
            >
              <span className={i % 2 === 0 ? "grid size-9 shrink-0 place-items-center rounded-lg bg-sun text-ink" : "grid size-9 shrink-0 place-items-center rounded-lg bg-white text-primary"}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block truncate text-xs text-primary-foreground/70">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>

      {/* ── Formulaire ── */}
      <main className="relative isolate flex flex-col overflow-hidden">
        {/* Décor léger */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/3 -z-10 size-96 rounded-full bg-sun/15 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 -z-10 size-80 rounded-full bg-primary/[0.07] blur-3xl" />
        <svg viewBox="0 0 800 900" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full">
          <path d="M-20 760 C 180 640, 360 860, 560 720 S 760 560, 820 620" fill="none" strokeWidth="2" className="stroke-sun/30" />
          <path d="M-20 160 C 160 80, 340 260, 520 160 S 740 40, 820 100" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/10" />
        </svg>

        {/* Bandeau mobile */}
        <div className="relative isolate overflow-hidden rounded-b-[2rem] bg-primary px-4 pb-6 pt-4 text-primary-foreground lg:hidden">
          <FlowLines className="-z-10" />
          <Dots className="-z-10" />
          <div className="absolute -right-20 -top-20 -z-10 size-64 rounded-full bg-sun/25 blur-3xl" />
          <div className="flex items-center justify-between">
            {logo}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("home")}
              className="rounded-full border-white/30 bg-white/10 text-primary-foreground hover:bg-white/20 hover:text-primary-foreground"
            >
              <ArrowLeft /> Accueil
            </Button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-extrabold leading-tight tracking-tight">
                Vos cadeaux, <span className="text-sun">en un clic</span>
              </p>
              <p className="mt-1 text-sm text-primary-foreground/75">Livraison 24h à Cotonou, 48h au Bénin.</p>
            </div>
            <img src="/illustrations/mobile-login.svg" alt="" aria-hidden="true" className="h-32 w-28 shrink-0 animate-float object-contain drop-shadow-xl sm:h-36 sm:w-36" />
          </div>
        </div>

        {/* Retour (desktop) */}
        <div className="hidden justify-end p-6 lg:flex xl:p-8">
          <Button variant="ghost" size="sm" onClick={() => navigate("home")} className="rounded-full">
            <ArrowLeft /> Retour à l&apos;accueil
          </Button>
        </div>

        <div className="flex flex-1 items-start justify-center px-4 pb-10 sm:px-6 lg:items-center lg:pb-16">
          <div className="relative -mt-4 w-full max-w-md lg:mt-0">
            <div aria-hidden="true" className="absolute -right-3 -top-3 size-16 rounded-2xl bg-sun/80 rotate-12" />
            <div aria-hidden="true" className="absolute -bottom-3 -left-3 size-12 rounded-full bg-primary/15" />

            <div className="relative animate-rise rounded-3xl border bg-card p-6 shadow-2xl shadow-primary/10 sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" /> {authTab === "login" ? "Content de vous revoir" : "Bienvenue chez nous"}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {authTab === "login" ? "Bon retour parmi nous" : "Créer un compte"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {authTab === "login"
                  ? "Connectez-vous à l'espace client Bénin Cadeau."
                  : "Inscrivez-vous en quelques secondes pour suivre vos commandes."}
              </p>

              <Tabs value={authTab} onValueChange={(v) => switchTab(v as AuthTab)} className="mt-6 gap-5">
                <TabsList className="grid h-12 w-full grid-cols-2 rounded-xl p-1">
                  <TabsTrigger value="login" className="rounded-lg font-semibold data-[state=active]:shadow-md">
                    <Lock className="size-4" /> Connexion
                  </TabsTrigger>
                  <TabsTrigger value="register" className="rounded-lg font-semibold data-[state=active]:shadow-md">
                    <User className="size-4" /> Inscription
                  </TabsTrigger>
                </TabsList>

                {errorAlert}

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <IconField
                      id="lg-email"
                      label="Email"
                      icon={Mail}
                      type="email"
                      required
                      autoComplete="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="kossi@exemple.bj"
                    />
                    <IconField
                      id="lg-pwd"
                      label="Mot de passe"
                      icon={Lock}
                      type={showPwd ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder="••••••••"
                      trailing={passwordToggle}
                    />
                    <Button type="submit" variant="sun" size="xl" disabled={loadingAuth} className="group mt-2 w-full rounded-xl font-bold shadow-lg shadow-sun/30">
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Se connecter
                      {!loadingAuth && <ArrowRight className="transition-transform group-hover:translate-x-1" />}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="flex flex-col gap-4">
                    <IconField
                      id="rg-name"
                      label="Nom complet *"
                      icon={User}
                      type="text"
                      required
                      autoComplete="name"
                      value={regForm.name}
                      onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Kossi Adjovi"
                    />
                    <IconField
                      id="rg-email"
                      label="Email *"
                      icon={Mail}
                      type="email"
                      required
                      autoComplete="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="kossi@exemple.bj"
                    />
                    <IconField
                      id="rg-pwd"
                      label="Mot de passe *"
                      icon={Lock}
                      type={showPwd ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={regForm.password}
                      onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                      placeholder="Minimum 8 caractères"
                      trailing={passwordToggle}
                    />
                    <Button type="submit" variant="sun" size="xl" disabled={loadingAuth} className="group mt-2 w-full rounded-xl font-bold shadow-lg shadow-sun/30">
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Créer mon compte
                      {!loadingAuth && <ArrowRight className="transition-transform group-hover:translate-x-1" />}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
                {authTab === "login" ? (
                  <p>
                    Pas encore de compte ?{" "}
                    <button type="button" onClick={() => switchTab("register")} className="cursor-pointer font-semibold text-primary hover:underline">
                      Inscrivez-vous
                    </button>
                  </p>
                ) : (
                  <p>
                    Déjà inscrit ?{" "}
                    <button type="button" onClick={() => switchTab("login")} className="cursor-pointer font-semibold text-primary hover:underline">
                      Connectez-vous
                    </button>
                  </p>
                )}
              </div>
            </div>

            {/* Avantages (mobile) */}
            <ul className="mt-6 grid grid-cols-2 gap-2.5 lg:hidden">
              {BENEFITS.map(({ icon: Icon, title }, i) => (
                <li key={title} className="flex items-center gap-2.5 rounded-xl border bg-card p-2.5 text-xs font-semibold shadow-sm">
                  <span className={i % 2 === 0 ? "grid size-8 shrink-0 place-items-center rounded-lg bg-sun text-ink" : "grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-primary"}>
                    <Icon className="size-4" />
                  </span>
                  {title}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Bénin Cadeau · Cotonou, Bénin</p>
          </div>
        </div>
      </main>
    </div>
  );
}
