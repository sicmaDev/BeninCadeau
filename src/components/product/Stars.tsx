"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/app/components/ui/utils";

// Note affichée en étoiles (demi-étoile arrondie à l'étoile la plus proche).
export function Stars({ value, className, size = "size-4" }: { value: number; className?: string; size?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value.toFixed(1)} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(size, i <= rounded ? "fill-sun text-sun" : "fill-muted text-muted-foreground/30")} />
      ))}
    </span>
  );
}

// Saisie d'une note de 1 à 5.
export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const labels = ["", "Décevant", "Moyen", "Bien", "Très bien", "Excellent"];
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Votre note">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} étoile${i > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(i)}
            onClick={() => onChange(i)}
            className="p-0.5 transition-transform hover:scale-110"
          >
            <Star className={cn("size-7", i <= shown ? "fill-sun text-sun" : "text-muted-foreground/40")} />
          </button>
        ))}
      </div>
      {shown > 0 && <span className="text-sm font-medium text-muted-foreground">{labels[shown]}</span>}
    </div>
  );
}
