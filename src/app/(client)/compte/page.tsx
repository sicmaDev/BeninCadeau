"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter as useNextRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Package,
  PackageSearch,
  Pencil,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { Container, PageHeader } from "@/components/site";
import AddressBook from "@/components/account/AddressBook";
import MyReviews from "@/components/account/MyReviews";
import FavoritesGrid from "@/components/account/FavoritesGrid";
import { formatPrice } from "@/components/ProductCard";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Skeleton } from "@/app/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { cn } from "@/app/components/ui/utils";
import { useAuth } from "@/lib/context";
import { useWishlist } from "@/lib/wishlist";

// Espace client : carte profil (avatar, nom, adresse, ancienneté) et menu à gauche sur ordinateur ;
// sur mobile, carte profil + chiffres clés + liste de menus, chaque rubrique s'ouvrant en plein écran.

type Tab = "apercu" | "profil" | "favoris" | "avis" | "adresses";

const MENU: { tab?: Tab; href?: string; label: string; icon: LucideIcon }[] = [
  { tab: "apercu", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/compte/commandes", label: "Mes commandes", icon: Package },
  { tab: "favoris", label: "Mes favoris", icon: Heart },
  { tab: "avis", label: "Mes avis", icon: MessageSquareQuote },
  { tab: "adresses", label: "Carnet d'adresses", icon: BookMarked },
  { tab: "profil", label: "Informations personnelles", icon: UserRound },
  { href: "/suivi-commande", label: "Suivre une commande", icon: PackageSearch },
];

const TITLES: Record<Tab, string> = {
  apercu: "Tableau de bord",
  profil: "Informations personnelles",
  favoris: "Mes favoris",
  avis: "Mes avis",
  adresses: "Carnet d'adresses",
};

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  EN_ATTENTE: { label: "En attente", className: "bg-sun-soft text-ink" },
  PAYEE: { label: "Payée", className: "bg-emerald-50 text-emerald-700" },
  EN_PREPARATION: { label: "En préparation", className: "bg-primary/10 text-primary" },
  EXPEDIEE: { label: "Expédiée", className: "bg-primary/10 text-primary" },
  LIVREE: { label: "Livrée", className: "bg-emerald-50 text-emerald-700" },
  ANNULEE: { label: "Annulée", className: "bg-muted text-muted-foreground" },
};

interface OrderSummary {
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  orderItems: { quantity: number }[];
}

const memberSince = (iso?: string) =>
  iso ? `Membre depuis le ${new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}` : "";

function ProfileAvatar({ size = "size-24" }: { size?: string }) {
  return (
    <span className={cn("relative mx-auto block rounded-full bg-secondary p-1 ring-[3px] ring-sun", size)}>
      <img src="/avatar.svg" alt="" className="size-full rounded-full object-cover" />
    </span>
  );
}

function ProfileCard({ name, address, phone, since, onEdit }: { name: string; address: string; phone: string; since: string; onEdit?: () => void }) {
  return (
    <div className="px-5 pb-5 pt-6 text-center">
      <ProfileAvatar />
      <p className="mt-3 text-lg font-bold capitalize leading-tight">{name}</p>
      {address && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{address}</p>}
      {phone && <p className="text-sm text-muted-foreground">{phone}</p>}
      {since && <p className="mt-1 text-xs text-muted-foreground/80">{since}</p>}
      {onEdit && (
        <Button variant="outline" size="sm" className="mt-4 rounded-full border-primary/40 text-primary" onClick={onEdit}>
          <Pencil /> Modifier le profil
        </Button>
      )}
    </div>
  );
}

