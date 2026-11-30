"use client";

import { useRef, useState } from "react";
import { Check, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "@/lib/toast";
import { Label } from "@/app/components/ui/label";
import { cn } from "@/app/components/ui/utils";
import { formatPrice } from "@/components/ProductCard";

export interface PackagingChoice {
  id: number;
  name: string;
  description: string | null;
  price: number;
}

// Pastille de couleur : on devine la teinte à partir du nom saisi dans l'admin.
const SWATCH: Record<string, string> = {
  rouge: "bg-[#d62828]", noir: "bg-[#111827]", blanc: "bg-white", bleu: "bg-[#1d4ed8]", "bleu marine": "bg-primary", vert: "bg-[#15803d]",
  jaune: "bg-sun", rose: "bg-[#f472b6]", violet: "bg-[#7c3aed]", orange: "bg-[#f97316]", marron: "bg-[#7c4a2d]", gris: "bg-[#9ca3af]",
  beige: "bg-[#e8d8b8]", doré: "bg-[#d4a017]", or: "bg-[#d4a017]", argent: "bg-[#c0c0c0]", argenté: "bg-[#c0c0c0]", bordeaux: "bg-[#7f1d1d]",
  turquoise: "bg-[#14b8a6]",
};
const LIGHT = new Set(["bg-white", "bg-sun", "bg-[#e8d8b8]", "bg-[#c0c0c0]"]);
const swatchOf = (name: string) => SWATCH[name.toLowerCase().trim()] || SWATCH[name.toLowerCase().split(" ")[0]] || "bg-[conic-gradient(#d62828,#F7BE14,#15803d,#1d4ed8,#d62828)]";

export function ColorPicker({ colors, value, onChange }: { colors: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <Label>
        Couleur <span className="font-normal text-muted-foreground">{value ? `: ${value}` : "(au choix)"}</span>
      </Label>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => {
          const hex = swatchOf(c);
          const active = value === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(active ? "" : c)}
              aria-pressed={active}
              className={cn(
                "flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-sm font-medium transition-colors",
                active ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40"
              )}
            >
              <span className={cn("grid size-6 place-items-center rounded-full border shadow-inner", hex)}>
                {active && <Check className={cn("size-3.5", LIGHT.has(hex) ? "text-ink" : "text-white")} />}
              </span>
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PackagingPicker({ options, value, onChange }: { options: PackagingChoice[]; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="space-y-2">
      <Label>Emballage cadeau</Label>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(o.id)}
              aria-pressed={active}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors",
                active ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40"
              )}
            >
              <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", active && "border-primary bg-primary")}>
                {active && <span className="size-1.5 rounded-full bg-white" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{o.name}</span>
                  <span className={cn("shrink-0 text-xs font-bold", o.price ? "text-primary" : "text-emerald-600")}>
                    {o.price ? `+${formatPrice(o.price)}` : "Offert"}
                  </span>
                </span>
                {o.description && <span className="mt-0.5 block text-xs text-muted-foreground">{o.description}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Envoi de la photo du client (produits personnalisables qui l'acceptent).
export function PhotoUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const send = async (file: File) => {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) {
      toast.error("Choisissez une photo au format JPEG ou PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo trop lourde (5 Mo maximum).");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onChange(data.url);
    } catch (e) {
      toast.error((e as Error).message || "L'envoi de la photo a échoué.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>
        Votre photo <span className="font-normal text-muted-foreground">(facultatif)</span>
      </Label>
      {value ? (
        <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-2">
          <img src={value} alt="Votre photo" className="size-14 rounded-lg object-cover" />
          <p className="flex-1 text-sm">
            <span className="font-semibold">Photo ajoutée</span>
            <span className="block text-xs text-muted-foreground">Elle sera imprimée sur votre cadeau.</span>
          </p>
          <button type="button" onClick={() => onChange("")} className="grid size-8 place-items-center rounded-full hover:bg-muted" aria-label="Retirer la photo">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={uploading}
          className="flex w-full items-center gap-3 rounded-xl border border-dashed p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
        >
          <span className="grid size-10 place-items-center rounded-lg bg-sun-soft text-sun-deep">
            {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          </span>
          <span className="text-sm">
            <span className="font-semibold">{uploading ? "Envoi en cours…" : "Ajouter une photo"}</span>
            <span className="block text-xs text-muted-foreground">JPEG ou PNG, 5 Mo maximum</span>
          </span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) send(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

// Aperçu simple : le texte et la photo du client posés sur l'image du produit.
export function CustomizationPreview({ image, text, photo }: { image: string; text: string; photo: string }) {
  if (!text.trim() && !photo) return null;
  return (
    <div className="space-y-2">
      <Label>Aperçu</Label>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
        <img src={image} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-x-4 bottom-4 flex items-end gap-3">
          {photo && <img src={photo} alt="" className="size-20 shrink-0 rotate-[-4deg] rounded-md border-4 border-white object-cover shadow-xl" />}
          {text.trim() && (
            <p className="line-clamp-3 rounded-lg bg-white/90 px-3 py-2 font-serif text-base italic text-ink shadow-lg backdrop-blur">
              « {text.trim()} »
            </p>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Aperçu indicatif : notre équipe réalise la personnalisation à la main.</p>
    </div>
  );
}
