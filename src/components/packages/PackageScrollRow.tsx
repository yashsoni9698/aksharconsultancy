"use client";
import { useEffect, useRef, useState } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import type { PackageCardData } from "@/lib/content";
import { PackageCard } from "./PackageCard";
import { PackageSlider } from "./PackageSlider";

/**
 * Scroll-driven package row. The section pins to the screen while the page
 * scrolls, the cards slide sideways in step with the wheel, then the page
 * carries on downward. Falls back to the draggable slider for reduced motion.
 */
export function PackageScrollRow({ packages, title, text }: { packages: PackageCardData[]; title: string; text?: string }) {
  const still = useReducedMotion();
  if (still) return <div className="wrap"><PackageSlider packages={packages} title={title} text={text} /></div>;
  return <Pinned packages={packages} title={title} text={text} />;
}

function Pinned({ packages, title, text }: { packages: PackageCardData[]; title: string; text?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);

  // How far the row must travel so its last card reaches the right edge.
  useEffect(() => {
    const measure = () => {
      if (!panel.current || !track.current) return;
      setDistance(Math.max(0, track.current.scrollWidth - panel.current.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (panel.current) ro.observe(panel.current);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, [packages.length]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={outer} style={distance > 0 ? { height: `calc(100svh + ${distance}px)` } : undefined} role="region" aria-roledescription="carousel" aria-label={title}>
        <div ref={panel} className="sticky top-0 flex min-h-svh flex-col justify-center overflow-hidden pt-28 pb-10 lg:pt-32">
          <div className="wrap flex w-full flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="max-w-3xl">
              <h2 className="text-title">{title}</h2>
              {text && <p className="mt-4 max-w-[38em] text-lead text-muted">{text}</p>}
            </div>
            <ButtonLink href="/packages" look="outline">All Packages</ButtonLink>
          </div>
          <m.ul
            ref={track}
            style={{ x, paddingLeft: "max(clamp(1.25rem,4vw,4rem),calc((100vw - 84rem)/2 + 4rem))" }}
            className="mt-10 flex w-max gap-5 pr-8 will-change-transform lg:mt-12 lg:gap-7"
          >
            {packages.map((pkg) => (
              <li key={pkg.id} className="w-[clamp(15rem,36vh,19.5rem)] shrink-0 select-none">
                <PackageCard pkg={pkg} sizes="312px" />
              </li>
            ))}
          </m.ul>
        </div>
      </div>
    </LazyMotion>
  );
}
