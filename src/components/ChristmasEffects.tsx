"use client";

import React, { useEffect, useRef } from "react";
import { useFestiveTheme } from "@/lib/festive-theme";
import { FESTIVALS, type FestivalId, type ParticleStyle } from "@/utils/festive-theme";
import { cn } from "@/app/components/ui/utils";

/**
 * Chapeau de Père Noël vectoriel (pointe et pompon à gauche).
 */
export function SantaHatSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]", className)}
    >
      <path
        d="M66 39 C62 18, 46 6, 28 9 C19 11, 12 18, 11 27 C17 24, 23 23, 29 26 C26 30, 24 34, 24 39 Z"
        fill="#E0352B"
      />
      <path
        d="M66 39 C61 24, 48 13, 32 13 C25 13, 18 17, 13 24 C19 22, 26 22, 32 25 C42 28, 52 33, 60 39 Z"
        fill="#B91C1C"
        opacity="0.28"
      />
      <path
        d="M56 27 C51 17, 41 12, 31 13"
        stroke="#FF9A93"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M19 37 C32 31, 53 31, 68 38 C71 39.5, 72 44, 68 46 C53 40, 33 40, 20 45 C16 46.5, 15 39, 19 37 Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="10.5" cy="28" r="6.8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.1" />
      <circle cx="12.2" cy="26.2" r="2" fill="#F8FAFC" />
    </svg>
  );
}

/**
 * Décoration vectorielle posée sur le logo Bénin Cadeau selon la fête active.
 */
export function FestivalLogoOverlay({ festival }: { festival: FestivalId }) {
  switch (festival) {
    case "christmas":
      return <SantaHatSvg className="absolute -top-[10%] left-0 w-[88%] -rotate-[8deg]" />;

    case "new_year":
      return (
        <svg
          viewBox="0 0 64 44"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20%] left-[12%] w-[76%] -rotate-[6deg] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
        >
          <path
            d="M8 34 L12 12 L24 23 L32 7 L40 23 L52 12 L56 34 Z"
            fill="#F7BE14"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="8" y="32" width="48" height="7" rx="3.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" />
          <circle cx="32" cy="7" r="3.5" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="2.8" fill="#FFFFFF" />
          <circle cx="52" cy="12" r="2.8" fill="#FFFFFF" />
        </svg>
      );

    case "valentine":
      return (
        <svg
          viewBox="0 0 48 44"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -left-[10%] -top-[10%] w-[52%] -rotate-[16deg] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
        >
          <path
            d="M24 39 C24 39 5 27 5 14.5 C5 8.5 9.8 4 15.5 4 C19.2 4 22.4 6 24 9 C25.6 6 28.8 4 32.5 4 C38.2 4 43 8.5 43 14.5 C43 27 24 39 24 39 Z"
            fill="#E11D48"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          <path d="M12 14 C12 10.5 14.5 8.5 17.5 8.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case "labor_day":
      return (
        <svg
          viewBox="0 0 56 50"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -left-[12%] -top-[14%] w-[62%] -rotate-[12deg] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
        >
          <path d="M36 42 C24 34 15 22 14 8 C26 12 36 24 36 42 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M36 42 C32 27 28 16 14 12" stroke="#22C55E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="18" r="5" fill="#FFFFFF" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="24" cy="24" r="4.6" fill="#FFFFFF" stroke="#DCFCE7" strokeWidth="1.2" />
          <circle cx="29" cy="32" r="4.2" fill="#FFFFFF" stroke="#DCFCE7" strokeWidth="1.2" />
        </svg>
      );

    case "fathers_day":
      return (
        <svg
          viewBox="0 0 64 36"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -top-[14%] left-[12%] w-[76%] -rotate-[8deg] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)]"
        >
          <path d="M32 18 L8 6 C4 4 2 10 2 18 C2 26 4 32 8 30 L32 18 Z" fill="#1A2B6D" stroke="#F7BE14" strokeWidth="2" />
          <path d="M32 18 L56 6 C60 4 62 10 62 18 C62 26 60 32 56 30 L32 18 Z" fill="#1A2B6D" stroke="#F7BE14" strokeWidth="2" />
          <rect x="26" y="11" width="12" height="14" rx="4" fill="#F7BE14" stroke="#1A2B6D" strokeWidth="1.8" />
        </svg>
      );

    case "mothers_day":
      return (
        <svg
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -left-[10%] -top-[12%] w-[56%] select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
        >
          <g transform="translate(24, 24)">
            <circle cx="0" cy="-11" r="9" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="10.5" cy="-3.4" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="6.5" cy="9" r="9" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="-6.5" cy="9" r="9" fill="#F472B6" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="-10.5" cy="-3.4" r="9" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="6.5" fill="#FDE047" />
          </g>
        </svg>
      );
  }
}

/**
 * Logo Bénin Cadeau avec décoration adaptée à la fête active.
 * Quand aucune fête n'est active (ou logoDecoration=false), rend exactement l'image d'origine.
 */
export function BrandLogo({
  className = "size-11",
  previewFestival,
}: {
  className?: string;
  previewFestival?: FestivalId | null;
}) {
  const { activeFestival, theme } = useFestiveTheme();
  const festivalToShow =
    previewFestival !== undefined
      ? previewFestival
      : theme.logoDecoration
      ? activeFestival
      : null;

  if (!festivalToShow) {
    return <img src="/1-19.png" alt="" className={cn("object-contain", className)} />;
  }

  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center", className)}>
      <img src="/1-19.png" alt="" className="size-full object-contain" />
      <FestivalLogoOverlay festival={festivalToShow} />
    </span>
  );
}

