"use client";

import { useEffect, useState } from "react";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Tag,
  PenLine,
  Loader2,
  ShieldCheck,
  X,
  Truck,
  MessageCircle,
  Gift,
  Sparkles,
  ShoppingBag,
  BadgePercent,
} from "lucide-react";
import { formatPrice } from "@/components/ProductCard";
import PaymentLogos from "@/components/PaymentLogos";
import { Container, PageHeader } from "@/components/site";
import { getCategoryIcon, whatsappLink } from "@/components/brand";
import { Reveal, Tilt } from "@/components/motion";
import { FlowLines, Star } from "@/components/decor";
import { unitPrice, useRouter, useCart } from "@/lib/context";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { Badge } from "@/app/components/ui/badge";
import { cn } from "@/app/components/ui/utils";

const REASSURANCE = [
  { icon: Truck, title: "Livraison rapide", text: "24h à Cotonou, 48h au Bénin", tone: "bg-primary text-primary-foreground" },
  { icon: ShieldCheck, title: "Paiement sécurisé", text: "MTN MoMo, Moov, carte via FedaPay", tone: "bg-sun text-ink" },
  { icon: Gift, title: "Emballage cadeau", text: "Prêt à offrir, avec soin", tone: "bg-secondary text-primary" },
];

function ReassuranceStrip({ className }: { className?: string }) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-3", className)}>
      {REASSURANCE.map(({ icon: Icon, title, text, tone }, i) => (
        <Reveal key={title} index={i}>
          <Tilt>
            <div className="group flex h-full items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-lg">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl shadow-md", tone)}>
                <Icon className="size-5 transition-transform duration-500 group-hover:rotate-[-12deg] group-hover:scale-110" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">{text}</p>
              </div>
            </div>
          </Tilt>
        </Reveal>
      ))}
    </div>
  );
}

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

        <section className="relative overflow-hidden py-10 md:py-14">
          <svg viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
            <path d="M-20 420 C 260 300, 520 520, 820 380 S 1300 200, 1460 300" fill="none" strokeWidth="2" className="stroke-sun/40" />
            <path d="M-20 120 C 240 40, 520 220, 780 120 S 1220 0, 1460 80" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/15" />
          </svg>
          <Container className="relative grid items-center gap-10 lg:grid-cols-2">
            {/* Composition visuelle */}
            <div className="relative mx-auto h-[300px] w-full max-w-[480px] sm:h-[400px]">
              <div className="absolute inset-x-[8%] inset-y-[6%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
              <div className="absolute right-[10%] top-[4%] size-20 rounded-full bg-sun/70 sm:size-24" />
              <div className="absolute bottom-[8%] left-[6%] size-14 rounded-full bg-primary/15" />
              <img
                src="/illustrations/window-shopping.svg"
                alt="Une personne qui fait du lèche-vitrine"
                className="absolute inset-0 m-auto w-[88%] animate-pop"
              />
              <Star className="absolute left-[4%] top-[12%] size-6 text-sun" />
              <Star className="absolute bottom-[20%] right-[2%] size-4 text-primary/40" />

              <div className="absolute left-0 top-[16%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3 py-2 shadow-xl sm:px-3.5 sm:py-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-sun text-ink sm:size-9">
                  <Gift className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">Emballage cadeau</span>
                  <span className="block text-xs text-muted-foreground">prêt à offrir</span>
                </span>
              </div>
              <div className="absolute bottom-[6%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3 py-2 shadow-xl sm:px-3.5 sm:py-2.5">
                <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground sm:size-9">
                  <PenLine className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">Votre message</span>
                  <span className="block text-xs text-muted-foreground">joint au cadeau</span>
                </span>
              </div>
            </div>

            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                <ShoppingBag className="size-3.5" /> Panier vide
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Votre panier attend{" "}
                <span className="relative whitespace-nowrap text-primary">
                  un cadeau
                  <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                    <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun" />
                  </svg>
                </span>
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-base text-muted-foreground lg:mx-0">
                Ajoutez des produits à votre panier pour commencer votre commande. Coffrets, fleurs, objets personnalisés :
                l&apos;inspiration est à un clic.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Button size="xl" variant="sun" className="font-bold shadow-lg shadow-sun/30" onClick={() => navigate("catalogue")}>
                  Voir le catalogue <ArrowRight />
                </Button>
                <Button size="xl" variant="outline" asChild>
                  <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> Conseil sur WhatsApp
                  </a>
                </Button>
              </div>

              {categories.length > 0 && (
                <div className="mt-8">
                  <p className="flex items-center justify-center gap-2 text-sm font-semibold lg:justify-start">
                    <Sparkles className="size-4 text-sun-deep" /> Trouver l&apos;inspiration
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {categories.slice(0, 6).map((c, i) => {
                      const Icon = getCategoryIcon(c.slug, c.name);
                      return (
                        <button
                          key={c.slug}
                          onClick={() => navigate("catalogue", { category: c.slug })}
                          className="group flex cursor-pointer items-center gap-2.5 rounded-xl border bg-card p-2.5 text-left text-sm font-medium shadow-sm transition-all hover:-translate-y-0.5 hover:border-sun hover:shadow-md"
                        >
                          <span
                            className={cn(
                              "grid size-8 shrink-0 place-items-center rounded-lg transition-colors group-hover:bg-sun group-hover:text-ink",
                              i % 2 === 0 ? "bg-secondary text-primary" : "bg-primary text-primary-foreground"
                            )}
                          >
                            <Icon className="size-4" />
                          </span>
                          <span className="truncate">{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </Container>
        </section>

        <Container className="pb-12 md:pb-16">
          <ReassuranceStrip />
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

      <Container className="py-6 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
          {/* Articles */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight md:text-2xl">Vos cadeaux</h2>
                <p className="text-sm text-muted-foreground">
                  {itemCount} article{itemCount > 1 ? "s" : ""} · emballage soigné inclus
                </p>
              </div>
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => navigate("catalogue")}>
                <ArrowLeft /> Continuer mes achats
              </Button>
            </div>

            {cart.items.map((item, index) => {
              const { key, product, quantity, personalMessage, color, packaging, photo } = item;
              return (
              <Reveal key={key} index={index}>
                <article className="group relative flex gap-4 overflow-hidden rounded-2xl border bg-card p-3 shadow-sm transition-shadow hover:shadow-lg sm:gap-5 sm:p-4">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-sun opacity-0 transition-opacity group-hover:opacity-100" />
                  <button
                    onClick={() => navigate("product", { slug: product.slug })}
                    className="relative size-24 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-muted sm:size-32"
                    aria-label={`Voir ${product.name}`}
                  >
                    <img
                      src={product.images[0] || "/1-19.png"}
                      alt={product.name}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-sun text-xs font-bold text-ink shadow">
                      {quantity}
                    </span>
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        {(product.categoryName || product.category) && (
                          <p className="truncate text-xs font-medium uppercase tracking-wide text-primary/70">
                            {product.categoryName || product.category}
                          </p>
                        )}
                        <button
                          onClick={() => navigate("product", { slug: product.slug })}
                          className="line-clamp-2 cursor-pointer text-left text-sm font-bold leading-5 text-foreground hover:text-primary sm:text-base"
                        >
                          {product.name}
                        </button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => removeFromCart(key)}
                        aria-label="Supprimer"
                      >
                        <Trash2 />
                      </Button>
                    </div>

                    {(color || packaging || photo) && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        {color && <span className="rounded-full border bg-muted/50 px-2 py-0.5 font-medium">Couleur : {color}</span>}
                        {packaging && (
                          <span className="rounded-full border bg-muted/50 px-2 py-0.5 font-medium">
                            {packaging.name}{packaging.price > 0 ? ` +${formatPrice(packaging.price)}` : ""}
                          </span>
                        )}
                        {photo && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/50 py-0.5 pl-0.5 pr-2 font-medium">
                            <img src={photo} alt="" className="size-5 rounded-full object-cover" /> Votre photo
                          </span>
                        )}
                      </div>
                    )}

                    {personalMessage && (
                      <p className="flex w-fit max-w-full items-start gap-1.5 rounded-lg bg-sun-soft px-2.5 py-1.5 text-xs text-ink">
                        <PenLine className="mt-0.5 size-3.5 shrink-0 text-sun-deep" />
                        <span className="line-clamp-2 italic">« {personalMessage} »</span>
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                      <div className="flex items-center rounded-full border bg-muted/50 p-1">
                        <button
                          type="button"
                          className="grid size-8 cursor-pointer place-items-center rounded-full bg-card text-foreground shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
                          onClick={() => updateQty(key, quantity - 1)}
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-bold">{quantity}</span>
                        <button
                          type="button"
                          className="grid size-8 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                          onClick={() => updateQty(key, quantity + 1)}
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        {quantity > 1 && <p className="text-xs text-muted-foreground">{formatPrice(unitPrice(item))} / unité</p>}
                        <p className="text-lg font-extrabold text-primary">{formatPrice(unitPrice(item) * quantity)}</p>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
              );
            })}

            <Button variant="outline" className="w-fit sm:hidden" onClick={() => navigate("catalogue")}>
              <ArrowLeft /> Continuer mes achats
            </Button>

            <ReassuranceStrip className="mt-2" />
          </div>

          {/* Récapitulatif */}
          <aside className="lg:sticky lg:top-[124px] lg:self-start">
            <div className="overflow-hidden rounded-3xl border bg-card shadow-xl shadow-primary/5">
              <div className="relative isolate overflow-hidden bg-primary p-5 text-primary-foreground">
                <FlowLines className="-z-10" />
                <div className="absolute -right-16 -top-16 -z-10 size-48 rounded-full bg-[radial-gradient(closest-side,rgb(247_190_20/0.3)_35%,transparent)]" />
                <p className="text-sm text-primary-foreground/75">Récapitulatif</p>
                <p className="mt-1 text-2xl font-extrabold">
                  {itemCount} article{itemCount > 1 ? "s" : ""}
                </p>
                <img src="/illustrations/gift.svg" alt="" aria-hidden="true" className="absolute -bottom-6 right-2 w-28 animate-float opacity-90" />
              </div>

              <div className="space-y-4 p-5">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">
                      Sous-total ({itemCount} article{itemCount > 1 ? "s" : ""})
                    </dt>
                    <dd className="font-semibold">{formatPrice(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between gap-4 font-semibold text-primary">
                      <dt className="flex items-center gap-1.5">
                        <BadgePercent className="size-4" /> Réduction ({cart.promoCode})
                      </dt>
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
                    <Label htmlFor="promo" className="flex items-center gap-1.5 font-semibold">
                      <Tag className="size-3.5 text-primary" /> Code promo
                    </Label>
                    <div className="flex gap-2 rounded-xl border border-dashed border-primary/30 bg-secondary/40 p-1.5">
                      <Input
                        id="promo"
                        value={promoInput}
                        onChange={(e) => { setPromoInput(e.target.value); setPromoError(""); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handlePromo(); } }}
                        placeholder="BIENVENUE10"
                        className="h-10 border-0 bg-transparent uppercase shadow-none placeholder:normal-case focus-visible:ring-0"
                        aria-invalid={!!promoError}
                      />
                      <Button onClick={handlePromo} disabled={loadingPromo} className="h-10 rounded-lg">
                        {loadingPromo && <Loader2 className="animate-spin" />}
                        Appliquer
                      </Button>
                    </div>
                    {promoError && <p className="text-xs font-medium text-destructive">{promoError}</p>}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/20 bg-secondary/60 py-1.5 pl-3 pr-1.5 text-sm">
                    <span className="flex items-center gap-2">
                      <Tag className="size-4 text-primary" />
                      <Badge>{cart.promoCode}</Badge> appliqué
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => applyPromo("", 0)}>
                      <X /> Retirer
                    </Button>
                  </div>
                )}

                <div className="flex items-end justify-between gap-4 rounded-2xl bg-sun-soft p-4">
                  <span className="text-sm font-medium text-ink/75">Total estimé</span>
                  <span className="whitespace-nowrap text-2xl font-extrabold text-ink">{formatPrice(total)}</span>
                </div>

                <Button size="xl" variant="sun" className="group w-full rounded-xl font-bold shadow-lg shadow-sun/30" onClick={() => navigate("checkout")}>
                  Passer la commande <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Button>

                <div className="space-y-2.5 text-center">
                  <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="size-4 shrink-0 text-primary" />
                    Paiement sécurisé via
                    <img src="/payments/fedapay.svg" alt="FedaPay" className="h-3.5 w-auto" />
                  </p>
                  <PaymentLogos className="justify-center" />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </Container>

      {/* Barre d'action mobile, au-dessus de la navigation basse */}
      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+64px)] z-40 border-t bg-background/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(10,15,53,0.25)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Total estimé</p>
            <p className="truncate text-lg font-extrabold text-primary">{formatPrice(total)}</p>
          </div>
          <Button size="lg" variant="sun" className="rounded-xl font-bold" onClick={() => navigate("checkout")}>
            Passer la commande <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
