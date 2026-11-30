// Trois points bleu-jaune-bleu qui rebondissent, toujours au centre de l'écran.
// Utilisés pendant le passage d'une page à l'autre et pendant le chargement d'une page :
// les deux s'affichent exactement au même endroit, sans saut.
export default function LoadingDots() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[99999] flex items-center justify-center" role="status" aria-live="polite">
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <i className="size-2.5 animate-dot rounded-full bg-primary" />
        <i className="size-2.5 animate-dot rounded-full bg-sun [animation-delay:150ms]" />
        <i className="size-2.5 animate-dot rounded-full bg-primary [animation-delay:300ms]" />
      </span>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
