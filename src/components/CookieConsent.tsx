"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";

export const CONSENT_KEY = "bc_cookie_consent";
export const CONSENT_EVENT = "bc-cookie-consent";
const OPEN_EVENT = "bc-cookie-open";

export type Consent = "all" | "essential";

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

// Rouvre le bandeau (lien « Gérer les cookies » du pied de page et de la politique).
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Première visite (aucun choix enregistré dans ce navigateur) : la fenêtre s'affiche tout de suite.
    if (!getConsent()) setOpen(true);
  }, []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  const choose = (value: Consent) => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+76px)] z-[70] animate-pop rounded-2xl border bg-card p-5 shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[420px] lg:bottom-6 lg:right-6"
    >
      <button
        onClick={() => choose("essential")}
        className="absolute right-3 top-3 grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-muted"
        aria-label="Fermer et garder uniquement les cookies essentiels"
      >
        <X className="size-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="grid size-12 shrink-0 animate-float place-items-center rounded-2xl bg-sun text-ink shadow-md">
          <Cookie className="size-6" />
        </span>
        <div>
          <p className="font-semibold">On parle cookies ?</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Nous utilisons uniquement ce qui fait fonctionner le site (connexion, panier). Aucun cookie publicitaire.{" "}
            <Link href="/politique-de-confidentialite" className="font-medium text-primary underline underline-offset-4">
              En savoir plus
            </Link>
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => choose("essential")}>
          Essentiels uniquement
        </Button>
        <Button variant="sun" className="flex-1" onClick={() => choose("all")}>
          Tout accepter
        </Button>
      </div>
    </div>
  );
}
