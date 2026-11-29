"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, MessageSquareQuote, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/app/components/ui/dialog";
import { ReviewForm } from "@/components/product/ProductReviews";
import { Stars } from "@/components/product/Stars";

type Review = { rating: number; comment: string; photo: string | null; status: "EN_ATTENTE" | "APPROUVE" | "REJETE" };
type Received = { id: number; name: string; slug: string; image: string | null; review: Review | null };

const STATUS = {
  EN_ATTENTE: { label: "En validation", icon: Clock, className: "bg-sun-soft text-ink" },
  APPROUVE: { label: "Publié", icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700" },
  REJETE: { label: "Non publié", icon: XCircle, className: "bg-muted text-muted-foreground" },
} as const;

// Espace client : les produits reçus, avec un bouton pour donner (ou modifier) son avis.
export default function MyReviews() {
  const [items, setItems] = useState<Received[] | null>(null);
  const [current, setCurrent] = useState<Received | null>(null);

  const load = () =>
    fetch("/api/reviews/mine")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => setItems(d.products || []))
      .catch(() => setItems([]));

  useEffect(() => {
    load();
  }, []);

  const toReview = items?.filter((p) => !p.review).length ?? 0;

  return (
    <Card id="avis" className="scroll-mt-28">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <MessageSquareQuote className="size-5 text-primary" /> Mes avis
          {toReview > 0 && <Badge className="border-0 bg-sun text-ink">{toReview} à donner</Badge>}
        </CardTitle>
        <CardDescription>Notez les cadeaux que vous avez reçus : votre avis aide les autres clients à choisir.</CardDescription>
      </CardHeader>
      <CardContent>
        {items === null ? null : items.length === 0 ? (
          <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
            Vous pourrez donner votre avis dès qu&apos;une commande vous aura été livrée.
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((p) => {
              const st = p.review ? STATUS[p.review.status] : null;
              return (
                <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Link href={`/produit/${p.slug}`} className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {p.image && <img src={p.image} alt="" className="size-full object-cover" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/produit/${p.slug}`} className="line-clamp-1 text-sm font-semibold hover:text-primary">{p.name}</Link>
                    {p.review && st ? (
                      <span className="mt-1 flex flex-wrap items-center gap-2">
                        <Stars value={p.review.rating} size="size-3" />
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${st.className}`}>
                          <st.icon className="size-3" /> {st.label}
                        </span>
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Livré, en attente de votre avis</span>
                    )}
                  </div>
                  <Button size="sm" variant={p.review ? "ghost" : "sun"} className="shrink-0 rounded-full" onClick={() => setCurrent(p)}>
                    {p.review ? "Modifier" : "Donner mon avis"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>

      <Dialog open={!!current} onOpenChange={(v) => !v && setCurrent(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Votre avis</DialogTitle>
            <DialogDescription>{current?.name}</DialogDescription>
          </DialogHeader>
          {current && (
            <ReviewForm
              productId={String(current.id)}
              initial={current.review}
              onDone={() => {
                setCurrent(null);
                load();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
