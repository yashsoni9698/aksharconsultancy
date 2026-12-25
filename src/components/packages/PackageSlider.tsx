"use client";

import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SliderArrows } from "@/components/ui/SliderArrows";
import { useSlider } from "@/components/ui/useSlider";
import type { PackageCardData } from "@/lib/content";
import { PackageCard } from "./PackageCard";

export function PackageSlider({ packages, title, text }: { packages: PackageCardData[]; title: string; text?: string }) {
  const { ref, api, edges } = useSlider({ align: "start", containScroll: "trimSnaps", skipSnaps: true, duration: 32 });
  return (
    <div role="region" aria-roledescription="carousel" aria-label={title}>
      <Reveal className="flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
        <div className="max-w-3xl">
          <h2 className="text-title">{title}</h2>
          {text && <p className="mt-5 max-w-[38em] text-lead text-muted">{text}</p>}
        </div>
        <div className="flex items-center gap-5">
          <ButtonLink href="/packages" look="outline">All Packages</ButtonLink>
          <div className="hidden sm:block"><SliderArrows api={api} edges={edges} label="packages" /></div>
        </div>
      </Reveal>
      {/* The row runs to the screen edge while its first card lines up with the text. */}
      <div ref={ref} className="mt-12 -mr-[max(clamp(1.25rem,4vw,4rem),calc((100vw-84rem)/2+4rem))] cursor-grab overflow-hidden active:cursor-grabbing lg:mt-16">
        <ul className="flex touch-pan-y gap-5 pr-8 lg:gap-7">
          {packages.map((pkg) => (
            <li key={pkg.id} className="w-[74vw] max-w-[19.5rem] shrink-0 select-none">
              <PackageCard pkg={pkg} sizes="(min-width: 640px) 312px, 74vw" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
