import type { ReactNode } from "react";
import { cn } from "@/app/components/ui/utils";

// Illustrations et décors SVG dessinés pour Bénin Cadeau (couleurs du logo).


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
      <div className="absolute -right-40 top-1/4 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(247_190_20/0.1)_35%,transparent)]" />
      <div className="absolute -left-40 bottom-0 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(26_43_109/0.06)_35%,transparent)]" />
      <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M-40 760 C 300 600, 560 880, 900 700 S 1320 520, 1480 600" fill="none" strokeWidth="2" className="stroke-primary/[0.06]" />
        <path d="M-40 810 C 320 650, 600 930, 940 750 S 1340 580, 1480 660" fill="none" strokeWidth="2" className="stroke-sun/20" />
        <path d="M-40 220 C 260 120, 520 360, 820 240 S 1260 80, 1480 160" fill="none" strokeWidth="1.5" strokeDasharray="6 12" className="stroke-primary/[0.08]" />
      </svg>
    </div>
  );
}

// Fond bleu à bord courbé : tout le décor (courbes, halos, pointillés) est dessiné sur
// toute la hauteur, puis un masque en forme de vague découpe le bord. Le fond continue
// donc jusqu'au bout de la courbe, et sous la courbe on voit la page.
// `children` : décor supplémentaire placé dans le fond bleu, donc coupé proprement par la vague.
export function BlueBackdrop({ edge = "bottom", glow = true, children }: { edge?: "bottom" | "top"; glow?: boolean; children?: ReactNode }) {
  const bottom = edge === "bottom";
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-primary [mask-repeat:no-repeat]",
        bottom
          ? "[mask-image:linear-gradient(#000,#000),url(data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201440%2090%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M0%200%20H1440%20V44%20C1200%2096%20980%2072%20720%2036%20C460%200%20240%20100%200%2056%20Z%22%20fill%3D%22%23000%22%2F%3E%3C%2Fsvg%3E)] [mask-position:top,bottom] [mask-size:100%_calc(100%-39px),100%_40px] md:[mask-size:100%_calc(100%-63px),100%_64px]"
          : "[mask-image:url(data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201440%2090%22%20preserveAspectRatio%3D%22none%22%3E%3Cpath%20d%3D%22M0%2090%20H1440%20V46%20C1200%20-6%20980%2018%20720%2054%20C460%2090%20240%20-10%200%2034%20Z%22%20fill%3D%22%23000%22%2F%3E%3C%2Fsvg%3E),linear-gradient(#000,#000)] [mask-position:top,bottom] [mask-size:100%_40px,100%_calc(100%-39px)] md:[mask-size:100%_64px,100%_calc(100%-63px)]"
      )}
    >
      <FlowLines />
      <Dots />
      {glow && (
        <>
          <div className="absolute -right-32 -top-32 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(247_190_20/0.25)_35%,transparent)]" />
          <div className="absolute -bottom-40 -left-32 size-[460px] rounded-full bg-[radial-gradient(closest-side,rgb(39_51_168/0.7)_35%,transparent)]" />
        </>
      )}
      {children}
    </div>
  );
}

// Courbe fléchée verticale (mobile) qui part sous un élément et arrive sur le suivant,
// décalé à gauche ou à droite. Les positions sont en % de la largeur.
const ARROW_X: Record<string, { from: number; to: number; head: string }> = {
  "center-right": { from: 30, to: 70, head: "left-[70%]" },
  "center-left": { from: 70, to: 30, head: "left-[30%]" },
  "edge-right": { from: 9, to: 91, head: "left-[91%]" },
  "edge-left": { from: 91, to: 9, head: "left-[9%]" },
};

export function FlowArrow({ variant, className }: { variant: keyof typeof ARROW_X; className?: string }) {
  const { from, to, head } = ARROW_X[variant];
  return (
    <div aria-hidden="true" className={cn("relative h-14", className)}>
      <svg viewBox="0 0 100 56" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path
          d={`M${from} 2 C ${from} 34, ${to} 20, ${to} 50`}
          fill="none"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-primary/60"
        />
      </svg>
      <svg viewBox="0 0 16 12" className={cn("absolute -bottom-1 h-3 w-4 -translate-x-1/2", head)}>
        <path d="M2 2 L8 10 L14 2" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary" />
      </svg>
    </div>
  );
}

// Flèche courbe horizontale (desktop) posée dans l'espace entre deux cartes.
export function GapArrow({ down = false, className }: { down?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 88 48" aria-hidden="true" className={cn("h-12 w-[88px] overflow-visible", className)}>
      <path
        d={down ? "M4 14 C 24 46, 62 46, 80 20" : "M4 34 C 24 2, 62 2, 80 28"}
        fill="none"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
        className="stroke-primary/60"
      />
      <path
        d={down ? "M70 20 L81 18 L82 29" : "M70 28 L81 30 L82 19"}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary"
      />
    </svg>
  );
}
