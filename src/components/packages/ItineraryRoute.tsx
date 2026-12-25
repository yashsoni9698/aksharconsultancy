"use client";

import { useEffect, useRef } from "react";
import { Photo } from "@/components/media/Photo";

type Day = { id: string; dayNumber: number; title: string; description: string; imageUrl: string };
type Sample = { y: number; x: number; length: number; angle: number };

/**
 * A road drawn through every day of the trip, with a car that follows the scroll.
 * The path is measured once per layout into a small lookup table. Scrolling then only
 * writes one transform and one dash offset, so it stays smooth on slow phones.
 * On small screens the road is a straight line at the side and the car does not turn.
 */
export function ItineraryRoute({ days }: { days: Day[] }) {
  const root = useRef<HTMLDivElement>(null);
  const road = useRef<SVGSVGElement>(null);
  const car = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    const svg = road.current;
    const vehicle = car.current;
    if (!container || !svg || !vehicle) return;
    const paths = [...svg.querySelectorAll("path")];
    const travelled = svg.querySelector<SVGPathElement>("[data-travelled]")!;
    const stops = [...container.querySelectorAll<HTMLElement>("[data-stop]")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let samples: Sample[] = [];
    let stopY: number[] = [];
    let total = 0;
    let disposed = false;
    let cleanup = () => {};

    function measure() {
      const box = container!.getBoundingClientRect();
      const wide = window.innerWidth >= 1024;
      const centre = wide ? box.width / 2 : 22;
      const swing = wide ? 34 : 0;
      const points = stops.map((stop, i) => {
        const pin = stop.querySelector<HTMLElement>("[data-pin]")!.getBoundingClientRect();
        return { x: centre + (i % 2 ? swing : -swing), y: pin.top - box.top + pin.height / 2 };
      });
      stopY = points.map((p) => p.y);
      const all = [{ x: centre, y: 0 }, ...points, { x: centre, y: box.height }];
      const d = all.reduce((path, p, i) => {
        if (!i) return `M${p.x} ${p.y}`;
        const mid = (all[i - 1].y + p.y) / 2;
        return `${path} C${all[i - 1].x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}`;
      }, "");
      svg!.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      paths.forEach((p) => p.setAttribute("d", d));
      total = travelled.getTotalLength();
      travelled.style.strokeDasharray = `${total}`;
      const steps = Math.min(700, Math.ceil(box.height / 8));
      samples = Array.from({ length: steps + 1 }, (_, i) => {
        const length = (total * i) / steps;
        const at = travelled.getPointAtLength(length);
        const ahead = travelled.getPointAtLength(Math.min(total, length + 2));
        const behind = travelled.getPointAtLength(Math.max(0, length - 2));
        const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI - 90;
        return { x: at.x, y: at.y, length, angle };
      });
    }

    function render(progress: number) {
      if (!samples.length) return;
      const y = progress * samples[samples.length - 1].y;
      let low = 0;
      let high = samples.length - 1;
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (samples[middle].y <= y) low = middle;
        else high = middle;
      }
      const a = samples[low];
      const b = samples[high];
      const t = b.y === a.y ? 0 : Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
      const mix = (from: number, to: number) => from + (to - from) * t;
      vehicle!.style.transform = `translate3d(${mix(a.x, b.x)}px, ${y}px, 0) rotate(${mix(a.angle, b.angle)}deg)`;
      travelled.style.strokeDashoffset = `${total - mix(a.length, b.length)}`;
      stops.forEach((stop, i) => stop.toggleAttribute("data-reached", y >= stopY[i] - 90));
    }

    measure();
    vehicle.style.opacity = "1";

    if (reduced) {
      // No motion: the full route is drawn and the car waits at the end.
      render(1);
      const observer = new ResizeObserver(() => {
        measure();
        render(1);
      });
      observer.observe(container);
      return () => observer.disconnect();
    }

    render(0);
    container.dataset.route = "on";

    // GSAP is only downloaded by visitors who open a package.
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const trip = { progress: 0 };
      const tween = gsap.to(trip, {
        progress: 1,
        ease: "none",
        onUpdate: () => render(trip.progress),
        scrollTrigger: { trigger: container, start: "top 62%", end: "bottom 62%", scrub: 0.7 },
      });
      let height = container.offsetHeight;
      let width = container.offsetWidth;
      const observer = new ResizeObserver(() => {
        if (container.offsetHeight === height && container.offsetWidth === width) return;
        height = container.offsetHeight;
        width = container.offsetWidth;
        measure();
        ScrollTrigger.refresh();
        render(trip.progress);
      });
      observer.observe(container);
      cleanup = () => {
        observer.disconnect();
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => {
      disposed = true;
      cleanup();
      delete container.dataset.route;
    };
  }, [days]);

  return (
    <div ref={root} className="relative py-6 lg:py-16">
      <svg ref={road} className="pointer-events-none absolute inset-0 size-full" fill="none" aria-hidden>
        <path className="stroke-brand-200 [stroke-width:14] lg:[stroke-width:30]" strokeLinecap="round" />
        <path data-travelled className="stroke-brand-700 [stroke-width:14] lg:[stroke-width:30]" strokeLinecap="round" />
        <path className="stroke-white [stroke-width:1.5] lg:[stroke-width:2]" strokeDasharray="9 12" />
      </svg>

      <ol className="grid gap-16 lg:gap-8">
        {days.map((day, i) => (
          <li key={day.id} data-stop className="grid items-center gap-x-0 pl-14 lg:grid-cols-[1fr_11rem_1fr] lg:pl-0">
            <span data-pin aria-hidden className="absolute hidden lg:static lg:col-start-2 lg:row-start-1 lg:block lg:h-px" />
            <div className={`lg:row-start-1 ${i % 2 ? "lg:col-start-3" : "lg:col-start-1"}`}>
              {day.imageUrl && (
                <div data-stop-photo className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-brand-100">
                  <Photo src={day.imageUrl} alt="" sizes="(min-width: 1024px) 40vw, 90vw" />
                </div>
              )}
            </div>
            <div className={`mt-6 lg:row-start-1 lg:mt-0 ${i % 2 ? "lg:col-start-1" : "lg:col-start-3"}`}>
              <p className="font-display font-semibold text-brand-700 lg:text-lg">Day {day.dayNumber}</p>
              <h3 className="mt-2 max-w-[15em] text-heading lg:text-[2.125rem] lg:leading-[1.12]">{day.title}</h3>
              <p className="mt-4 max-w-[32em] leading-relaxed text-muted lg:text-lg lg:leading-relaxed">{day.description}</p>
            </div>
          </li>
        ))}
      </ol>

      <div ref={car} className="pointer-events-none absolute top-0 left-0 z-10 opacity-0 will-change-transform" aria-hidden>
        <Car />
      </div>
    </div>
  );
}

