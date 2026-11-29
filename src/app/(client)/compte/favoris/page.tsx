"use client";

import { useEffect, useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { Container, EmptyState, PageHeader } from "@/components/site";
import { Reveal } from "@/components/motion";
import { Button } from "@/app/components/ui/button";
import { useAuth, useRouter, type Product } from "@/lib/context";
import { useWishlist } from "@/lib/wishlist";

// Liste d'envies : produits du compte, ou de ce navigateur pour un visiteur non connecté.
export default function WishlistPage() {
  const { navigate } = useRouter();
  const { user, loading } = useAuth();
  const { ids } = useWishlist();
  const [products, setProducts] = useState<Product[] | null>(null);

  const key = [...ids].sort().join(",");
  useEffect(() => {
    if (loading) return;
    if (!ids.size) {
      setProducts([]);
      return;
    }
    const url = user ? "/api/wishlist" : `/api/products?ids=${encodeURIComponent(key)}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setProducts((d.products as Product[]).filter((p) => ids.has(p.id))))
      .catch(() => setProducts([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, user, loading]);

  return (
    <div>
      <PageHeader
        art="gifts"
        crumbs={[{ label: "Mon compte", page: "account" }, { label: "Mes favoris" }]}
        title="Mes favoris"
        description="Les cadeaux que vous avez mis de côté, pour les retrouver au bon moment."
      />
      <Container className="py-8 md:py-12">
        {products === null ? (
          <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Aucun favori pour le moment"
            description="Touchez le cœur d'un produit pour le retrouver ici."
            action={<Button variant="sun" onClick={() => navigate("catalogue")}>Découvrir le catalogue</Button>}
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              {products.length} cadeau{products.length > 1 ? "x" : ""} mis de côté
              {!user && " · connectez-vous pour les retrouver sur tous vos appareils"}
            </p>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {products.map((p, i) => (
                <Reveal key={p.id} index={i}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
