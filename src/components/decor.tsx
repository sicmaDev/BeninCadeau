import { cn } from "@/app/components/ui/utils";

// Illustrations et décors SVG dessinés pour Bénin Cadeau (couleurs du logo).

// Pile de paquets cadeaux avec nœuds et confettis.
export function GiftsIllustration({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  // Sur fond bleu, le grand paquet passe en blanc pour rester lisible.
  const body = onDark ? "fill-white" : "fill-primary";
  const lid = onDark ? "fill-sand" : "fill-royal";
  return (
    <svg viewBox="0 0 400 340" aria-hidden="true" className={className}>
      <ellipse cx="200" cy="322" rx="175" ry="14" className="fill-black/15" />

      {/* Grand paquet bleu */}
      <rect x="62" y="168" width="170" height="150" rx="8" className={body} />
      <rect x="62" y="168" width="170" height="150" rx="8" className="fill-white/5" />
      <rect x="50" y="140" width="194" height="40" rx="8" className={lid} />
      <rect x="135" y="140" width="24" height="178" className="fill-sun" />
      <rect x="62" y="232" width="170" height="20" className="fill-sun/90" />
      <path d="M147 140 C112 98 86 128 147 140 Z" className="fill-sun-deep" />
      <path d="M147 140 C182 98 208 128 147 140 Z" className="fill-sun-deep" />
      <path d="M147 140 C120 112 104 128 147 140 Z" className="fill-sun" />
      <path d="M147 140 C174 112 190 128 147 140 Z" className="fill-sun" />
      <circle cx="147" cy="139" r="9" className="fill-sun-deep" />

      {/* Paquet jaune */}
      <rect x="228" y="222" width="122" height="96" rx="8" className="fill-sun" />
      <rect x="220" y="202" width="138" height="30" rx="7" className="fill-sun-deep" />
      <rect x="280" y="202" width="18" height="116" className="fill-ribbon" />
      <path d="M289 202 C262 172 244 194 289 202 Z" className="fill-ribbon" />
      <path d="M289 202 C316 172 334 194 289 202 Z" className="fill-ribbon" />
      <circle cx="289" cy="201" r="7" className="fill-ribbon" />

      {/* Petit paquet clair */}
      <rect x="18" y="262" width="92" height="56" rx="7" className="fill-sand" />
      <rect x="12" y="250" width="104" height="20" rx="6" className="fill-white" />
      <rect x="56" y="250" width="14" height="68" className="fill-royal" />
      <path d="M63 250 C44 228 32 244 63 250 Z" className="fill-royal" />
      <path d="M63 250 C82 228 94 244 63 250 Z" className="fill-royal" />

      {/* Confettis */}
      <rect x="38" y="96" width="10" height="16" rx="2" transform="rotate(-25 43 104)" className="fill-sun" />
      <rect x="250" y="120" width="10" height="16" rx="2" transform="rotate(30 255 128)" className="fill-ribbon" />
      <rect x="352" y="160" width="9" height="14" rx="2" transform="rotate(-15 356 167)" className="fill-white" />
      <circle cx="225" cy="78" r="6" className="fill-white" />
      <circle cx="96" cy="60" r="5" className="fill-ribbon" />
      <circle cx="330" cy="104" r="7" className="fill-sun" />
      <path d="M190 40 l5 10 11 1-8 7 2 11-10-5-10 5 2-11-8-7 11-1z" className="fill-sun" />
      <path d="M370 240 l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" className="fill-white" />
    </svg>
  );
}

// Lignes courbes qui traversent un fond coloré.
export function FlowLines({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true" className={cn("pointer-events-none absolute inset-0 size-full", className)}>
      <path d="M-50 420 C 250 260, 520 560, 820 380 S 1300 160, 1500 300" fill="none" strokeWidth="2" className="stroke-white/10" />
      <path d="M-50 470 C 280 320, 540 610, 860 430 S 1320 220, 1500 360" fill="none" strokeWidth="2" className="stroke-white/[0.07]" />
      <path d="M-50 120 C 200 40, 420 260, 700 150 S 1180 -20, 1500 90" fill="none" strokeWidth="2" className="stroke-white/[0.07]" />
      <path d="M-50 170 C 230 90, 450 310, 740 200 S 1210 30, 1500 140" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-sun/30" />
    </svg>
  );
}

// Fond pointillé discret.
export function Dots({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]",
        className
      )}
    />
  );
}

export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M12 1.5l2.6 5.1 5.7-.6-3.1 4.8 3.1 4.8-5.7-.6L12 20.1l-2.6-5.1-5.7.6 3.1-4.8-3.1-4.8 5.7.6z" className="fill-current" />
    </svg>
  );
}

// Courbes très légères posées derrière toutes les pages client.
export function PageBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -right-40 top-1/4 size-[520px] rounded-full bg-sun/10 blur-3xl" />
      <div className="absolute -left-40 bottom-0 size-[520px] rounded-full bg-primary/[0.06] blur-3xl" />
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M-40 760 C 300 600, 560 880, 900 700 S 1320 520, 1480 600" fill="none" strokeWidth="2" className="stroke-primary/[0.06]" />
        <path d="M-40 810 C 320 650, 600 930, 940 750 S 1340 580, 1480 660" fill="none" strokeWidth="2" className="stroke-sun/20" />
        <path d="M-40 220 C 260 120, 520 360, 820 240 S 1260 80, 1480 160" fill="none" strokeWidth="1.5" strokeDasharray="6 12" className="stroke-primary/[0.08]" />
      </svg>
    </div>
  );
}

// Fond bleu à bord courbé : seul le bleu est dessiné, la zone sous (ou sur) la courbe
// reste transparente et laisse voir le fond de la page, sans bande blanche.
export function BlueBackdrop({ edge = "bottom", glow = true }: { edge?: "bottom" | "top"; glow?: boolean }) {
  const bottom = edge === "bottom";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div
        className={cn(
          "absolute inset-x-0 overflow-hidden bg-primary",
          bottom ? "bottom-[39px] top-0 md:bottom-[63px]" : "bottom-0 top-[39px] md:top-[63px]"
        )}
      >
        <FlowLines />
        <Dots />
        {glow && (
          <>
            <div className="absolute -right-32 -top-32 size-[520px] rounded-full bg-sun/25 blur-3xl" />
            <div className="absolute -bottom-40 -left-32 size-[460px] rounded-full bg-royal/70 blur-3xl" />
          </>
        )}
      </div>
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className={cn("absolute inset-x-0 h-10 w-full md:h-16", bottom ? "bottom-0" : "top-0 rotate-180")}
      >
        <path d="M0 0 H1440 V44 C 1200 96, 980 72, 720 36 C 460 0, 240 100, 0 56 Z" className="fill-primary" />
      </svg>
    </div>
  );
}