export default function AccountPage() {
  const { user, loading, updateUser } = useAuth();
  const { count: favorites } = useWishlist();
  const pathname = usePathname();
  const router = useNextRouter();
  const params = useSearchParams();
  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabParam && tabParam in TITLES ? tabParam : "apercu";

  const [profile, setProfile] = useState({ name: "", email: "", phone: "", address: "" });
  const [profileSaved, setProfileSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [createdAt, setCreatedAt] = useState<string>();
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [toReview, setToReview] = useState(0);

  const go = (t: Tab | null) => {
    router.push(t ? `${pathname}?tab=${t}` : pathname, { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (user) setProfile({ name: user.name, email: user.email || "", phone: user.phone || "", address: user.address || "" });
  }, [user]);

  useEffect(() => {
    if (!loading && !user) window.location.href = "/connexion?redirect=/compte";
  }, [user, loading]);

  // Ancienneté, commandes et avis à donner pour le tableau de bord
  useEffect(() => {
    if (!user) return;
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setCreatedAt(d.user?.createdAt)).catch(() => {});
    fetch("/api/orders").then((r) => (r.ok ? r.json() : { orders: [] })).then((d) => setOrders(d.orders || [])).catch(() => setOrders([]));
    fetch("/api/reviews/mine")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d: { products: { review: unknown }[] }) => setToReview(d.products.filter((p) => !p.review).length))
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async () => {
    if (!profile.name.trim()) return toast.error("Le nom ne peut pas être vide.");
    if (!profile.email.trim()) return toast.error("L'adresse e-mail ne peut pas être vide.");
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        setProfileSaved(true);
        updateUser(profile);
        toast.success("Profil mis à jour !");
        setTimeout(() => setProfileSaved(false), 2000);
      } else {
        const data = await res.json();
        toast.error(data.error || "Impossible de sauvegarder le profil.");
      }
    } catch {
      toast.error("Erreur réseau lors de la mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div>
        <div className="hidden lg:block">
          <PageHeader art="account" crumbs={[{ label: "Mon compte" }]} title="Mon compte" description="Chargement de votre espace client…" />
        </div>
        <Container className="py-8">
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            <Skeleton className="h-96 rounded-2xl" />
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </Container>
      </div>
    );
  }

  const paid = (orders || []).filter((o) => o.status !== "EN_ATTENTE" && o.status !== "ANNULEE");
  const spent = paid.reduce((s, o) => s + o.totalAmount, 0);
  const since = memberSince(createdAt);

  const stats = [
    { icon: Package, value: orders ? String(orders.length) : "…", label: "Commandes" },
    { icon: Wallet, value: orders ? formatPrice(spent).replace(" FCFA", " F") : "…", label: "Dépensés" },
    { icon: Heart, value: String(favorites), label: "Favoris" },
  ];

  // ── Contenu des rubriques ────────────────────────────────────────────────
  const sections: Record<Tab, ReactNode> = {
    apercu: (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[...stats, { icon: MessageSquareQuote, value: String(toReview), label: "Avis à donner" }].map(({ icon: Icon, value, label }) => (
            <div key={label} className="rounded-2xl border bg-card p-4 shadow-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-sun">
                <Icon className="size-5" />
              </span>
              <p className="mt-3 truncate text-xl font-extrabold">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {toReview > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center">
            <MessageSquareQuote className="size-8 shrink-0 text-sun" />
            <div className="flex-1">
              <p className="font-semibold">Vous avez reçu {toReview} cadeau{toReview > 1 ? "x" : ""} à noter</p>
              <p className="text-sm text-primary-foreground/75">Votre avis aide les autres clients à bien choisir.</p>
            </div>
            <Button variant="sun" onClick={() => go("avis")}>Donner mon avis</Button>
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div className="space-y-1.5">
              <CardTitle className="text-lg font-semibold">Dernières commandes</CardTitle>
              <CardDescription>Le suivi détaillé est dans « Mes commandes ».</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/compte/commandes">Tout voir <ChevronRight /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            {orders === null ? (
              <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
            ) : orders.length === 0 ? (
              <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">Aucune commande pour le moment.</p>
            ) : (
              <ul className="divide-y">
                {orders.slice(0, 4).map((o) => {
                  const st = STATUS_LABEL[o.status] || STATUS_LABEL.EN_ATTENTE;
                  const items = o.orderItems.reduce((s, i) => s + i.quantity, 0);
                  return (
                    <li key={o.orderNumber}>
                      <Link href="/compte/commandes" className="flex items-center gap-3 py-3 hover:text-primary">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                          <Package className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-mono text-sm font-semibold">{o.orderNumber}</span>
                          <span className="block text-xs text-muted-foreground">
                            {new Date(o.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {items} article{items > 1 ? "s" : ""}
                          </span>
                        </span>
                        <span className={cn("hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline", st.className)}>{st.label}</span>
                        <span className="w-24 shrink-0 text-right text-sm font-bold">{formatPrice(o.totalAmount)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    ),
    profil: (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <UserRound className="size-5 text-primary" /> Informations personnelles
          </CardTitle>
          <CardDescription>Ces informations pré-remplissent vos prochaines commandes.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveProfile();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="pf-name">Nom complet</Label>
              <Input id="pf-name" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} autoComplete="name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pf-phone">Téléphone</Label>
              <Input id="pf-phone" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="+229 97 00 00 00" autoComplete="tel" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pf-email">Adresse e-mail</Label>
              <Input id="pf-email" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} autoComplete="email" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pf-address">Adresse principale</Label>
              <Input id="pf-address" value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} placeholder="Cotonou, Quartier Akpakpa, Rue…" autoComplete="street-address" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={saving} variant={profileSaved ? "secondary" : "default"} className="w-full sm:w-auto">
                {saving ? <Loader2 className="animate-spin" /> : profileSaved ? <><CheckCircle2 /> Modifications enregistrées</> : "Enregistrer les modifications"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    ),
    favoris: <FavoritesGrid columns="lg:grid-cols-3" />,
    avis: <MyReviews />,
    adresses: <AddressBook defaultName={user.name} defaultPhone={user.phone} />,
  };

  const menuItemClass = (active: boolean) =>
    cn(
      "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors",
      active ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/80 hover:bg-secondary hover:text-primary"
    );
  const iconClass = (active: boolean) =>
    cn("grid size-8 shrink-0 place-items-center rounded-lg transition-colors", active ? "bg-sun text-ink" : "bg-secondary text-primary group-hover:bg-card");

  return (
    <div>
      {/* Bannière sur ordinateur seulement : sur mobile, la carte profil ouvre directement la page */}
      <div className="hidden lg:block">
        <PageHeader
          art="account"
          crumbs={[{ label: "Mon compte" }]}
          title={`Bonjour, ${user.name.split(" ")[0]}`}
          description="Vos commandes, vos favoris, vos avis et vos adresses, au même endroit."
        />
      </div>

      <Container className="py-5 md:py-10">
        {/* ── Mobile : accueil du compte ou rubrique ouverte ── */}
        <div className="lg:hidden">
          {tabParam && tabParam in TITLES ? (
            <div>
              <div className="mb-4 flex items-center gap-3">
                <button onClick={() => go(null)} className="grid size-10 place-items-center rounded-full border bg-card shadow-sm" aria-label="Retour">
                  <ArrowLeft className="size-5" />
                </button>
                <h2 className="text-lg font-bold">{TITLES[tab]}</h2>
              </div>
              {sections[tab]}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border bg-card shadow-sm">
                <ProfileCard name={user.name} address={user.address} phone={user.phone} since={since} onEdit={() => go("profil")} />
              </div>
              <div className="grid grid-cols-3 divide-x rounded-2xl border bg-card py-4 shadow-sm">
                {stats.map(({ icon: Icon, value, label }) => (
                  <div key={label} className="px-2 text-center">
                    <p className="flex items-center justify-center gap-1.5 font-bold">
                      <Icon className="size-4 text-primary" /> <span className="truncate">{value}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
                  </div>
                ))}
              </div>
              <nav className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
                {MENU.filter((m) => m.tab !== "apercu").map(({ tab: t, href, label, icon: Icon }) => {
                  const inner = (
                    <>
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="flex-1 text-[15px] font-medium">{label}</span>
                      {t === "avis" && toReview > 0 && <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-ink">{toReview}</span>}
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </>
                  );
                  return href ? (
                    <Link key={label} href={href} className="flex items-center gap-3 p-3.5 active:bg-secondary">{inner}</Link>
                  ) : (
                    <button key={label} onClick={() => go(t!)} className="flex w-full items-center gap-3 p-3.5 text-left active:bg-secondary">{inner}</button>
                  );
                })}
              </nav>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-card p-3.5 text-[15px] font-semibold text-destructive shadow-sm"
              >
                <LogOut className="size-5" /> Déconnexion
              </button>
            </div>
          )}
        </div>

        {/* ── Ordinateur : carte profil et menu à gauche, rubrique à droite ── */}
        <div className="hidden gap-8 lg:grid lg:grid-cols-[300px_1fr]">
          <aside className="h-fit overflow-hidden rounded-2xl border bg-card shadow-sm lg:sticky lg:top-32">
            <div className="border-b bg-gradient-to-b from-secondary/60 to-card">
              <ProfileCard name={user.name} address={user.address} phone={user.phone} since={since} />
            </div>
            <nav className="space-y-1 p-3">
              {MENU.map(({ tab: t, href, label, icon: Icon }) => {
                const active = !!t && t === tab;
                return href ? (
                  <Link key={label} href={href} className={menuItemClass(false)}>
                    <span className={iconClass(false)}><Icon className="size-4" /></span>
                    <span className="flex-1">{label}</span>
                  </Link>
                ) : (
                  <button key={label} onClick={() => go(t!)} className={menuItemClass(active)} aria-current={active ? "page" : undefined}>
                    <span className={iconClass(active)}><Icon className="size-4" /></span>
                    <span className="flex-1">{label}</span>
                    {t === "avis" && toReview > 0 && (
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", active ? "bg-sun text-ink" : "bg-sun-soft text-ink")}>{toReview}</span>
                    )}
                  </button>
                );
              })}
              <button onClick={() => setShowLogoutConfirm(true)} className="mt-2 flex w-full items-center gap-3 rounded-xl border-t px-3 pb-1 pt-3 text-sm font-medium text-destructive hover:text-destructive/80">
                <span className="grid size-8 place-items-center rounded-lg bg-destructive/10"><LogOut className="size-4" /></span>
                Déconnexion
              </button>
            </nav>
          </aside>

          <section className="min-w-0">
            {/* Les rubriques en carte ont déjà leur propre titre */}
            {(tab === "apercu" || tab === "favoris") && <h2 className="mb-5 text-2xl font-bold tracking-tight">{TITLES[tab]}</h2>}
            {sections[tab]}
          </section>
        </div>
      </Container>

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Se déconnecter ?</AlertDialogTitle>
            <AlertDialogDescription>Êtes-vous sûr de vouloir vous déconnecter de votre compte Bénin Cadeau ?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setShowLogoutConfirm(false);
                try {
                  await fetch("/api/auth/logout", { method: "POST" });
                } catch {}
                window.location.href = "/";
              }}
            >
              Oui, me déconnecter
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
