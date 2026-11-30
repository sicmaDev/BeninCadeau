"use client";

import { Plus, PenLine, Truck, Star } from "lucide-react";
import WishlistButton from "./product/WishlistButton";
import type { Product } from "../lib/context";
import { useRouter, useCart } from "../lib/context";
import { Tilt } from "./motion";

interface Props {
  product: Product;
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("fr-FR").format(price) + " FCFA";

// Carte produit : la photo occupe toute la carte, le nom et le prix sont posés
// sur un dégradé sombre en bas, avec un simple bouton « + » pour le panier.
export default function ProductCard({ product }: Props) {
  const { navigate } = useRouter();
  const { addToCart } = useCart();
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <Tilt>
    <article
      onClick={() => navigate("product", { slug: product.slug })}
      className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-2xl bg-muted shadow-sm transition-shadow hover:shadow-xl"
    >
      <img
        src={product.images[0] || "/1-19.png"}
        alt={product.name}
        loading="lazy"
        className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      {/* Voile bleu (comme Big Soin) pour que la catégorie et le nom restent lisibles même sur une photo claire.
          Mobile : plus court et plus léger, le haut de la photo reste net. Tablette et ordinateur : sur toute la carte. */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(26_43_109/0.72)_0%,rgb(26_43_109/0.42)_35%,rgb(26_43_109/0.08)_62%,transparent_100%)] sm:bg-[linear-gradient(to_top,rgb(26_43_109/0.85)_0%,rgb(26_43_109/0.55)_45%,rgb(26_43_109/0.12)_75%,rgb(26_43_109/0.25)_100%)]" />

      {/* translateZ : avec l'effet 3D, les boutons doivent rester « au-dessus » de la carte pour recevoir le clic */}
      <div className="absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-2 [transform:translateZ(30px)] sm:inset-x-3 sm:top-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {product.isPersonalizable && (
            <span className="flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[11px] font-semibold text-primary backdrop-blur">
              <PenLine className="size-3" /> <span className="max-sm:hidden">Personnalisable</span>
            </span>
          )}
          {(soldOut || lowStock) && (
            <span className={`rounded-full px-2 py-1 text-[11px] font-semibold text-white ${soldOut ? "bg-black/70" : "bg-ribbon"}`}>
              {soldOut ? "Épuisé" : `Plus que ${product.stock}`}
            </span>
          )}
        </div>
        <WishlistButton product={product} className="shrink-0" />
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 p-3 text-white [text-shadow:0_1px_4px_rgb(10_18_60/0.85)] [transform:translateZ(30px)] sm:p-4">
        {product.categoryName && (
          <p className="mb-0.5 truncate text-[10px] font-semibold uppercase tracking-wider text-sun sm:text-[11px]">
            {product.categoryName}
          </p>
        )}
        <h3 className="line-clamp-2 text-ellipsis text-sm font-semibold leading-snug sm:text-base" title={product.name}>
          {product.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-[11px] text-white/70 sm:text-xs">
          <Truck className="size-3.5" /> {product.deliveryDays}
          {product.rating && (
            <span className="ml-auto flex items-center gap-0.5 font-semibold text-white">
              <Star className="size-3.5 fill-sun text-sun" /> {product.rating.average.toFixed(1)}
              <span className="font-normal text-white/60">({product.rating.count})</span>
            </span>
          )}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/20 pt-2.5">
          <div className="min-w-0">
            <p className="truncate text-base font-bold leading-none sm:text-lg">
              {new Intl.NumberFormat("fr-FR").format(product.price)}
              <span className="ml-1 text-[11px] font-medium text-white/70">FCFA</span>
            </p>
            {product.originalPrice && (
              <p className="mt-0.5 text-[11px] text-white/60 line-through">{formatPrice(product.originalPrice)}</p>
            )}
          </div>
          <button
            disabled={soldOut}
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, 1, "");
            }}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-sun text-ink shadow-lg transition-transform hover:scale-110 active:scale-95 disabled:opacity-50 sm:size-10"
            aria-label={`Ajouter ${product.name} au panier`}
          >
            <Plus className="size-5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </article>
    </Tilt>
  );
}
