"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/lib/context";
import { useWishlist } from "@/lib/wishlist";
import { cn } from "@/app/components/ui/utils";

// Cœur « favori » : posé sur les cartes produit et sur la fiche produit.
export default function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const { has, toggle } = useWishlist();
  const active = has(product.id);
  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(product);
      }}
      aria-pressed={active}
      aria-label={active ? `Retirer ${product.name} des favoris` : `Ajouter ${product.name} aux favoris`}
      className={cn(
        "grid size-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition-transform hover:scale-110 active:scale-95 sm:size-9",
        className
      )}
    >
      <Heart className={cn("size-4 transition-colors sm:size-[18px]", active && "fill-ribbon text-ribbon")} />
    </button>
  );
}
