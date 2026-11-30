// Chargement d'une page : les mêmes trois points que lors de la navigation.
export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4" role="status" aria-live="polite">
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <i className="size-2.5 animate-dot rounded-full bg-primary" />
        <i className="size-2.5 animate-dot rounded-full bg-sun [animation-delay:150ms]" />
        <i className="size-2.5 animate-dot rounded-full bg-primary [animation-delay:300ms]" />
      </span>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
