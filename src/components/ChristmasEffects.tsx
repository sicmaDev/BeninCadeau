"use client";

import React, { useEffect, useRef } from "react";
import { useFestiveTheme } from "@/lib/festive-theme";
import { cn } from "@/app/components/ui/utils";

/**
 * Chapeau de Père Noël vectoriel avec la pointe et le pompon tombant vers la GAUCHE,
 * et une bordure fourrure légèrement incurvée pour épouser le haut du logo rond.
 */
export function SantaHatSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]", className)}
    >
      {/* Corps rouge du chapeau, pointe tombant à gauche */}
      <path
        d="M66 39 C62 18, 46 6, 28 9 C19 11, 12 18, 11 27 C17 24, 23 23, 29 26 C26 30, 24 34, 24 39 Z"
        fill="#E0352B"
      />
      {/* Ombre douce sous le pli */}
      <path
        d="M66 39 C61 24, 48 13, 32 13 C25 13, 18 17, 13 24 C19 22, 26 22, 32 25 C42 28, 52 33, 60 39 Z"
        fill="#B91C1C"
        opacity="0.28"
      />
      {/* Reflet lumineux sur le haut du bonnet */}
      <path
        d="M56 27 C51 17, 41 12, 31 13"
        stroke="#FF9A93"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      {/* Bordure fourrure blanche incurvée pour épouser le cercle du logo */}
      <path
        d="M19 37 C32 31, 53 31, 68 38 C71 39.5, 72 44, 68 46 C53 40, 33 40, 20 45 C16 46.5, 15 39, 19 37 Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Pompon blanc à gauche */}
      <circle cx="10.5" cy="28" r="6.8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.1" />
      <circle cx="12.2" cy="26.2" r="2" fill="#F8FAFC" />
    </svg>
  );
}

/**
 * Logo Bénin Cadeau avec chapeau de Noël posé directement sur le bord supérieur du cercle jaune.
 * Quand le mode Noël (ou l'option logoHat) est désactivé, rend exactement l'image d'origine.
 */
export function BrandLogo({
  className = "size-11",
  forceChristmas = false,
}: {
  className?: string;
  forceChristmas?: boolean;
}) {
  const { isChristmas, theme } = useFestiveTheme();
  const showHat = forceChristmas || (isChristmas && theme.logoHat);

  if (!showHat) {
    return <img src="/1-19.png" alt="" className={cn("object-contain", className)} />;
  }

  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", className)}>
      <img src="/1-19.png" alt="" className="size-full object-contain" />
      <SantaHatSvg className="absolute -top-[10%] left-0 w-[88%] -rotate-[8deg]" />
    </span>
  );
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  baseVy: number;
  vx: number;
  vy: number;
  opacity: number;
  phase: number;
  driftSpeed: number;
  driftAmp: number;
}

/**
 * Neige interactive sur Canvas HTML5 : les flocons tombent doucement et réagissent
 * de façon réaliste au passage du curseur (poussée + effet de souffle) sans jamais bloquer les clics.
 */
