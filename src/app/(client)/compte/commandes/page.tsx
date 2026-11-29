"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff, Clock, Loader2, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Package, ArrowLeft, ArrowRight, Phone, Mail, CheckCircle2, MapPin, MessageCircle, Gift, AlertCircle } from "lucide-react";
import { whatsappLink } from "@/components/brand";
import { Container, PageHeader, EmptyState } from "@/components/site";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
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

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  EN_ATTENTE:     { label: "En attente de paiement", className: "border-sun bg-sun/15 text-foreground" },
  PAYEE:          { label: "Payée", className: "border-transparent bg-secondary text-secondary-foreground" },
  EN_PREPARATION: { label: "En préparation", className: "border-primary/30 bg-secondary text-primary" },
  EXPEDIEE:       { label: "Expédiée", className: "border-primary text-primary" },
  LIVREE:         { label: "Livrée", className: "border-transparent bg-primary text-primary-foreground" },
  ANNULEE:        { label: "Annulée", className: "border-destructive/30 bg-destructive/10 text-destructive" },
};

const ITEMS_PER_PAGE = 5;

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
    <Alert variant="destructive">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );

  const benefitsCard = (action: React.ReactNode) => (
    <Card className="lg:self-start">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Pourquoi créer un compte ?</CardTitle>
        <CardDescription>Commandez plus vite et suivez tout au même endroit.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-3">
            <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Recevoir des offres promotionnelles et codes de réduction exclusifs.</span>
          </li>
          <li className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Gérer et sauvegarder vos adresses de livraison par défaut pour commander plus vite.</span>
          </li>
          <li className="flex items-start gap-3">
            <Package className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>Accéder à votre historique de commande complet en un clic sans code OTP temporaire.</span>
          </li>
        </ul>
        {action}
      </CardContent>
    </Card>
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
          <Container className="py-6 md:py-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
              {/* Formulaire OTP */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "grid size-8 place-items-center rounded-full text-sm font-semibold",
                      otpSent ? "bg-secondary text-primary" : "bg-primary text-primary-foreground"
                    )}>
                      {otpSent ? <CheckCircle2 className="size-4" /> : 1}
                    </span>
                    <span className={cn("h-px w-6", otpSent ? "bg-primary" : "bg-border")} />
                    <span className={cn(
                      "grid size-8 place-items-center rounded-full text-sm font-semibold",
                      otpSent ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}>
                      2
                    </span>
                  </div>
                  <CardTitle className="mt-3 text-lg font-semibold">
                    {otpSent ? "Saisissez le code reçu" : "Votre adresse e-mail"}
                  </CardTitle>
                  <CardDescription>
                    {otpSent ? `Code envoyé à ${guestEmail}` : "Nous vous envoyons un code de vérification à usage unique."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {otpError && errorAlert(otpError)}

                  {!otpSent ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="otp-email">Adresse e-mail</Label>
                        <Input
                          id="otp-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="votre-email@exemple.bj"
                        />
                      </div>
                      <Button type="submit" size="lg" className="w-full" disabled={loadingOtp}>
                        {loadingOtp ? <Loader2 className="animate-spin" /> : <Mail />}
                        Recevoir le code OTP
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="otp-code">Code de vérification (OTP)</Label>
                        <Input
                          id="otp-code"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          required
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="Saisir les 6 chiffres"
                          className="h-11 text-center text-lg font-semibold tracking-[0.4em] placeholder:text-sm placeholder:font-normal placeholder:tracking-normal"
                        />
                      </div>
                      <Button type="submit" size="lg" className="w-full" disabled={loadingOtp}>
                        {loadingOtp && <Loader2 className="animate-spin" />}
                        Vérifier et voir mes commandes
                      </Button>
                      <Button type="button" variant="link" className="w-full" onClick={() => setOtpSent(false)}>
                        Modifier mon adresse e-mail
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>

              {benefitsCard(
                <Button type="button" variant="outline" className="w-full" onClick={() => setGuestMode(false)}>
                  S&apos;inscrire ou se connecter
                </Button>
              )}
            </div>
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
        <Container className="py-6 md:py-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Accéder à mon espace</CardTitle>
                <CardDescription>Connectez-vous ou créez un compte en quelques secondes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={authTab} onValueChange={(v) => { setAuthTab(v as AuthTab); setLoginError(""); }}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">Connexion</TabsTrigger>
                    <TabsTrigger value="register">Inscription</TabsTrigger>
                  </TabsList>
                </Tabs>

                {loginError && errorAlert(loginError)}

                {authTab === "login" ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="mc-email">Email</Label>
                      <Input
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
                      <Label htmlFor="mc-pwd">Mot de passe</Label>
                      <div className="relative">
                        <Input
                          id="mc-pwd"
                          type={showPwd ? "text" : "password"}
                          required
                          autoComplete="current-password"
                          value={loginForm.password}
                          onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                          placeholder="••••••••"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowPwd(!showPwd)}
                          aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                          className="absolute right-0 top-0 text-muted-foreground"
                        >
                          {showPwd ? <EyeOff /> : <Eye />}
                        </Button>
                      </div>
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={loadingAuth}>
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Se connecter
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="mc-name">Nom complet *</Label>
                      <Input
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
                      <Label htmlFor="mc-remail">Email *</Label>
                      <Input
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
                      <Label htmlFor="mc-rpwd">Mot de passe *</Label>
                      <div className="relative">
                        <Input
                          id="mc-rpwd"
                          type={showPwd ? "text" : "password"}
                          required
                          autoComplete="new-password"
                          value={regForm.password}
                          onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                          placeholder="Minimum 8 caractères"
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setShowPwd(!showPwd)}
                          aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                          className="absolute right-0 top-0 text-muted-foreground"
                        >
                          {showPwd ? <EyeOff /> : <Eye />}
                        </Button>
                      </div>
                    </div>
                    <Button type="submit" size="lg" className="w-full" disabled={loadingAuth}>
                      {loadingAuth && <Loader2 className="animate-spin" />}
                      Créer mon compte
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Commande sans compte ?</CardTitle>
                  <CardDescription>
                    Retrouvez vos commandes avec l&apos;adresse e-mail utilisée, grâce à un code temporaire.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" onClick={() => setGuestMode(true)}>
                    <Mail /> Continuer avec mon e-mail (OTP)
                  </Button>
                </CardContent>
              </Card>
              {benefitsCard(null)}
            </div>
          </div>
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

      <Container className="py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            {loadingOrders ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="p-4 md:p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="size-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-56" />
                      </div>
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </Card>
                ))}
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Chargement de vos commandes...
                </p>
              </div>
            ) : activeOrders.length > 0 ? (
              <div className="space-y-4">
                {paginatedOrders.map((order) => {
                  const statusConf = STATUS_CONFIG[order.status] || { label: order.status, className: "" };
                  const orderDate = new Date(order.createdAt).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                  });
                  const isExpanded = expandedOrder === order.id;

                  return (
                    <Card key={order.id} className="gap-0 overflow-hidden py-0">
                      {/* En-tête cliquable */}
                      <button
                        type="button"
                        onClick={() => toggleExpand(order.id)}
                        aria-expanded={isExpanded}
                        className="flex w-full cursor-pointer flex-col gap-3 p-4 text-left transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between md:px-6"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                            <Package className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{order.orderNumber}</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Clock className="size-3" />
                              Passée le {orderDate}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <Badge variant="outline" className={statusConf.className}>{statusConf.label}</Badge>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Montant total</p>
                              <p className="font-bold text-foreground">{formatPrice(order.totalAmount)}</p>
                            </div>
                            <span className="grid size-8 place-items-center rounded-md border text-muted-foreground">
                              {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                            </span>
                          </div>
                        </div>
                      </button>

                      {/* Articles (toujours visibles) */}
                      <div className="border-t bg-muted/40 px-4 py-3 md:px-6">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">Articles</p>
                        <ul className="space-y-1.5">
                          {order.orderItems.map((item: any, i: number) => (
                            <li key={i} className="flex items-center justify-between gap-3 text-sm">
                              <div className="flex min-w-0 items-center gap-2">
                                <span className="line-clamp-1 text-foreground">{item.product.name}</span>
                                <Badge variant="secondary" className="shrink-0">x{item.quantity}</Badge>
                              </div>
                              <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Détails supplémentaires */}
                      {isExpanded && (
                        <div className="space-y-4 border-t p-4 md:px-6">
                          <div className="grid gap-4 text-sm sm:grid-cols-2">
                            <div className="rounded-lg border p-4">
                              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <MapPin className="size-3.5" /> Destinataire & adresse
                              </p>
                              <p className="font-semibold">{order.clientName}</p>
                              <p className="mt-0.5 text-muted-foreground">{order.shippingAddress}</p>
                              <p className="mt-0.5 text-muted-foreground">Zone : {order.shippingZone?.name}</p>
                            </div>
                            <div className="rounded-lg border p-4">
                              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <Phone className="size-3.5" /> Contact & paiement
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
                                className="w-full sm:w-auto"
                              />
                            )}
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav aria-label="Pagination" className="flex items-center justify-between gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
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
                          className="size-8"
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
              <Card className="p-4 md:p-6">
                <EmptyState
                  icon={Gift}
                  title="Aucune commande trouvée"
                  description="Aucune commande trouvée pour l'adresse e-mail renseignée."
                  action={
                    <Button onClick={() => navigate("catalogue")}>
                      Découvrir le catalogue <ArrowRight />
                    </Button>
                  }
                />
              </Card>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-[124px] lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Résumé</CardTitle>
                <CardDescription>
                  {activeOrders.length} commande{activeOrders.length > 1 ? "s" : ""} au total
                </CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "En attente", value: pendingCount },
                    { label: "En cours", value: inProgressCount },
                    { label: "Livrées", value: deliveredCount },
                  ].map((s) => (
                    <div key={s.label} className="rounded-lg border p-3">
                      <dd className="text-xl font-bold">{s.value}</dd>
                      <dt className="text-xs text-muted-foreground">{s.label}</dt>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Besoin d&apos;aide ?</CardTitle>
                <CardDescription>Une question sur une livraison ou un paiement ? Notre équipe vous répond.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button variant="outline" className="w-full" asChild>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> Nous écrire sur WhatsApp
                  </a>
                </Button>
                {isAuthenticated && (
                  <Button variant="ghost" className="w-full" onClick={() => navigate("account")}>
                    Mon compte <ArrowRight />
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
