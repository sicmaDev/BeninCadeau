"use client";

import { useEffect, useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Tag,
  PenLine,
  Loader2,
  ShieldCheck,
  X,
  Truck,
  MessageCircle,
} from "lucide-react";
import { formatPrice } from "@/components/ProductCard";
import { Container, PageHeader, EmptyState } from "@/components/site";
import { getCategoryIcon, whatsappLink } from "@/components/brand";
import { useRouter, useCart } from "@/lib/context";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { Badge } from "@/app/components/ui/badge";

export default function CartPage() {
  const { navigate } = useRouter();
  const { cart, removeFromCart, updateQty, applyPromo, subtotal } = useCart();
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [loadingPromo, setLoadingPromo] = useState(false);
  const [categories, setCategories] = useState<{ name: string; slug: string }[]>([]);

  const isEmpty = cart.items.length === 0;

  // Suggestions de catégories lorsque le panier est vide
  useEffect(() => {
    if (!isEmpty) return;
    let cancelled = false;
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d) => {
        if (!cancelled) setCategories(d.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isEmpty]);

  const handlePromo = async () => {
    if (!promoInput.trim()) return;
    setLoadingPromo(true);
    setPromoError("");
    try {
      const res = await fetch("/api/promocodes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        // Si c'est un pourcentage (ex: 10%), discountValue = 10 -> coefficient = 0.1
        // Si c'est fixe (ex: 5000 FCFA), discountValue = 5000 -> coefficient = 5000 / subtotal
        const discountCoeff = data.discountType === "PERCENTAGE"
          ? data.discountValue / 100
          : data.discountValue / subtotal;
        applyPromo(data.code, discountCoeff);
        setPromoInput("");
      } else {
        setPromoError(data.error || "Code promo invalide ou expiré.");
      }
    } catch (err) {
      setPromoError("Erreur de validation du code promo.");
    } finally {
      setLoadingPromo(false);
    }
  };

  const discount = cart.promoDiscount ? subtotal * cart.promoDiscount : 0;
  const total = subtotal - discount;
  const itemCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  if (isEmpty) {
    return (
      <div>
        <PageHeader
          art="shopping-bag"
          crumbs={[{ label: "Panier" }]}
          title="Mon panier"
          description="Retrouvez ici les cadeaux que vous avez sélectionnés."
        />
        <Container className="py-6 md:py-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <Card className="gap-0 p-4 md:p-6">
              <EmptyState
                icon={ShoppingBag}
                title="Votre panier est vide"
                description="Ajoutez des produits à votre panier pour commencer votre commande."
                action={
                  <Button onClick={() => navigate("catalogue")}>
                    Voir le catalogue <ArrowRight />
                  </Button>
                }
              />
              {categories.length > 0 && (
                <div className="mt-6">
                  <p className="text-lg font-semibold">Trouver l&apos;inspiration</p>
                  <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {categories.slice(0, 6).map((c) => {
                      const Icon = getCategoryIcon(c.slug, c.name);
                      return (
                        <Button
                          key={c.slug}
                          variant="outline"
                          className="h-auto justify-start py-3"
                          onClick={() => navigate("catalogue", { category: c.slug })}
                        >
                          <Icon className="text-primary" />
                          <span className="truncate">{c.name}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Besoin d&apos;aide ?</CardTitle>
                <CardDescription>Notre équipe vous conseille pour trouver le cadeau idéal.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-3"><Truck className="size-5 shrink-0 text-primary" /> Livraison en 24h à Cotonou, 48h dans le reste du Bénin.</li>
                  <li className="flex gap-3"><PenLine className="size-5 shrink-0 text-primary" /> Cadeaux personnalisables avec votre message.</li>
                  <li className="flex gap-3"><ShieldCheck className="size-5 shrink-0 text-primary" /> Paiement sécurisé MTN MoMo, Moov Money ou carte.</li>
                </ul>
                <Button variant="outline" className="w-full" asChild>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer"><MessageCircle /> Nous écrire sur WhatsApp</a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="pb-36 lg:pb-0">
      <PageHeader
        art="shopping-bag"
        crumbs={[{ label: "Panier" }]}
        title="Mon panier"
        description={`${itemCount} article${itemCount > 1 ? "s" : ""} prêt${itemCount > 1 ? "s" : ""} à offrir`}
      />

      <Container className="py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Articles */}
          <div className="flex flex-col gap-4">
            <Card className="gap-0 py-0">
              {cart.items.map(({ product, quantity, personalMessage }, index) => (
                <div key={product.id}>
                  {index > 0 && <Separator />}
                  <div className="flex gap-4 p-4">
                    <button
                      onClick={() => navigate("product", { slug: product.slug })}
                      className="size-20 shrink-0 cursor-pointer overflow-hidden rounded-md border bg-muted"
                      aria-label={`Voir ${product.name}`}
                    >
                      <img src={product.images[0] || "/1-19.png"} alt={product.name} className="size-full object-cover" />
                    </button>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {(product.categoryName || product.category) && (
                            <p className="truncate text-xs text-muted-foreground">{product.categoryName || product.category}</p>
                          )}
                          <button
                            onClick={() => navigate("product", { slug: product.slug })}
                            className="line-clamp-2 cursor-pointer text-left text-sm font-semibold leading-5 text-foreground hover:text-primary sm:text-base"
                          >
                            {product.name}
                          </button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFromCart(product.id)}
                          aria-label="Supprimer"
                        >
                          <Trash2 />
                        </Button>
                      </div>

                      {personalMessage && (
                        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <PenLine className="mt-0.5 size-3.5 shrink-0" />
                          <span className="line-clamp-2">{personalMessage}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            onClick={() => updateQty(product.id, quantity - 1)}
                            aria-label="Diminuer la quantité"
                          >
                            <Minus />
                          </Button>
                          <span className="w-9 text-center text-sm font-semibold">{quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            onClick={() => updateQty(product.id, quantity + 1)}
                            aria-label="Augmenter la quantité"
                          >
                            <Plus />
                          </Button>
                        </div>
                        <div className="text-right">
                          {quantity > 1 && (
                            <p className="text-xs text-muted-foreground">{formatPrice(product.price)} / unité</p>
                          )}
                          <p className="font-bold text-foreground">{formatPrice(product.price * quantity)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </Card>

            <Button variant="outline" className="w-fit" onClick={() => navigate("catalogue")}>
              <ArrowLeft /> Continuer mes achats
            </Button>
          </div>

          {/* Récapitulatif */}
          <Card className="lg:sticky lg:top-[124px] lg:self-start">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    Sous-total ({itemCount} article{itemCount > 1 ? "s" : ""})
                  </dt>
                  <dd className="font-medium">{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between gap-4 font-medium text-primary">
                    <dt>Réduction ({cart.promoCode})</dt>
                    <dd>-{formatPrice(discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Livraison</dt>
                  <dd className="text-right text-muted-foreground">Calculée à l&apos;étape suivante</dd>
                </div>
              </dl>

              <Separator />

              {!cart.promoCode ? (
                <div className="space-y-2">
                  <Label htmlFor="promo" className="flex items-center gap-1.5">
                    <Tag className="size-3.5" /> Code promo
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="promo"
                      value={promoInput}
                      onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handlePromo(); } }}
                      placeholder="BIENVENUE10"
                      className="uppercase placeholder:normal-case"
                      aria-invalid={!!promoError}
                    />
                    <Button variant="outline" onClick={handlePromo} disabled={loadingPromo}>
                      {loadingPromo && <Loader2 className="animate-spin" />}
                      Appliquer
                    </Button>
                  </div>
                  {promoError && <p className="text-xs font-medium text-destructive">{promoError}</p>}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/50 py-1.5 pl-3 pr-1.5 text-sm">
                  <span className="flex items-center gap-2">
                    <Tag className="size-4 text-primary" />
                    <Badge variant="secondary">{cart.promoCode}</Badge> appliqué
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => applyPromo("", 0)}>
                    <X /> Retirer
                  </Button>
                </div>
              )}

              <Separator />

              <div className="flex items-end justify-between gap-4">
                <span className="text-sm text-muted-foreground">Total estimé</span>
                <span className="whitespace-nowrap text-2xl font-bold text-foreground">{formatPrice(total)}</span>
              </div>

              <Button size="xl" className="w-full" onClick={() => navigate("checkout")}>
                Passer la commande <ArrowRight />
              </Button>

              <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                <ShieldCheck className="size-4 shrink-0 text-primary" />
                Paiement sécurisé · MTN MoMo · Moov Money · Carte bancaire
              </p>
            </CardContent>
          </Card>
        </div>
      </Container>

      {/* Barre d'action mobile, au-dessus de la navigation basse */}
      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+64px)] z-40 border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Total estimé</p>
            <p className="truncate font-bold">{formatPrice(total)}</p>
          </div>
          <Button size="lg" onClick={() => navigate("checkout")}>
            Passer la commande <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
