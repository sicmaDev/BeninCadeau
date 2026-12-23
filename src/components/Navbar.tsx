"use client";

import { useEffect, useState } from "react";
import { Search, ShoppingCart, User, Truck, Phone, LogOut, Package, X, Heart, Sparkles } from "lucide-react";
import { useRouter, useCart, useAuth, type PageName } from "../lib/context";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { cn } from "@/app/components/ui/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar";

import InstallAppButton from "./InstallApp";
import { Container } from "./site";
import { PHONE_DISPLAY } from "./brand";
import { BrandLogo, ChristmasGarland } from "./ChristmasEffects";
import { useFestiveTheme } from "@/lib/festive-theme";

const LINKS: { label: string; page: PageName; match: PageName[] }[] = [
  { label: "Accueil", page: "home", match: ["home"] },
  { label: "Catalogue", page: "catalogue", match: ["catalogue", "product"] },
  { label: "Mes commandes", page: "my-orders", match: ["my-orders"] },
  { label: "Suivi de commande", page: "track-order", match: ["track-order"] },
  { label: "À propos", page: "about", match: ["about"] },
  { label: "Contact", page: "contact", match: ["contact"] },
];

export default function Navbar() {
  const { page: activePage, navigate } = useRouter();
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const { festivalMeta, theme } = useFestiveTheme();
  const showFestiveBanner = Boolean(festivalMeta && theme.announcementBanner);
  const [query, setQuery] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => {
    if (!mobileSearch) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileSearch(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileSearch]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate("catalogue", { search: query.trim() });
    setQuery("");
    setMobileSearch(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur [--header-h:72px] md:[--header-h:108px]">
      {/* Bandeau d'infos */}
      <div
        className={cn(
          "hidden text-primary-foreground md:block",
          showFestiveBanner && festivalMeta ? festivalMeta.bannerGradient : "bg-primary"
        )}
      >
        <Container className="flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2">
            {showFestiveBanner && festivalMeta ? (
              <>
                <Sparkles className="size-3.5 text-sun" />
                <span className="font-semibold text-sun">{festivalMeta.bannerGreeting}</span>
                <span>Livraison en 24h à Cotonou, 48h partout au Bénin</span>
              </>
            ) : (
              <>
                <Truck className="size-3.5 text-sun" /> Livraison en 24h à Cotonou, 48h partout au Bénin
              </>
            )}
          </p>
          <a href="tel:+2290163904000" className="flex items-center gap-2 hover:text-sun">
            <Phone className="size-3.5 text-sun" /> {PHONE_DISPLAY}
          </a>
        </Container>
      </div>

      <Container className="flex h-[72px] items-center gap-4">
        <button onClick={() => navigate("home")} className="flex shrink-0 items-center gap-2" aria-label="Bénin Cadeau, accueil">
          <BrandLogo className="size-11" />
          <span className="text-lg font-bold tracking-tight text-primary lg:hidden xl:inline">Bénin Cadeau</span>
        </button>

        <nav className="mx-auto hidden items-center gap-1 rounded-full bg-muted p-1 lg:flex">
          {LINKS.map(({ label, page, match }) => {
            const active = match.includes(activePage);
            return (
              <button
                key={page}
                onClick={() => navigate(page)}
                className={cn(
                  "whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition-all xl:px-4 xl:text-sm",
                  active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-background hover:text-foreground"
                )}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setMobileSearch((v) => !v)} aria-label="Rechercher">
            {mobileSearch ? <X /> : <Search />}
          </Button>
          <div className="lg:hidden">
            <InstallAppButton variant="icon" />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Mon compte" className="rounded-full outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary/40">
                <Avatar className="size-9">
                  <AvatarImage src="/avatar.svg" alt="" />
                  <AvatarFallback className="bg-muted text-primary">
                    <User className="size-[18px]" />
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {user ? (
                <>
                  <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("account")}>
                    <User /> Mon profil
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("my-orders")}>
                    <Package /> Mes commandes
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => (window.location.href = "/compte/favoris")}>
                    <Heart /> Mes favoris
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()}>
                    <LogOut /> Se déconnecter
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => (window.location.href = "/connexion?redirect=/compte")}>
                    <User /> Se connecter
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("my-orders")}>
                    <Package /> Mes commandes
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => (window.location.href = "/compte/favoris")}>
                    <Heart /> Mes favoris
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={() => navigate("cart")}
            className={cn(
              "relative hidden size-11 place-items-center rounded-full transition-colors lg:grid",
              activePage === "cart" || activePage === "checkout" ? "bg-primary text-primary-foreground" : "bg-secondary text-primary hover:bg-primary hover:text-primary-foreground"
            )}
            aria-label={`Panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`}
          >
            <ShoppingCart className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 animate-pop place-items-center rounded-full bg-sun px-1 text-[11px] font-bold text-ink ring-2 ring-background">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>
        </div>
      </Container>

      {/* Recherche flottante : posée au-dessus de la page, sans la pousser */}
      {mobileSearch && (
        <>
          {/* Zone invisible : un appui en dehors du champ ferme la recherche */}
          <button
            aria-label="Fermer la recherche"
            onClick={() => setMobileSearch(false)}
            className="fixed inset-0 top-[var(--header-h)] -z-10 cursor-default"
          />
          <div className="absolute inset-x-0 top-full z-50 animate-rise">
            <Container className="max-w-2xl pt-3">
              <form onSubmit={submit} className="relative w-full">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-sun-deep" />
                <Input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher un cadeau…"
                  className="h-12 rounded-full border-2 border-sun bg-background pl-11 shadow-lg focus-visible:border-sun focus-visible:ring-sun/30"
                  aria-label="Rechercher un cadeau"
                />
              </form>
            </Container>
          </div>
        </>
      )}
      <ChristmasGarland />
    </header>
  );
}