interface Particle {
  x: number;
  y: number;
  size: number;
  baseVy: number;
  vx: number;
  vy: number;
  opacity: number;
  phase: number;
  driftSpeed: number;
  driftAmp: number;
  angle: number;
  spin: number;
  color: string;
}

const PARTICLE_PALETTES: Record<ParticleStyle, string[]> = {
  snow: ["#FFFFFF"],
  confetti_gold: ["#F7BE14", "#FEF08A", "#FFFFFF", "#F59E0B"],
  hearts: ["#E11D48", "#FB7185", "#FDA4AF", "#F7BE14"],
  petals_white: ["#FFFFFF", "#DCFCE7", "#FEF08A"],
  confetti_navy: ["#38BDF8", "#F7BE14", "#FFFFFF", "#60A5FA"],
  petals_pink: ["#F472B6", "#FBCFE8", "#EC4899", "#FDE047"],
};

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.65;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 0.9, -s * 1.1, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.9, -s * 1.1, s * 1.2, -s * 0.1, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
}

/**
 * Effets de particules interactifs sur Canvas HTML5 (neige, confettis, cœurs, pétales) :
 * réagissent au passage du curseur avec répulsion et souffle réaliste sans bloquer les clics.
 */
export function ChristmasSnowfall() {
  const { activeFestival, theme } = useFestiveTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const enabled = Boolean(activeFestival && theme.particles);
  const particleStyle: ParticleStyle | null = activeFestival
    ? FESTIVALS[activeFestival].particleStyle
    : null;

  useEffect(() => {
    if (!enabled || !particleStyle) return;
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

    const palette = PARTICLE_PALETTES[particleStyle];
    const count = width < 768 ? 26 : 44;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size:
        particleStyle === "snow"
          ? 1.8 + Math.random() * 3.2
          : particleStyle === "hearts"
          ? 5 + Math.random() * 4.5
          : 4 + Math.random() * 4,
      baseVy: 0.55 + Math.random() * 1.0,
      vx: 0,
      vy: 0.55 + Math.random() * 1.0,
      opacity: 0.5 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      driftSpeed: 0.008 + Math.random() * 0.016,
      driftAmp: 0.25 + Math.random() * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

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

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.driftSpeed;
        p.angle += p.spin;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < INTERACTION_RADIUS * INTERACTION_RADIUS && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / INTERACTION_RADIUS;
            const push = falloff * falloff * 1.9;
            p.vx += (dx / dist) * push + pointer.vx * falloff * 0.14;
            p.vy += (dy / dist) * push + pointer.vy * falloff * 0.14;
          }
        }

        p.vx = p.vx * 0.94 + Math.sin(p.phase) * p.driftAmp * 0.06;
        p.vy = p.vy * 0.95 + p.baseVy * 0.05;
        p.x += p.vx;
        p.y += p.vy;

        if (p.y > height + p.size * 3) {
          p.y = -p.size * 2;
          p.x = Math.random() * width;
          p.vx = 0;
          p.vy = p.baseVy;
        } else if (p.y < -p.size * 5) {
          p.y = height + p.size;
        }
        if (p.x > width + p.size * 3) p.x = -p.size * 2;
        else if (p.x < -p.size * 3) p.x = width + p.size * 2;

        ctx.save();
        ctx.globalAlpha = p.opacity;

        if (particleStyle === "snow") {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 1.45);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.65, "rgba(255,255,255,0.65)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.45, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else if (particleStyle === "hearts") {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(p.phase) * 0.35);
          ctx.fillStyle = p.color;
          drawHeart(ctx, p.size);
        } else if (particleStyle === "petals_white" || particleStyle === "petals_pink") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.72, p.size * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // confetti_gold / confetti_navy
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.25, p.size * 1.1, p.size * 0.5);
        }

        ctx.restore();
      }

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
  }, [enabled, particleStyle]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="christmas-snow-layer pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}

const GARLAND_X = [
  32, 92, 152, 212, 272, 332, 392, 452, 512, 572, 632, 692, 752, 812, 872, 932, 992, 1052, 1112,
  1172,
];

/**
 * Fine guirlande lumineuse aux couleurs de la fête active, suspendue sous le header.
 */
export function ChristmasGarland() {
  const { festivalMeta, theme } = useFestiveTheme();
  if (!festivalMeta || !theme.garland) return null;

  const colors = festivalMeta.garlandColors;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-full z-40 h-5 overflow-hidden"
    >
      <svg viewBox="0 0 1200 26" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0 3 Q 60 15, 120 3 T 240 3 T 360 3 T 480 3 T 600 3 T 720 3 T 840 3 T 960 3 T 1080 3 T 1200 3"
          fill="none"
          stroke={festivalMeta.wireColor}
          strokeWidth="1.6"
          opacity="0.7"
        />
        {GARLAND_X.map((x, i) => {
          const y = i % 2 === 0 ? 12 : 15;
          const color = colors[i % colors.length];
          const delay = `${((i % 5) * 0.35).toFixed(2)}s`;
          return (
            <g key={i}>
              <rect x={x - 1.5} y={y - 6} width="3" height="3.5" rx="0.8" fill={festivalMeta.wireColor} />
              <circle
                cx={x}
                cy={y}
                r="3.4"
                fill={color}
                className="christmas-bulb"
                style={{
                  animationDelay: delay,
                  filter: `drop-shadow(0 0 5px ${color})`,
                }}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
