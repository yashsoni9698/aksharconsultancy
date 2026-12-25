"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { Photo } from "@/components/media/Photo";

export type LightboxImage = { id: string; url: string; title?: string; description: string };

type Props = { images: LightboxImage[]; index: number | null; onChange: (index: number | null) => void };

/** Arrow keys, on-screen arrows and swipes move between images. Escape or a click outside closes. */
export function Lightbox({ images, index, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const image = open ? images[index] : null;

  const go = useCallback(
    (step: number) => {
      if (index !== null) onChange((index + step + images.length) % images.length);
    },
    [index, images.length, onChange],
  );

  useEffect(() => {
    const el = dialog.current;
    if (open && !el?.open) el?.showModal();
    if (!open && el?.open) el.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const button = "grid size-12 place-items-center rounded-full bg-white/12 transition-colors hover:bg-white hover:text-brand-900";

  return (
    <dialog
      ref={dialog}
      aria-label="Image viewer"
      onClose={() => onChange(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-brand-950/96 text-white"
    >
      {image && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 pt-5 lg:px-8">
            <p className="text-sm tabular-nums" aria-live="polite">{index! + 1} of {images.length}</p>
            <button type="button" onClick={() => onChange(null)} aria-label="Close image viewer" className={button}><X className="size-5" /></button>
          </div>
          <div
            className="relative min-h-0 flex-1 touch-pan-y"
            onClick={(e) => e.target === e.currentTarget && onChange(null)}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const moved = e.changedTouches[0].clientX - (touchX.current ?? 0);
              if (Math.abs(moved) > 45) go(moved < 0 ? 1 : -1);
            }}
          >
            <div key={image.id} className="animate-rise pointer-events-none absolute inset-x-4 inset-y-5 lg:inset-x-24" style={{ animationDuration: "0.5s" }}>
              <Photo src={image.url} alt={image.description || image.title || "Image"} sizes="100vw" fit="contain" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-6 px-5 pb-6 lg:px-8">
            <div className="min-w-0">
              {image.title && <p className="font-display text-lg font-medium">{image.title}</p>}
              <p className="text-[0.9375rem] text-white/80">{image.description}</p>
            </div>
            {images.length > 1 && (
              <div className="flex shrink-0 gap-2.5">
                <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={button}><ArrowLeft className="size-5" strokeWidth={1.6} /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next image" className={button}><ArrowRight className="size-5" strokeWidth={1.6} /></button>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
