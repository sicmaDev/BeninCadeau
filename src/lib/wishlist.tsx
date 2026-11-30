"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "@/lib/toast";
import { useAuth, type Product } from "./context";

// Liste d'envies : enregistrée sur le compte quand le client est connecté,
// sinon dans ce navigateur (puis fusionnée avec le compte à la connexion).
const KEY = "bc_wishlist";

interface WishlistValue {
  ids: Set<string>;
  ready: boolean; // favoris chargés (compte ou navigateur)
  count: number;
  has: (productId: string) => boolean;
  toggle: (product: Product) => void;
}

const WishlistContext = createContext<WishlistValue | null>(null);

function readLocal(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 100) : [];
  } catch {
    return [];
  }
}

function writeLocal(ids: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {}
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return;
    const local = readLocal();
    if (!user) {
      setIds(new Set(local));
      setReady(true);
      return;
    }
    // Connexion : on envoie les favoris de ce navigateur, le serveur renvoie la liste complète
    fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds: local.length ? local : [] }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.productIds) {
          setIds(new Set(d.productIds));
          try {
            localStorage.removeItem(KEY);
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [user, loading]);

  const toggle = useCallback(
    (product: Product) => {
      const adding = !ids.has(product.id);
      const next = new Set(ids);
      if (adding) next.add(product.id);
      else next.delete(product.id);
      setIds(next);

      if (user) {
        const req = adding
          ? fetch("/api/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: Number(product.id) }),
            })
          : fetch(`/api/wishlist?productId=${encodeURIComponent(product.id)}`, { method: "DELETE" });
        req.then((r) => {
          if (!r.ok) throw new Error();
        }).catch(() => {
          setIds(ids);
          toast.error("Impossible de mettre à jour vos favoris.");
        });
      } else {
        writeLocal(next);
      }
      toast.success(adding ? `${product.name} ajouté à vos favoris` : "Retiré de vos favoris", {
        action: adding ? { label: "Voir", onClick: () => (window.location.href = "/compte/favoris") } : undefined,
      });
    },
    [ids, user]
  );

  return (
    <WishlistContext.Provider value={{ ids, ready, count: ids.size, has: (id) => ids.has(id), toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist outside WishlistProvider");
  return ctx;
}
