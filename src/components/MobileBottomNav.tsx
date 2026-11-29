"use client";

import { House, LayoutGrid, ShoppingBag, Package, PackageSearch } from "lucide-react";
import { useRouter, useCart, type PageName } from "../lib/context";
import { cn } from "@/app/components/ui/utils";

type Item = { label: string; page: PageName; icon: typeof House; match: PageName[] };

const LEFT: Item[] = [
  { label: "Accueil", page: "home", icon: House, match: ["home"] },
  { label: "Catalogue", page: "catalogue", icon: LayoutGrid, match: ["catalogue", "product"] },
];

const RIGHT: Item[] = [
  { label: "Commandes", page: "my-orders", icon: Package, match: ["my-orders"] },
  { label: "Suivi", page: "track-order", icon: PackageSearch, match: ["track-order"] },
];

// Barre de navigation mobile : fond bleu aux coins arrondis en haut, panier au centre
// dans un rond jaune qui dépasse de la barre (posé dans un creux de la couleur de la page).
export default function MobileBottomNav() {
  const { page: activePage, navigate } = useRouter();
  const { cartCount } = useCart();
  const cartActive = activePage === "cart" || activePage === "checkout";

  const tab = ({ label, page, icon: Icon, match }: Item) => {
    const active = match.includes(activePage);
    return (
      <li key={page} className="flex-1">
        <button
          onClick={() => navigate(page)}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-full w-full flex-col items-center justify-center gap-1 transition-colors",
            active ? "text-sun" : "text-primary-foreground/85 hover:text-primary-foreground"
          )}
        >
          <Icon className="size-5" strokeWidth={active ? 2.4 : 1.9} />
          <span className={cn("text-[11px] leading-none", active ? "font-bold" : "font-medium")}>{label}</span>
        </button>
      </li>
    );
  };

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border-2 border-b-0 border-white bg-primary pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgba(10,15,53,0.45)] lg:hidden"
    >
      <ul className="relative mx-auto flex h-16 max-w-xl items-stretch px-2">
        {LEFT.map(tab)}

        {/* Panier au centre : le rond dépasse légèrement de la barre, sans libellé */}
        <li className="flex-1">
          <button
            onClick={() => navigate("cart")}
            aria-label={`Panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`}
            aria-current={cartActive ? "page" : undefined}
            className="relative flex h-full w-full items-center justify-center"
          >
            <span className="absolute left-1/2 top-0 grid size-[52px] -translate-x-1/2 -translate-y-[38%] place-items-center rounded-full bg-sun text-ink ring-[3px] ring-white transition-transform active:scale-95">
              <ShoppingBag className="size-6" strokeWidth={2.2} />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-ribbon px-1 text-[10px] font-bold leading-none text-white ring-2 ring-sun">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </span>
          </button>
        </li>

        {RIGHT.map(tab)}
      </ul>
    </nav>
  );
}
