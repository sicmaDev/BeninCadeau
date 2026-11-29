"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff, Loader2, ArrowLeft, AlertCircle, Check } from "lucide-react";
import { useAuth, useRouter } from "@/lib/context";
import { useSearchParams } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/app/components/ui/card";

type AuthTab = "login" | "register";

const BENEFITS = [
  "Retrouvez l'historique de vos commandes",
  "Enregistrez votre adresse de livraison par défaut",
  "Commandez plus rapidement",
  "Suivez la livraison de vos cadeaux",
];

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

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPwd(!showPwd)}
      aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
      className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  );

  const errorAlert = loginError && (
    <Alert variant="destructive" role="alert">
      <AlertCircle />
      <AlertDescription>{loginError}</AlertDescription>
    </Alert>
  );

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      {/* Barre supérieure */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <button
          onClick={() => navigate("home")}
          className="flex cursor-pointer items-center gap-2.5"
          aria-label="Bénin Cadeau, accueil"
        >
          <span className="grid size-10 place-items-center rounded-full border bg-card">
            <img src="/1-19.png" alt="" className="size-7 object-contain" />
          </span>
          <span className="text-lg font-bold tracking-tight text-foreground">Bénin Cadeau</span>
        </button>
        <Button variant="ghost" size="sm" onClick={() => navigate("home")}>
          <ArrowLeft />
          <span className="hidden sm:inline">Retour à l&apos;accueil</span>
          <span className="sm:hidden">Accueil</span>
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6">
        <div className="grid w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-sm lg:max-w-5xl lg:grid-cols-2">
          {/* Panneau de marque (desktop) */}
          <aside className="hidden flex-col justify-between gap-8 bg-primary p-10 text-primary-foreground lg:flex">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-card">
                <img src="/1-19.png" alt="" className="size-9 object-contain" />
              </span>
              <span className="text-lg font-bold">Bénin Cadeau</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Votre espace client</h2>
              <p className="mt-2 text-sm text-primary-foreground/75">
                Des cadeaux qui font plaisir, livrés en 24h à Cotonou et sous 48h partout au Bénin.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-center gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sun text-primary">
                      <Check className="size-3.5" />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-primary-foreground/60">© {new Date().getFullYear()} Bénin Cadeau</p>
          </aside>

          {/* Formulaire */}
          <Card className="gap-6 rounded-none border-0 py-8 shadow-none">
            <CardHeader className="px-6 sm:px-8">
              <CardTitle className="text-2xl font-bold tracking-tight">
                {authTab === "login" ? "Bon retour parmi nous" : "Créer un compte"}
              </CardTitle>
              <CardDescription>
                {authTab === "login"
                  ? "Connectez-vous à l'espace client Bénin Cadeau."
                  : "Inscrivez-vous en quelques secondes pour suivre vos commandes."}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 sm:px-8">
              <Tabs
                value={authTab}
                onValueChange={(v) => {
                  setAuthTab(v as AuthTab);
                  setLoginError("");
                }}
                className="gap-4"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Connexion</TabsTrigger>
                  <TabsTrigger value="register">Inscription</TabsTrigger>
                </TabsList>

                {errorAlert}

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="lg-email">Email</Label>
                      <Input
                        id="lg-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="kossi@exemple.bj"
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="lg-pwd">Mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="lg-pwd"
                          type={showPwd ? "text" : "password"}
                          required
                          autoComplete="current-password"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                          placeholder="••••••••"
                          className="h-11 pr-10"
                        />
                        {passwordToggle}
                      </div>
                    </div>
                    <Button type="submit" size="lg" disabled={loadingAuth} className="mt-2 w-full">
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Se connecter
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="flex flex-col gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="rg-name">Nom complet *</Label>
                      <Input
                        id="rg-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={regForm.name}
                        onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Kossi Adjovi"
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="rg-email">Email *</Label>
                      <Input
                        id="rg-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={regForm.email}
                        onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="kossi@exemple.bj"
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="rg-pwd">Mot de passe *</Label>
                      <div className="relative">
                        <Input
                          id="rg-pwd"
                          type={showPwd ? "text" : "password"}
                          required
                          autoComplete="new-password"
                          value={regForm.password}
                          onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                          placeholder="Minimum 8 caractères"
                          className="h-11 pr-10"
                        />
                        {passwordToggle}
                      </div>
                    </div>
                    <Button type="submit" size="lg" disabled={loadingAuth} className="mt-2 w-full">
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Créer mon compte
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="justify-center px-6 text-center text-sm text-muted-foreground sm:px-8">
              {authTab === "login" ? (
                <p>
                  Pas encore de compte ?{" "}
                  <button type="button" onClick={() => { setAuthTab("register"); setLoginError(""); }} className="cursor-pointer font-semibold text-primary hover:underline">
                    Inscrivez-vous
                  </button>
                </p>
              ) : (
                <p>
                  Déjà inscrit ?{" "}
                  <button type="button" onClick={() => { setAuthTab("login"); setLoginError(""); }} className="cursor-pointer font-semibold text-primary hover:underline">
                    Connectez-vous
                  </button>
                </p>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