export function ChristmasSnowfall() {
  const { isChristmas, theme } = useFestiveTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const enabled = isChristmas && theme.snowfall;

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 768 ? 28 : 48;
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.8 + Math.random() * 3.2,
      baseVy: 0.55 + Math.random() * 1.05,
      vx: 0,
      vy: 0.55 + Math.random() * 1.05,
      opacity: 0.45 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.015,
      driftAmp: 0.25 + Math.random() * 0.45,
    }));

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    const onMouseMove = (e: MouseEvent) => {
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, e.clientX - pointer.x));
        pointer.vy = Math.max(-24, Math.min(24, e.clientY - pointer.y));
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onMouseLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (pointer.active) {
        pointer.vx = Math.max(-24, Math.min(24, t.clientX - pointer.x));
        pointer.vy = Math.max(-24, Math.min(24, t.clientY - pointer.y));
      }
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onMouseLeave, { passive: true });

    const INTERACTION_RADIUS = 95;
    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.driftSpeed;

        // Interaction réaliste avec le curseur (répulsion + impulsion directionnelle)
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < INTERACTION_RADIUS * INTERACTION_RADIUS && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / INTERACTION_RADIUS;
            const push = falloff * falloff * 1.9;
            f.vx += (dx / dist) * push + pointer.vx * falloff * 0.14;
            f.vy += (dy / dist) * push + pointer.vy * falloff * 0.14;
          }
        }

        // Amortissement doux vers la chute naturelle + balancement léger du vent
        f.vx = f.vx * 0.94 + Math.sin(f.phase) * f.driftAmp * 0.06;
        f.vy = f.vy * 0.95 + f.baseVy * 0.05;

        f.x += f.vx;
        f.y += f.vy;

        // Recyclage propre aux bords
        if (f.y > height + f.radius * 2) {
          f.y = -f.radius * 2;
          f.x = Math.random() * width;
          f.vx = 0;
          f.vy = f.baseVy;
        } else if (f.y < -f.radius * 4) {
          f.y = height + f.radius;
        }
        if (f.x > width + f.radius * 2) {
          f.x = -f.radius * 2;
        } else if (f.x < -f.radius * 2) {
          f.x = width + f.radius * 2;
        }

        // Dessin du flocon avec halo doux
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.45);
        grad.addColorStop(0, `rgba(255, 255, 255, ${f.opacity})`);
        grad.addColorStop(0.65, `rgba(255, 255, 255, ${f.opacity * 0.65})`);
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 1.45, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Décroissance progressive de la vitesse du pointeur entre deux mouvements
      pointer.vx *= 0.78;
      pointer.vy *= 0.78;

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="christmas-snow-layer pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

const GARLAND_BULBS = [
  { x: 32, y: 12, color: "#E0352B", delay: "0s" },
  { x: 92, y: 15, color: "#F7BE14", delay: "0.4s" },
  { x: 152, y: 12, color: "#22C55E", delay: "0.8s" },
  { x: 212, y: 15, color: "#FFF8DC", delay: "1.2s" },
  { x: 272, y: 12, color: "#E0352B", delay: "0.2s" },
  { x: 332, y: 15, color: "#F7BE14", delay: "0.6s" },
  { x: 392, y: 12, color: "#22C55E", delay: "1.0s" },
  { x: 452, y: 15, color: "#FFF8DC", delay: "1.4s" },
  { x: 512, y: 12, color: "#E0352B", delay: "0.3s" },
  { x: 572, y: 15, color: "#F7BE14", delay: "0.7s" },
  { x: 632, y: 12, color: "#22C55E", delay: "1.1s" },
  { x: 692, y: 15, color: "#FFF8DC", delay: "1.5s" },
  { x: 752, y: 12, color: "#E0352B", delay: "0.1s" },
  { x: 812, y: 15, color: "#F7BE14", delay: "0.5s" },
  { x: 872, y: 12, color: "#22C55E", delay: "0.9s" },
  { x: 932, y: 15, color: "#FFF8DC", delay: "1.3s" },
  { x: 992, y: 12, color: "#E0352B", delay: "0.4s" },
  { x: 1052, y: 15, color: "#F7BE14", delay: "0.8s" },
  { x: 1112, y: 12, color: "#22C55E", delay: "1.2s" },
  { x: 1172, y: 15, color: "#FFF8DC", delay: "0.2s" },
];

/**
 * Fine guirlande lumineuse suspendue sous la barre de navigation.
 */
export function ChristmasGarland() {
  const { isChristmas, theme } = useFestiveTheme();
  if (!isChristmas || !theme.garland) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-full z-40 h-5 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 26"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          d="M0 3 Q 60 15, 120 3 T 240 3 T 360 3 T 480 3 T 600 3 T 720 3 T 840 3 T 960 3 T 1080 3 T 1200 3"
          fill="none"
          stroke="#145A32"
          strokeWidth="1.6"
          opacity="0.7"
        />
        {GARLAND_BULBS.map((b, i) => (
          <g key={i}>
            <rect x={b.x - 1.5} y={b.y - 6} width="3" height="3.5" rx="0.8" fill="#145A32" />
            <circle
              cx={b.x}
              cy={b.y}
              r="3.4"
              fill={b.color}
              className="christmas-bulb"
              style={{
                animationDelay: b.delay,
                filter: `drop-shadow(0 0 5px ${b.color})`,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
