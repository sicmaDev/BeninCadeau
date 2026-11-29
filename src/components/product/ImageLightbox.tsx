"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/app/components/ui/dialog";
import { cn } from "@/app/components/ui/utils";

// Galerie plein écran : un appui zoome à l'endroit touché (×2,5), le doigt ou la souris
// déplace ensuite l'image ; flèches et glissement pour passer d'une photo à l'autre.
export default function ImageLightbox({
  images,
  index,
  open,
  onOpenChange,
  onIndexChange,
  alt,
}: {
  images: string[];
  index: number;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onIndexChange: (i: number) => void;
  alt: string;
}) {
  const [zoom, setZoom] = useState(false);
  const target = useRef({ x: 0.5, y: 0.5 }); // point visé, en proportion de l'image
  const box = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  useEffect(() => setZoom(false), [index, open]);

  // Zoom par défilement : l'image agrandie déborde du cadre et on fait défiler jusqu'au point visé
  const scrollToTarget = () => {
    const el = box.current;
    if (!el) return;
    el.scrollLeft = target.current.x * (el.scrollWidth - el.clientWidth);
    el.scrollTop = target.current.y * (el.scrollHeight - el.clientHeight);
  };
  useEffect(() => {
    if (zoom) requestAnimationFrame(scrollToTarget);
  }, [zoom]);

  const go = (d: number) => onIndexChange((index + d + images.length) % images.length);

  const pointAt = (clientX: number, clientY: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    target.current = { x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)) };
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex h-[100dvh] [&>button:last-child]:hidden w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-ink/95 p-0 text-white sm:max-w-none"
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <div className="flex items-center justify-between p-3">
          <span className="rounded-full bg-white/10 px-3 py-1 text-sm">
            {index + 1} / {images.length}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setZoom((z) => !z)}
              className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"
              aria-label={zoom ? "Dézoomer" : "Zoomer"}
            >
              {zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
            </button>
            <button onClick={() => onOpenChange(false)} className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Fermer">
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div
          ref={box}
          className={cn("relative min-h-0 flex-1", zoom ? "cursor-zoom-out overflow-auto" : "cursor-zoom-in overflow-hidden")}
          onClick={(e) => {
            if (!zoom) pointAt(e.clientX, e.clientY, e.currentTarget);
            setZoom((z) => !z);
          }}
          onMouseMove={(e) => {
            if (!zoom) return;
            pointAt(e.clientX, e.clientY, e.currentTarget);
            scrollToTarget();
          }}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (zoom || touchX.current === null || images.length < 2) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <img
            src={images[index]}
            alt={alt}
            draggable={false}
            className={cn(
              "select-none",
              zoom ? "h-auto w-[250%] max-w-none" : "absolute inset-0 m-auto max-h-full max-w-full object-contain"
            )}
          />
        </div>

        {images.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid" aria-label="Photo précédente">
              <ChevronLeft className="size-6" />
            </button>
            <button onClick={() => go(1)} className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid" aria-label="Photo suivante">
              <ChevronRight className="size-6" />
            </button>
            <div className="flex justify-center gap-2 overflow-x-auto p-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => onIndexChange(i)}
                  className={cn("size-14 shrink-0 overflow-hidden rounded-lg border-2", i === index ? "border-sun" : "border-transparent opacity-60")}
                  aria-label={`Photo ${i + 1}`}
                >
                  <img src={img} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
