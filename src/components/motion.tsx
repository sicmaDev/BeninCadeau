"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/app/components/ui/utils";

// Apparition en 3D au défilement : l'élément reste incliné et transparent tant qu'il n'est pas
// à l'écran, puis se redresse et monte en fondu quand il y entre (une seule fois).
const DELAY = ["delay-0", "delay-100", "delay-200", "delay-300", "delay-[400ms]", "delay-500"];

export function Reveal({
  children,
  index = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cn(
        "transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        DELAY[index % DELAY.length],
        shown
          ? "opacity-100 [transform:none]"
          : "opacity-0 [transform:perspective(1000px)_rotateX(22deg)_translateY(60px)_scale(0.94)] motion-reduce:opacity-100 motion-reduce:[transform:none]",
        className
      )}
    >
      {children}
    </Tag>
  );
}

// Carte qui s'incline en 3D en suivant la souris (désactivé au toucher et si l'utilisateur
// préfère moins d'animations).
export function Tilt({ children, className, max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
    ref.current.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
  };

  const onLeave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn(
        "h-full transition-transform duration-300 ease-out will-change-transform [transform:perspective(1000px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d]",
        className
      )}
    >
      {children}
    </div>
  );
}
