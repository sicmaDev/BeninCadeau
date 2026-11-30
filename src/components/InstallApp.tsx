"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { usePathname } from "next/navigation";
import { getConsent, CONSENT_EVENT } from "./CookieConsent";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// L'événement beforeinstallprompt n'arrive qu'une fois : on le garde au niveau du module
// pour que tous les boutons « Installer » de la page le partagent.
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installed = false;
let started = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function startListening() {
  if (started || typeof window === "undefined") return;
  started = true;
  installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    emit();
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
}

function subscribe(listener: () => void) {
  startListening();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => `${installed}-${deferredPrompt ? 1 : 0}`;

function isIosSafari() {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(ua) && !/crios|fxios/.test(ua);
}

export function usePwaInstall() {
  useSyncExternalStore(subscribe, snapshot, () => "server");
  const [ios, setIos] = useState(false);
  useEffect(() => setIos(isIosSafari()), []);

  const canPrompt = Boolean(deferredPrompt);
  return {
    installed,
    canInstall: !installed && (canPrompt || ios),
    isIos: ios && !canPrompt,
    async install() {
      if (!deferredPrompt) return false;
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      emit();
      return outcome === "accepted";
    },
  };
}

// Démarre l'écoute dès le chargement, même si aucun bouton n'est encore affiché.
export function PwaRegister() {
  useEffect(() => startListening(), []);
  return null;
}

function IosSheet({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-2xl bg-background p-6 pb-[calc(env(safe-area-inset-bottom)+24px)] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/icon-192.png" alt="" className="size-12" />
            <div>
              <p className="text-lg font-semibold">Installer Bénin Cadeau</p>
              <p className="text-sm text-muted-foreground">Sur votre écran d&apos;accueil, comme une appli.</p>
            </div>
          </div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-muted" aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <ol className="mt-6 space-y-3 text-sm">
          <li className="flex items-center gap-3 rounded-lg border p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-primary"><Share size={18} /></span>
            Touchez le bouton <b>Partager</b> de Safari
          </li>
          <li className="flex items-center gap-3 rounded-lg border p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-primary"><SquarePlus size={18} /></span>
            Choisissez <b>Sur l&apos;écran d&apos;accueil</b>
          </li>
        </ol>
      </div>
    </div>
  );
}

export default function InstallAppButton({ variant = "pill" }: { variant?: "pill" | "icon" | "card" }) {
  const { canInstall, isIos, install } = usePwaInstall();
  const [showIos, setShowIos] = useState(false);

  if (!canInstall) return null;

  const onClick = () => (isIos ? setShowIos(true) : install());

  return (
    <>
      {variant === "icon" && (
        <Button variant="sun" size="sm" onClick={onClick} aria-label="Installer l'application">
          <Download /> Appli
        </Button>
      )}
      {variant === "pill" && (
        <Button variant="outline" onClick={onClick}>
          <Download /> Installer l&apos;appli
        </Button>
      )}
      {variant === "card" && (
        <button
          onClick={onClick}
          className="flex w-full items-center gap-3 rounded-lg border border-white/15 bg-white/5 p-3 text-left transition-colors hover:bg-white/10"
        >
          <img src="/icon-192.png" alt="" className="size-10 shrink-0" />
          <span className="flex-1">
            <span className="block text-sm font-semibold text-white">Installer l&apos;application</span>
            <span className="block text-xs text-white/60">Sur votre téléphone, sans passer par un store</span>
          </span>
          <Download className="size-4 text-sun" />
        </button>
      )}
      {showIos && <IosSheet onClose={() => setShowIos(false)} />}
    </>
  );
}

const DISMISS_KEY = "bc_pwa_prompt_dismissed";

// Petite icône « téléphone + flèche » du bouton flottant (comme sur Big Soin).
function PhoneDownload({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
      <path d="m9 10 3 3 3-3" />
      <path d="M12 6v7" />
    </svg>
  );
}

// Invitation à installer l'appli, sur le modèle de Big Soin :
// - première visite : une fenêtre blanche en bas à droite (titre, phrase, bouton « Installer », croix) ;
// - une fois fermée : un petit bouton rond flottant, juste au-dessus du bouton WhatsApp, qui la rouvre ;
// - si le navigateur ne sait pas installer directement (iPhone, Firefox…) : une bulle explique comment faire.
export function FloatingInstall() {
  const { installed, canInstall, install } = usePwaInstall();
  const pathname = usePathname() || "";
  const [mode, setMode] = useState<"hidden" | "popup" | "button">("hidden");
  const [tip, setTip] = useState<"ios" | "other" | null>(null);
  const [ua, setUa] = useState({ ios: false, firefox: false });

  // La fenêtre attend que le choix des cookies soit fait, pour ne pas empiler deux fenêtres.
  const [consentDone, setConsentDone] = useState(false);
  useEffect(() => {
    const check = () => setConsentDone(getConsent() !== null);
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, []);

  useEffect(() => {
    const u = navigator.userAgent.toLowerCase();
    setUa({ ios: /iphone|ipad|ipod/.test(u), firefox: u.includes("firefox") || u.includes("fxios") });
  }, []);

  useEffect(() => {
    if (installed || !consentDone) {
      setMode("hidden");
      return;
    }
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch {}
    if (dismissed) {
      setMode("button");
      return;
    }
    const t = setTimeout(() => setMode("popup"), 800);
    return () => clearTimeout(t);
  }, [installed, consentDone]);

  if (mode === "hidden" || pathname === "/connexion") return null;

  // Sur mobile, ces pages n'ont pas de bouton WhatsApp : le bouton rond y est masqué aussi.
  const hideOnMobile = ["/produit/", "/panier", "/commander"].some((p) => pathname.startsWith(p));

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
    setTip(null);
    setMode("button");
  };

  const run = async () => {
    // Installation directe quand le navigateur la propose, sinon explication
    if (canInstall && !ua.ios) {
      const ok = await install();
      if (ok) setMode("hidden");
      return;
    }
    setTip(ua.ios ? "ios" : "other");
  };

  return (
    <>
      {mode === "popup" && (
        <div
          role="region"
          aria-label="Installation de l'application"
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+80px)] z-[60] animate-pop rounded-2xl border bg-card px-5 py-4 shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[430px] lg:bottom-6 lg:right-6"
        >
          <button
            onClick={dismiss}
            className="absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Fermer"
          >
            <X className="size-4" />
          </button>
          <div className="flex items-center justify-between gap-3 pr-4">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight">Installer Bénin Cadeau</p>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">Accédez rapidement depuis votre écran d&apos;accueil</p>
            </div>
            <button
              onClick={run}
              className="shrink-0 rounded-full bg-primary px-5 py-2 text-[13.5px] font-semibold text-primary-foreground shadow-md transition-transform hover:scale-[1.03] active:scale-95"
            >
              Installer
            </button>
          </div>
        </div>
      )}

      {mode === "button" && (
        <button
          onClick={() => setMode("popup")}
          aria-label="Installer l'application"
          title="Installer l'application"
          className={`fixed bottom-[calc(env(safe-area-inset-bottom)+144px)] right-[21px] z-40 grid size-[42px] animate-pop place-items-center rounded-full bg-sun text-ink shadow-[0_4px_14px_rgba(0,0,0,0.25)] transition-transform hover:scale-110 lg:bottom-[92px] lg:right-[31px] ${hideOnMobile ? "max-lg:hidden" : ""}`}
        >
          <PhoneDownload className="size-[21px]" />
        </button>
      )}

      {tip && (
        <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+176px)] z-[61] animate-pop rounded-xl bg-ink p-4 text-xs leading-relaxed text-white shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[340px] lg:bottom-32 lg:right-6">
          <div className="mb-1 flex items-start justify-between gap-2">
            <span className="font-bold">Installation de l&apos;application</span>
            <button onClick={() => setTip(null)} className="text-white/60 hover:text-white" aria-label="Fermer l'explication">
              <X className="size-4" />
            </button>
          </div>
          {tip === "ios" ? (
            <p className="text-white/75">
              Dans Safari, touchez <b className="text-white">Partager</b> <Share className="inline size-3.5" />, puis choisissez{" "}
              <b className="text-white">« Sur l&apos;écran d&apos;accueil »</b> <SquarePlus className="inline size-3.5" />.
            </p>
          ) : ua.firefox ? (
            <p className="text-white/75">
              Ouvrez le menu du navigateur, puis choisissez <b className="text-white">« Installer »</b> ou{" "}
              <b className="text-white">« Ajouter à l&apos;écran d&apos;accueil »</b>.
            </p>
          ) : (
            <p className="text-white/75">
              Ouvrez le menu du navigateur <b className="text-white">⋮</b>, puis choisissez{" "}
              <b className="text-white">« Installer l&apos;application »</b> ou <b className="text-white">« Ajouter à l&apos;écran d&apos;accueil »</b>.
            </p>
          )}
        </div>
      )}
    </>
  );
}
