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

// Ballons de fête.
export function BalloonsIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 220" aria-hidden="true" className={className}>
      <path d="M40 92 C46 130 30 160 52 214" fill="none" strokeWidth="1.5" className="stroke-white/50" />
      <path d="M92 74 C86 120 104 150 84 214" fill="none" strokeWidth="1.5" className="stroke-white/50" />
      <path d="M68 112 C70 150 62 180 68 214" fill="none" strokeWidth="1.5" className="stroke-white/50" />
      <ellipse cx="40" cy="58" rx="30" ry="36" className="fill-sun" />
      <path d="M36 92 h8 l-4 7z" className="fill-sun" />
      <ellipse cx="96" cy="40" rx="28" ry="34" className="fill-ribbon" />
      <path d="M92 72 h8 l-4 7z" className="fill-ribbon" />
      <ellipse cx="68" cy="80" rx="26" ry="31" className="fill-white" />
      <path d="M64 109 h8 l-4 7z" className="fill-white" />
      <ellipse cx="30" cy="44" rx="7" ry="11" className="fill-white/40" />
      <ellipse cx="86" cy="28" rx="6" ry="10" className="fill-white/40" />
    </svg>
  );
}

// Livreur à scooter avec un paquet.
export function DeliveryIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 180" aria-hidden="true" className={className}>
      <ellipse cx="130" cy="168" rx="110" ry="8" className="fill-black/10" />
      <path d="M40 140 h120 l20-40 h30" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary" />
      <path d="M150 140 c10-38 50-44 66-10" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-royal" />
      <circle cx="58" cy="146" r="20" className="fill-primary" />
      <circle cx="58" cy="146" r="8" className="fill-white" />
      <circle cx="202" cy="146" r="20" className="fill-primary" />
      <circle cx="202" cy="146" r="8" className="fill-white" />
      <rect x="30" y="66" width="70" height="58" rx="6" className="fill-sun" />
      <rect x="60" y="66" width="12" height="58" className="fill-ribbon" />
      <path d="M66 66 c-14-18-26-6 0 0z M66 66 c14-18 26-6 0 0z" className="fill-ribbon" />
      <circle cx="150" cy="44" r="16" className="fill-[#8A5A3C]" />
      <path d="M134 38 a16 16 0 0 1 32 0 v-4 a16 16 0 0 0-32 0z" className="fill-primary" />
      <path d="M140 62 h24 l10 46 h-36z" className="fill-sun-deep" />
      <path d="M164 72 l30 20" strokeWidth="9" strokeLinecap="round" className="stroke-sun-deep" />
      <path d="M146 108 l-10 30" strokeWidth="10" strokeLinecap="round" className="stroke-primary" />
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

// Vague de transition en bas d'une section colorée.
export function Wave({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 h-10 w-full md:h-16", flip ? "top-0 rotate-180" : "bottom-0", className)}
    >
      <path d="M0 56 C 240 100, 460 0, 720 36 C 980 72, 1200 96, 1440 44 L1440 90 L0 90 Z" className="fill-background" />
    </svg>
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

// Bulles de discussion et téléphone (page contact).
export function ChatIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 200" aria-hidden="true" className={className}>
      <ellipse cx="130" cy="190" rx="100" ry="8" className="fill-black/15" />
      <rect x="150" y="40" width="80" height="146" rx="14" className="fill-white" />
      <rect x="158" y="56" width="64" height="104" rx="6" className="fill-sand" />
      <circle cx="190" cy="172" r="5" className="fill-sand" />
      <rect x="166" y="70" width="40" height="12" rx="6" className="fill-primary/20" />
      <rect x="176" y="90" width="38" height="12" rx="6" className="fill-sun" />
      <rect x="166" y="110" width="44" height="12" rx="6" className="fill-primary/20" />
      <path d="M20 40 h100 a14 14 0 0 1 14 14 v40 a14 14 0 0 1-14 14 h-62 l-20 18 v-18 h-18 a14 14 0 0 1-14-14 v-40 a14 14 0 0 1 14-14z" className="fill-sun" />
      <circle cx="48" cy="74" r="7" className="fill-ink" />
      <circle cx="72" cy="74" r="7" className="fill-ink" />
      <circle cx="96" cy="74" r="7" className="fill-ink" />
      <path d="M70 124 h70 a12 12 0 0 1 12 12 v26 a12 12 0 0 1-12 12 h-10 v14 l-16-14 h-44 a12 12 0 0 1-12-12 v-26 a12 12 0 0 1 12-12z" className="fill-white/90" />
      <rect x="80" y="138" width="50" height="8" rx="4" className="fill-primary/30" />
      <rect x="80" y="152" width="34" height="8" rx="4" className="fill-primary/30" />
      <path d="M232 20 l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" className="fill-sun" />
    </svg>
  );
}

