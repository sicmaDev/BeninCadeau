"use client";

import { useRouter } from "@/lib/context";

export default function NavigationLoader() {
  const { isNavigating } = useRouter();

  if (!isNavigating) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[99999] flex items-center justify-center" role="status" aria-live="polite">
      <div className="relative grid size-14 place-items-center rounded-full border bg-card shadow-md">
        <div className="absolute inset-1 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
        <img src="/1-19.png" alt="" className="size-7 object-contain" />
        <span className="sr-only">Chargement...</span>
      </div>
    </div>
  );
}
