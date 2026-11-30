"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageSquareQuote, ImagePlus, X } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { Label } from "@/app/components/ui/label";
import { Progress } from "@/app/components/ui/progress";
import { Stars, StarInput } from "./Stars";
import { useRouter } from "@/lib/context";

export interface PublicReview {
  id: number;
  rating: number;
  comment: string;
  photo: string | null;
  date: string;
  author: string;
}

type Eligibility = {
  loggedIn: boolean;
  canReview: boolean;
  myReview: { rating: number; comment: string; photo: string | null; status: string } | null;
};

const dateFr = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function ReviewForm({ productId, initial, onDone }: { productId: string; initial: Eligibility["myReview"]; onDone: () => void }) {
  const [rating, setRating] = useState(initial?.rating || 0);
  const [comment, setComment] = useState(initial?.comment || "");
  const [photo, setPhoto] = useState(initial?.photo || "");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPhoto(data.url);
    } catch (e) {
      toast.error((e as Error).message || "L'envoi de la photo a échoué.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return toast.error("Choisissez une note.");
    if (comment.trim().length < 10) return toast.error("Dites-nous en un peu plus (10 caractères minimum).");
    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: Number(productId), rating, comment, photo: photo || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Merci ! Votre avis sera publié après validation.");
      onDone();
    } catch (err) {
      toast.error((err as Error).message || "L'avis n'a pas pu être envoyé.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-5">
      <p className="font-semibold">{initial ? "Modifier mon avis" : "Donner mon avis"}</p>
      <StarInput value={rating} onChange={setRating} />
      <div className="space-y-2">
        <Label htmlFor="review-comment">Votre avis</Label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="Qualité, emballage, réaction de la personne qui l'a reçu…"
          className="resize-none"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {photo ? (
          <span className="flex items-center gap-2 rounded-full border py-1 pl-1 pr-2 text-sm">
            <img src={photo} alt="" className="size-8 rounded-full object-cover" /> Photo jointe
            <button type="button" onClick={() => setPhoto("")} aria-label="Retirer la photo">
              <X className="size-4" />
            </button>
          </span>
        ) : (
          <label className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/40">
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Ajouter une photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(f);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <Button type="submit" variant="sun" className="ml-auto rounded-full" disabled={sending || uploading}>
          {sending && <Loader2 className="animate-spin" />} Publier mon avis
        </Button>
      </div>
    </form>
  );
}

// Avis clients : résumé des notes, liste des avis validés et formulaire pour les clients livrés.
export default function ProductReviews({ productId, reviews }: { productId: string; reviews: PublicReview[] }) {
  const { navigate } = useRouter();
  const [eligibility, setEligibility] = useState<Eligibility | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [zoomed, setZoomed] = useState<string | null>(null);

  const load = () =>
    fetch(`/api/reviews?productId=${productId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setEligibility)
      .catch(() => {});

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  const byStar = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));

  return (
    <section id="avis" className="mt-10 scroll-mt-24">
      <h2 className="text-xl font-bold tracking-tight md:text-2xl">Avis clients</h2>

      <div className="mt-5 grid gap-6 lg:grid-cols-[300px_1fr] lg:gap-10">
        {/* Résumé */}
        <div className="h-fit rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-4">
            <p className="text-5xl font-extrabold text-primary">{count ? average.toFixed(1) : "–"}</p>
            <div>
              <Stars value={average} />
              <p className="mt-1 text-sm text-muted-foreground">
                {count ? `${count} avis vérifié${count > 1 ? "s" : ""}` : "Pas encore d'avis"}
              </p>
            </div>
          </div>
          {count > 0 && (
            <ul className="mt-4 space-y-1.5">
              {byStar.map(({ n, c }) => (
                <li key={n} className="flex items-center gap-2 text-xs">
                  <span className="w-3 font-semibold">{n}</span>
                  <Progress value={(c / count) * 100} className="h-1.5 flex-1 [&>*]:bg-sun" />
                  <span className="w-5 text-right text-muted-foreground">{c}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t pt-4 text-sm">
            {!eligibility ? null : !eligibility.loggedIn ? (
              <p className="text-muted-foreground">
                Vous avez reçu ce cadeau ?{" "}
                <button onClick={() => navigate("account")} className="font-semibold text-primary underline-offset-4 hover:underline">
                  Connectez-vous
                </button>{" "}
                pour donner votre avis.
              </p>
            ) : eligibility.canReview ? (
              eligibility.myReview?.status === "EN_ATTENTE" && !showForm ? (
                <p className="text-muted-foreground">
                  Votre avis est en cours de validation.{" "}
                  <button onClick={() => setShowForm(true)} className="font-semibold text-primary hover:underline">Le modifier</button>
                </p>
              ) : (
                <Button variant="outline" className="w-full rounded-full" onClick={() => setShowForm((v) => !v)}>
                  <MessageSquareQuote /> {eligibility.myReview ? "Modifier mon avis" : "Donner mon avis"}
                </Button>
              )
            ) : (
              <p className="text-muted-foreground">Seuls les clients qui ont reçu ce produit peuvent le noter.</p>
            )}
          </div>
        </div>

        {/* Liste */}
        <div className="space-y-4">
          {showForm && eligibility?.canReview && (
            <ReviewForm
              productId={productId}
              initial={eligibility.myReview}
              onDone={() => {
                setShowForm(false);
                load();
              }}
            />
          )}
          {count === 0 && !showForm && (
            <div className="grid place-items-center rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              <MessageSquareQuote className="mb-2 size-8 text-sun" />
              Soyez le premier à partager votre expérience.
            </div>
          )}
          {reviews.map((r) => (
            <article key={r.id} className="rounded-2xl border bg-card p-4 md:p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-sun">
                  {r.author.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.author}</p>
                  <p className="text-xs text-muted-foreground">{dateFr(r.date)}</p>
                </div>
                <Stars value={r.rating} size="size-3.5" />
              </div>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">{r.comment}</p>
              {r.photo && (
                <button onClick={() => setZoomed(r.photo)} className="mt-3 block size-20 overflow-hidden rounded-lg border" aria-label="Agrandir la photo">
                  <img src={r.photo} alt="Photo du client" className="size-full object-cover" />
                </button>
              )}
            </article>
          ))}
        </div>
      </div>

      {zoomed && (
        <button
          onClick={() => setZoomed(null)}
          className="fixed inset-0 z-[80] grid place-items-center bg-ink/90 p-4"
          aria-label="Fermer la photo"
        >
          <img src={zoomed} alt="Photo du client" className="max-h-full max-w-full rounded-xl object-contain" />
        </button>
      )}
    </section>
  );
}
