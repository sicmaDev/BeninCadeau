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
              <p className="text-sm text-muted-foreground">Sur votre écran d'accueil, comme une appli.</p>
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
            Choisissez <b>Sur l'écran d'accueil</b>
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
          <Download /> Installer l'appli
        </Button>
      )}
      {variant === "card" && (
        <button
          onClick={onClick}
          className="flex w-full items-center gap-3 rounded-lg border border-white/15 bg-white/5 p-3 text-left transition-colors hover:bg-white/10"
        >
          <img src="/icon-192.png" alt="" className="size-10 shrink-0" />
          <span className="flex-1">
            <span className="block text-sm font-semibold text-white">Installer l'application</span>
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

// Invitation flottante à installer l'appli : une fenêtre à la première visite,
// puis un bouton rond discret une fois la fenêtre fermée.
export function FloatingInstall() {
  const { canInstall, isIos, install } = usePwaInstall();
  const pathname = usePathname() || "";
  const [mode, setMode] = useState<"hidden" | "card" | "button">("hidden");
  const [showIos, setShowIos] = useState(false);

  // La fenêtre d'installation attend que le choix des cookies soit fait, pour ne pas empiler deux fenêtres.
  const [consentDone, setConsentDone] = useState(false);
  useEffect(() => {
    const check = () => setConsentDone(getConsent() !== null);
    check();
    window.addEventListener(CONSENT_EVENT, check);
    return () => window.removeEventListener(CONSENT_EVENT, check);
  }, []);

  useEffect(() => {
    if (!canInstall || !consentDone) {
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
    const t = setTimeout(() => setMode("card"), 1500);
    return () => clearTimeout(t);
  }, [canInstall, consentDone]);

  if (mode === "hidden" || pathname === "/connexion") return null;

  // Sur mobile, ces pages ont déjà une barre d'action en bas.
  const hideOnMobile = ["/produit/", "/panier", "/commander"].some((p) => pathname.startsWith(p));

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
    setMode("button");
  };

  const run = async () => {
    if (isIos) {
      setShowIos(true);
      return;
    }
    await install();
  };

  return (
    <>
      {mode === "card" ? (
        <div
          role="dialog"
          aria-label="Installer l'application"
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+76px)] z-[60] rounded-2xl border bg-card p-4 shadow-2xl sm:inset-x-auto sm:left-4 sm:w-[380px] lg:bottom-6 lg:left-6"
        >
          <button onClick={dismiss} className="absolute right-3 top-3 grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-muted" aria-label="Fermer">
            <X className="size-4" />
          </button>
          <div className="flex items-start gap-3 pr-6">
            <img src="/icon-192.png" alt="" className="size-14 shrink-0 rounded-2xl shadow-md" />
            <div>
              <p className="font-semibold">Installez l'appli Bénin Cadeau</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Accès en un geste depuis votre écran d'accueil, sans passer par un store.
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={dismiss}>Plus tard</Button>
            <Button variant="sun" className="flex-1" onClick={run}>
              <Download /> Installer
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={run}
          className={`group fixed bottom-[calc(env(safe-area-inset-bottom)+80px)] left-4 z-40 flex h-13 items-center gap-2 rounded-full bg-sun pl-3.5 pr-3.5 text-ink shadow-xl transition-all hover:pr-5 lg:bottom-6 lg:left-6 ${hideOnMobile ? "max-lg:hidden" : ""}`}
          aria-label="Installer l'application"
        >
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-sun/40 [animation-duration:2.5s]" />
          <Download className="size-5" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-40">
            Installer l'appli
          </span>
        </button>
      )}
      {showIos && <IosSheet onClose={() => setShowIos(false)} />}
    </>
  );
}
