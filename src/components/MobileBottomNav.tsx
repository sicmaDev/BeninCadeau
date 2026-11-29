"use client";

import { House, LayoutGrid, ShoppingBag, PackageSearch, User } from "lucide-react";
import { useRouter, useCart, useAuth, type PageName } from "../lib/context";

const ITEMS: { label: string; page: PageName; icon: typeof House; match: PageName[] }[] = [
  { label: "Accueil", page: "home", icon: House, match: ["home"] },
  { label: "Catalogue", page: "catalogue", icon: LayoutGrid, match: ["catalogue", "product"] },
  { label: "Panier", page: "cart", icon: ShoppingBag, match: ["cart", "checkout"] },
  { label: "Suivi", page: "track-order", icon: PackageSearch, match: ["track-order"] },
  { label: "Compte", page: "account", icon: User, match: ["account", "my-orders"] },
];

// Barre de navigation fixée en bas de l'écran sur mobile et tablette (comme la vitrine des salons Big Soin).
export default function MobileBottomNav() {
  const { page: activePage, navigate } = useRouter();
  const { cartCount } = useCart();
  const { user } = useAuth();

  const go = (page: PageName) => {
    if (page === "account" && !user) {
      window.location.href = "/connexion?redirect=/compte";
      return;
    }
    navigate(page);
  };

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      aria-label="Navigation principale"
    >
      <ul className="mx-auto flex h-16 max-w-xl items-stretch justify-around px-1">
        {ITEMS.map(({ label, page, icon: Icon, match }) => {
          const active = match.includes(activePage);
          return (
            <li key={page} className="flex-1">
              <button
                onClick={() => go(page)}
                className="flex h-full w-full flex-col items-center justify-center gap-1"
                aria-current={active ? "page" : undefined}
              >
                <span
                  className={`relative grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 ${
                    active ? "bg-secondary text-primary" : "text-muted-foreground"
                  }`}
                >
                  <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                  {page === "cart" && cartCount > 0 && (
                    <span className="absolute -top-1 right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </span>
                <span className={`text-[11px] leading-none ${active ? "font-semibold text-primary" : "font-medium text-muted-foreground"}`}>{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