/** Seen from above and pointing down the page, the way it travels. */
function Car() {
  return (
    <svg viewBox="0 0 48 84" className="w-7 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_8px_rgb(4_41_46/0.35)] lg:w-12" fill="none">
      <path d="M8 74 2 84M40 74l6 10" className="stroke-brand-200" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <rect x="1.5" y="15" width="6" height="14" rx="2.5" fill="#04292e" />
      <rect x="40.5" y="15" width="6" height="14" rx="2.5" fill="#04292e" />
      <rect x="1.5" y="53" width="6" height="14" rx="2.5" fill="#04292e" />
      <rect x="40.5" y="53" width="6" height="14" rx="2.5" fill="#04292e" />
      <path d="M14 3h20c5 0 8 4 8 9v52c0 9-6 16-18 16S6 73 6 64V12c0-5 3-9 8-9Z" fill="#fff" stroke="#04292e" strokeOpacity=".18" />
      <path d="M11 54c8-4 18-4 26 0l-3 9c-6-2.5-14-2.5-20 0l-3-9Z" fill="#064d55" />
      <path d="M12.5 22c7 3 16 3 23 0L33 14c-5-1.5-13-1.5-18 0l-2.5 8Z" fill="#064d55" />
      <path d="M12.5 25v25c7-3.2 16-3.2 23 0V25c-7 3-16 3-23 0Z" fill="#e8f3f3" />
      <path d="M10 73c1.5 1.800 3 3 5 4M38 73c-1.5 1.800-3 3-5 4" stroke="#ffd98a" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12 4.5h6M30 4.5h6" stroke="#c8453b" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
