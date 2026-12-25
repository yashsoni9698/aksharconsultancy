"use client";

import { useState } from "react";
import { MaskReveal } from "@/components/animations/Reveal";
import { Lightbox } from "@/components/gallery/Lightbox";
import { Photo } from "@/components/media/Photo";

/** One large photo beside a two-by-two block. Extra photos are reached through the viewer. */
export function PackageGallery({ images }: { images: { id: string; url: string; alt: string }[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const shown = images.slice(0, 5);
  const extra = images.length - shown.length;
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:h-[36rem] lg:grid-cols-4 lg:grid-rows-2">
        {shown.map((image, i) => (
          <li key={image.id} className={`relative ${i === 0 ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-square lg:aspect-auto"}`}>
            <MaskReveal className="absolute inset-0">
              <button type="button" onClick={() => setIndex(i)} aria-label={`Open photo: ${image.alt || `photo ${i + 1}`}`} className="group absolute inset-0 bg-brand-100">
                <Photo src={image.url} alt="" sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.04]" />
                {extra > 0 && i === shown.length - 1 && (
                  <span className="absolute inset-0 grid place-items-center bg-brand-950/55 text-lg font-medium text-white">{extra} more</span>
                )}
              </button>
            </MaskReveal>
          </li>
        ))}
      </ul>
      <Lightbox images={images.map((i) => ({ id: i.id, url: i.url, description: i.alt }))} index={index} onChange={setIndex} />
    </>
  );
}
