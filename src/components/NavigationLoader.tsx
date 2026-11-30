"use client";

import { useRouter } from "@/lib/context";

// Chargement entre deux pages : trois points bleu-jaune-bleu qui rebondissent,
// dans une petite pastille en bas de l'écran (au-dessus de la barre de navigation mobile).
export default function NavigationLoader() {
  const { isNavigating } = useRouter();

  if (!isNavigating) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+112px)] z-[99999] flex justify-center lg:bottom-8"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-full border bg-card px-4 py-3 shadow-lg">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <i className="size-2.5 animate-dot rounded-full bg-primary" />
          <i className="size-2.5 animate-dot rounded-full bg-sun [animation-delay:150ms]" />
          <i className="size-2.5 animate-dot rounded-full bg-primary [animation-delay:300ms]" />
        </span>
        <span className="sr-only">Chargement…</span>
      </div>
    </div>
  );
}
