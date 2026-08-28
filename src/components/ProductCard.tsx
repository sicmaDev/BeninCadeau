"use client";

import { Eye, Plus } from "lucide-react";
import type { Product } from "../lib/context";
import { useRouter, useCart } from "../lib/context";

interface Props {
  product: Product;
}

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("fr-FR").format(price) + " FCFA";

export default function ProductCard({ product }: Props) {
  const { navigate } = useRouter();
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1, "");
  };

  return (
    <div
      className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col h-full"
      onClick={() => navigate("product", { slug: product.slug })}
    >
      {/* Image Container */}
      <div className="relative aspect-square bg-muted overflow-hidden flex-shrink-0">
        <img
          src={product.images[0] || "/1-19.png"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.originalPrice && (
          <span className="absolute top-2.5 left-2.5 bg-destructive text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:py-1 rounded-full shadow-sm">
            -{Math.round((1 - product.price / product.originalPrice) * 100)}%
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2.5 right-2.5 bg-accent text-primary text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:py-1 rounded-full shadow-sm">
            Dernières pièces
          </span>
        )}
        {product.isPersonalizable && (
          <span className="absolute bottom-2.5 left-2.5 bg-primary/85 text-white text-[10px] sm:text-xs px-2 py-0.5 rounded-full backdrop-blur-sm shadow-sm">
            ✏️ Personnalisable
          </span>
        )}
        {/* Hover overlay for desktop */}
        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate("product", { slug: product.slug });
            }}
            className="bg-white text-primary rounded-full p-2.5 shadow-lg hover:bg-accent transition-colors cursor-pointer"
            aria-label="Voir le produit"
          >
            <Eye size={18} />
          </button>
          <button
            onClick={handleAddToCart}
            className="bg-primary text-white rounded-full p-2.5 shadow-lg hover:bg-accent hover:text-primary transition-colors cursor-pointer"
            aria-label="Ajouter au panier"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Info Container */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          <h3
            className="font-semibold text-foreground text-sm sm:text-base leading-snug mb-2 line-clamp-2 overflow-hidden text-ellipsis break-words"
            title={product.name}
          >
            {product.name}
          </h3>
        </div>

        <div className="mt-2 pt-1">
          <div className="flex items-center justify-between gap-1">
            <div className="flex flex-col">
              <p className="text-primary font-bold text-sm sm:text-base leading-none">
                {new Intl.NumberFormat("fr-FR").format(product.price)}{" "}
                <span className="text-[10px] sm:text-xs font-normal text-muted-foreground">FCFA</span>
              </p>
              {product.originalPrice && (
                <p className="text-muted-foreground text-[10px] line-through mt-0.5">
                  {new Intl.NumberFormat("fr-FR").format(product.originalPrice)}{" "}
                  <span className="text-[9px] font-normal">FCFA</span>
                </p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-primary text-white hover:bg-accent hover:text-primary transition-all active:scale-95 flex items-center justify-center shadow-sm flex-shrink-0 cursor-pointer"
              aria-label="Ajouter au panier"
            >
              <Plus size={18} className="stroke-[2.5]" />
            </button>
          </div>

          <p className="text-muted-foreground text-[10px] sm:text-xs mt-1.5 line-clamp-1">
            🚚 Livraison en {product.deliveryDays}
          </p>
        </div>
      </div>
    </div>
  );
}
