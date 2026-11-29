"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/app/components/ui/utils";

// Apparition en 3D au défilement : l'élément se redresse en perspective et monte en fondu
// quand il entre à l'écran (animation liée au défilement, sans JavaScript). Sur un navigateur
// qui ne gère pas ce mode, l'animation se joue simplement une fois au chargement.
const STAGGER = [
  "[animation-range:entry_0%_cover_28%]",
  "[animation-range:entry_6%_cover_32%]",
  "[animation-range:entry_12%_cover_36%]",
  "[animation-range:entry_18%_cover_40%]",
  "[animation-range:entry_24%_cover_44%]",
];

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
  return (
    <Tag
      className={cn(
        "animate-reveal [animation-timeline:view()] motion-reduce:animate-none",
        STAGGER[index % STAGGER.length],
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
