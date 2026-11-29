import { cn } from "@/app/components/ui/utils";

// Illustrations et décors SVG dessinés pour Bénin Cadeau (couleurs du logo).


// Motif de fond pour les surfaces bleues : petits cadeaux, nœuds, ballons, cœurs, étoiles et confettis.
export function GiftPattern({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 bg-[url(data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22160%22%20height%3D%22160%22%20viewBox%3D%220%200%20160%20160%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%20%3Cg%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%221.6%22%3E%20%3Crect%20x%3D%2216%22%20y%3D%2230%22%20width%3D%2226%22%20height%3D%2220%22%20rx%3D%222%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2224%22%20width%3D%2232%22%20height%3D%227%22%20rx%3D%222%22%2F%3E%3Cpath%20d%3D%22M29%2024v26%22%2F%3E%3Cpath%20d%3D%22M29%2024c-6-8-12-4-7%200zM29%2024c6-8%2012-4%207%200z%22%2F%3E%20%3Ccircle%20cx%3D%22118%22%20cy%3D%22104%22%20r%3D%2211%22%2F%3E%3Cpath%20d%3D%22M118%20115c-2%206%203%2010%200%2017%22%2F%3E%20%3Crect%20x%3D%2292%22%20y%3D%2222%22%20width%3D%2218%22%20height%3D%2214%22%20rx%3D%222%22%2F%3E%3Crect%20x%3D%2290%22%20y%3D%2218%22%20width%3D%2222%22%20height%3D%225%22%20rx%3D%221.5%22%2F%3E%3Cpath%20d%3D%22M101%2018v18%22%2F%3E%20%3Cpath%20d%3D%22M44%20112c-4-6-12-4-12%202%200%207%2012%2013%2012%2013s12-6%2012-13c0-6-8-8-12-2z%22%2F%3E%20%3C%2Fg%3E%20%3Cg%20fill%3D%22%23F7BE14%22%20stroke%3D%22none%22%3E%20%3Cpath%20d%3D%22M70%2060l2.4%205%205.4.4-4.1%203.6%201.3%205.3L70%2071.6l-5%202.7%201.3-5.3-4.1-3.6%205.4-.4z%22%2F%3E%20%3Cpath%20d%3D%22M140%2046l1.6%203.3%203.6.3-2.7%202.4.9%203.5-3.4-1.8-3.4%201.8.9-3.5-2.7-2.4%203.6-.3z%22%2F%3E%20%3Ccircle%20cx%3D%2260%22%20cy%3D%22140%22%20r%3D%222%22%2F%3E%3Ccircle%20cx%3D%22148%22%20cy%3D%22148%22%20r%3D%221.6%22%2F%3E%3Ccircle%20cx%3D%228%22%20cy%3D%2280%22%20r%3D%221.8%22%2F%3E%20%3Crect%20x%3D%2280%22%20y%3D%22130%22%20width%3D%224%22%20height%3D%228%22%20rx%3D%221%22%20transform%3D%22rotate%2830%2082%20134%29%22%2F%3E%3Crect%20x%3D%22135%22%20y%3D%2210%22%20width%3D%224%22%20height%3D%228%22%20rx%3D%221%22%20transform%3D%22rotate%28-25%20137%2014%29%22%2F%3E%20%3C%2Fg%3E%20%3C%2Fsvg%3E)] bg-[length:160px_160px] opacity-[0.14]",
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

// Halos très légers posés derrière toutes les pages client.
export function PageBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -right-40 top-1/4 size-[520px] rounded-full bg-sun/10 blur-3xl" />
      <div className="absolute -left-40 bottom-0 size-[520px] rounded-full bg-primary/[0.06] blur-3xl" />
    </div>
  );
}

// Fond bleu à bord courbé : tout le décor (courbes, halos, pointillés) est dessiné sur
// toute la hauteur, puis un masque en forme de vague découpe le bord. Le fond continue
// donc jusqu'au bout de la courbe, et sous la courbe on voit la page.
export function BlueBackdrop({ edge = "bottom", glow = true }: { edge?: "bottom" | "top"; glow?: boolean }) {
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
      <GiftPattern />
      {glow && (
        <>
          <div className="absolute -right-32 -top-32 size-[520px] rounded-full bg-sun/25 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 size-[460px] rounded-full bg-royal/70 blur-3xl" />
        </>
      )}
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
