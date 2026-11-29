"use client";

import { useState, useEffect } from "react";
import { LogOut, CheckCircle2, Loader2, Package, ArrowRight, UserRound, Phone, MapPin, Search, Heart } from "lucide-react";
import { Container, PageHeader } from "@/components/site";
import AddressBook from "@/components/account/AddressBook";
import MyReviews from "@/components/account/MyReviews";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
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
import { useAuth, useRouter } from "@/lib/context";
import { toast } from "sonner";

type AuthTab = "login" | "register";

export default function AccountPage() {
  const { user, loading, updateUser, login, register, logout } = useAuth();
  const { navigate } = useRouter();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [profileSaved, setProfileSaved] = useState(false);
  const [loadingProfileSave, setLoadingProfileSave] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Synchroniser l'état du profil local quand l'utilisateur change
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name,
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  // Rediriger vers la page dédiée de connexion si non connecté
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/connexion?redirect=/compte";
    }
  }, [user, loading]);

  const handleSaveProfile = async () => {
    if (!profile.name.trim()) {
      toast.error("Le nom ne peut pas être vide.");
      return;
    }
    if (!profile.email.trim()) {
      toast.error("L'adresse e-mail ne peut pas être vide.");
      return;
    }
    setLoadingProfileSave(true);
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
    } catch (err) {
      toast.error("Erreur réseau lors de la mise à jour.");
    } finally {
      setLoadingProfileSave(false);
    }
  };

  if (loading || !user) {
    return (
      <div>
        <PageHeader
          art="account"
          crumbs={[{ label: "Mon compte" }]}
          title="Mon compte"
          description={loading ? "Chargement de votre espace client..." : "Redirection vers la connexion..."}
        />
        <Container className="py-6 md:py-8">
          <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="size-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </Card>
            <Card className="p-6">
              <Skeleton className="h-5 w-1/3" />
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
              <Skeleton className="h-9 w-48" />
            </Card>
          </div>
        </Container>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "?";

  return (
    <div>
      <PageHeader
        art="account"
        crumbs={[{ label: "Mon compte" }]}
        title={`Bonjour, ${user.name.split(" ")[0]}`}
        description="Gérez vos informations personnelles et retrouvez vos commandes."
      />

      <Container className="py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Carte profil */}
          <Card className="lg:sticky lg:top-[124px] lg:self-start">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="size-14">
                  <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <CardTitle className="truncate text-lg font-semibold">{user.name}</CardTitle>
                  <CardDescription className="truncate">{user.email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {user.phone && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="size-4 shrink-0" /> {user.phone}
                </p>
              )}
              {user.address && (
                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 size-4 shrink-0" /> {user.address}
                </p>
              )}
              <Separator />
              <nav className="grid gap-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => navigate("my-orders")}>
                  <Package />
                  <span className="flex-1 text-left">Mes commandes</span>
                  <ArrowRight />
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/compte/favoris">
                    <Heart />
                    <span className="flex-1 text-left">Mes favoris</span>
                    <ArrowRight />
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => navigate("track-order")}>
                  <Search />
                  <span className="flex-1 text-left">Suivre une commande</span>
                  <ArrowRight />
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setShowLogoutConfirm(true)}
                >
                  <LogOut />
                  <span className="flex-1 text-left">Déconnexion</span>
                </Button>
              </nav>
            </CardContent>
          </Card>

          <div className="space-y-6">
          {/* Informations du profil */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <UserRound className="size-5 text-primary" /> Informations du profil
              </CardTitle>
              <CardDescription>
                Mettez à jour vos coordonnées personnelles et votre adresse de livraison par défaut.
              </CardDescription>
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
                  <Input
                    id="pf-name"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    autoComplete="name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pf-phone">Téléphone</Label>
                  <Input
                    id="pf-phone"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+229 97 00 00 00"
                    autoComplete="tel"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="pf-email">Adresse email</Label>
                  <Input
                    id="pf-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="pf-address">Adresse de livraison par défaut</Label>
                  <Input
                    id="pf-address"
                    value={profile.address}
                    onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Cotonou, Quartier Akpakpa, Rue..."
                    autoComplete="street-address"
                  />
                </div>
                <div className="flex flex-col gap-2 pt-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">Ces informations pré-remplissent vos prochaines commandes.</p>
                  <Button type="submit" disabled={loadingProfileSave} variant={profileSaved ? "secondary" : "default"} className="w-full sm:w-auto">
                    {loadingProfileSave ? (
                      <Loader2 className="animate-spin" />
                    ) : profileSaved ? (
                      <><CheckCircle2 /> Modifications enregistrées !</>
                    ) : (
                      <>Sauvegarder les modifications</>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <MyReviews />

          <AddressBook defaultName={user.name} defaultPhone={user.phone} />
          </div>
        </div>
      </Container>

      {/* Dialogue de confirmation de déconnexion */}
      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Se déconnecter ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir vous déconnecter de votre compte Bénin Cadeau ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setShowLogoutConfirm(false);
                try {
                  await fetch("/api/auth/logout", { method: "POST" });
                } catch (e) {}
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
