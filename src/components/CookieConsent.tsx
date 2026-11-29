"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Cookie, Lock, Megaphone, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Switch } from "@/app/components/ui/switch";

export const CONSENT_KEY = "bc_cookie_consent";
export const CONSENT_EVENT = "bc-cookie-consent";
const OPEN_EVENT = "bc-cookie-open";

// Choix enregistré : les cookies nécessaires sont toujours actifs, les deux autres catégories
// (mesure d'audience, marketing) seulement si le visiteur les accepte.
export type Consent = { analytics: boolean; marketing: boolean };

export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    // Anciennes valeurs (« all » / « essential ») encore présentes chez certains visiteurs
    if (raw === "all") return { analytics: true, marketing: true };
    if (raw === "essential") return { analytics: false, marketing: false };
    const v = JSON.parse(raw);
    return typeof v?.analytics === "boolean" && typeof v?.marketing === "boolean" ? { analytics: v.analytics, marketing: v.marketing } : null;
  } catch {
    return null;
  }
}

// Rouvre la fenêtre (lien « Gérer les cookies » du pied de page et de la politique).
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const CATEGORIES = [
  { key: "necessary", icon: Lock, title: "Nécessaires", text: "Connexion, panier, sécurité. Indispensables, toujours actifs." },
  { key: "analytics", icon: BarChart3, title: "Mesure d'audience", text: "Statistiques anonymes de visite pour améliorer le site (Google Analytics)." },
  { key: "marketing", icon: Megaphone, title: "Marketing", text: "Mesure de nos publicités sur les réseaux sociaux (Meta)." },
] as const;

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [prefs, setPrefs] = useState<Consent>({ analytics: false, marketing: false });

  useEffect(() => {
    // Première visite (aucun choix enregistré dans ce navigateur) : la fenêtre s'affiche tout de suite.
    if (!getConsent()) setOpen(true);
  }, []);

  useEffect(() => {
    const show = () => {
      setPrefs(getConsent() ?? { analytics: false, marketing: false });
      setDetails(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  const save = (value: Consent) => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setOpen(false);
    setDetails(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+76px)] z-[70] max-h-[calc(100dvh-110px)] animate-pop overflow-y-auto rounded-2xl border bg-card p-5 shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[420px] lg:bottom-6 lg:right-6"
    >
      <button
        onClick={() => save({ analytics: false, marketing: false })}
        className="absolute right-3 top-3 grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-muted"
        aria-label="Fermer et garder uniquement les cookies nécessaires"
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
            Les cookies nécessaires font fonctionner le site. Les autres ne sont utilisés qu&apos;avec votre accord.{" "}
            <Link href="/politique-de-confidentialite" className="font-medium text-primary underline underline-offset-4">
              En savoir plus
            </Link>
          </p>
        </div>
      </div>

      {details && (
        <ul className="mt-4 space-y-2">
          {CATEGORIES.map(({ key, icon: Icon, title, text }) => {
            const locked = key === "necessary";
            const checked = locked ? true : prefs[key];
            return (
              <li key={key} className="flex items-start gap-3 rounded-xl border p-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <label htmlFor={`cookie-${key}`} className="min-w-0 flex-1 cursor-pointer">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-muted-foreground">{text}</span>
                </label>
                <Switch
                  id={`cookie-${key}`}
                  checked={checked}
                  disabled={locked}
                  onCheckedChange={(v) => !locked && setPrefs((p) => ({ ...p, [key]: v }))}
                  aria-label={title}
                />
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {details ? (
          <>
            <Button variant="outline" className="flex-1" onClick={() => save(prefs)}>
              Enregistrer mes choix
            </Button>
            <Button variant="sun" className="flex-1" onClick={() => save({ analytics: true, marketing: true })}>
              Tout accepter
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="flex-1" onClick={() => save({ analytics: false, marketing: false })}>
              Nécessaires uniquement
            </Button>
            <Button variant="sun" className="flex-1" onClick={() => save({ analytics: true, marketing: true })}>
              Tout accepter
            </Button>
          </>
        )}
      </div>
      {!details && (
        <button onClick={() => setDetails(true)} className="mt-3 w-full text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
          Personnaliser mes choix
        </button>
      )}
    </div>
  );
}