// Sac de courses rempli de cadeaux (panier).
export function BagIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true" className={className}>
      <ellipse cx="120" cy="190" rx="95" ry="8" className="fill-black/15" />
      <rect x="92" y="34" width="44" height="40" rx="5" className="fill-ribbon" />
      <rect x="110" y="34" width="8" height="40" className="fill-sun" />
      <rect x="132" y="50" width="40" height="34" rx="5" className="fill-white" />
      <rect x="148" y="50" width="8" height="34" className="fill-royal" />
      <path d="M48 70 h144 l-12 116 h-120z" className="fill-sun" />
      <path d="M48 70 h144 l-3 26 h-138z" className="fill-sun-deep" />
      <path d="M84 70 v-14 a36 36 0 0 1 72 0 v14" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-white" />
      <circle cx="84" cy="74" r="6" className="fill-white" />
      <circle cx="156" cy="74" r="6" className="fill-white" />
      <path d="M120 120 l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" className="fill-white" />
      <path d="M24 60 l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" className="fill-white/70" />
    </svg>
  );
}

// Téléphone avec paiement validé (commande).
export function PaymentIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 200" aria-hidden="true" className={className}>
      <ellipse cx="130" cy="190" rx="100" ry="8" className="fill-black/15" />
      <rect x="20" y="70" width="130" height="84" rx="12" className="fill-sun" />
      <rect x="20" y="88" width="130" height="16" className="fill-ink/80" />
      <rect x="34" y="120" width="44" height="10" rx="5" className="fill-white/80" />
      <rect x="34" y="136" width="28" height="8" rx="4" className="fill-white/60" />
      <rect x="120" y="22" width="92" height="164" rx="16" className="fill-white" />
      <rect x="130" y="40" width="72" height="120" rx="8" className="fill-sand" />
      <circle cx="166" cy="88" r="24" className="fill-emerald-500" />
      <path d="M154 88 l9 9 16-17" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-white" />
      <rect x="142" y="124" width="48" height="8" rx="4" className="fill-primary/30" />
      <rect x="150" y="138" width="32" height="8" rx="4" className="fill-primary/20" />
      <circle cx="166" cy="172" r="5" className="fill-sand" />
      <path d="M232 40 l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" className="fill-sun" />
    </svg>
  );
}

// Profil client et colis (compte, mes commandes).
export function AccountIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 200" aria-hidden="true" className={className}>
      <ellipse cx="130" cy="190" rx="100" ry="8" className="fill-black/15" />
      <rect x="40" y="30" width="120" height="150" rx="14" className="fill-white" />
      <circle cx="100" cy="76" r="26" className="fill-sun" />
      <circle cx="100" cy="70" r="10" className="fill-white" />
      <path d="M82 92 a18 14 0 0 1 36 0z" className="fill-white" />
      <rect x="62" y="118" width="76" height="10" rx="5" className="fill-primary/30" />
      <rect x="72" y="136" width="56" height="8" rx="4" className="fill-primary/20" />
      <rect x="62" y="154" width="76" height="14" rx="7" className="fill-primary" />
      <rect x="150" y="108" width="80" height="72" rx="6" className="fill-sun-deep" />
      <path d="M150 108 l12-18 h56 l12 18z" className="fill-sun" />
      <rect x="182" y="90" width="16" height="90" className="fill-ribbon/90" />
      <path d="M30 24 l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z" className="fill-white/70" />
    </svg>
  );
}
