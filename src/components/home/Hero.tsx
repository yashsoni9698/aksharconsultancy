"use client";

import { LazyMotion, domAnimation, m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import type { Video } from "@/lib/content";

type Slide = Pick<Video, "id" | "title" | "description" | "headline" | "heroText" | "videoUrl" | "posterUrl" | "durationSeconds">;
type Connection = { saveData?: boolean; effectiveType?: string };

export function Hero({ slides, name, headline, text }: { slides: Slide[]; name: string; headline: string; text: string }) {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [away, setAway] = useState(false);
  // Posters render first. Videos are added after load, and never on slow or data-saving connections.
  const [playVideos, setPlayVideos] = useState(false);
  const still = useReducedMotion();
  const running = !paused && !away && !still && slides.length > 1;

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    if (still || connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "")) return;
    const start = () => setPlayVideos(true);
    if (document.readyState === "complete") {
      const timer = setTimeout(start, 50);
      return () => clearTimeout(timer);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [still]);

  // Stop work while the hero is off screen or the tab is hidden.
  useEffect(() => {
    let visible = true;
    const update = () => setAway(!visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    if (section.current) observer.observe(section.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const next = useCallback(() => setCurrent((n) => (n + 1) % slides.length), [slides.length]);

  // Plain scroll distance, so the hero is exactly full-bleed at the top of the page.
  const { scrollY } = useScroll();
  const clipPath = useTransform(scrollY, [0, 640], ["inset(0% 0% 0% 0% round 0px)", "inset(0% 3.5% 5% 3.5% round 32px)"]);
  const contentY = useTransform(scrollY, [0, 800], [0, -90]);
  const contentOpacity = useTransform(scrollY, [60, 480], [1, 0]);

  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={section} className="on-dark relative h-svh min-h-[40rem] bg-white text-white" aria-label="Introduction">
        <m.div className="absolute inset-0 overflow-hidden bg-brand-900" style={still ? undefined : { clipPath }}>
          {slides.map((slide, i) => (
            <SlideMedia
              key={slide.id}
              slide={slide}
              first={i === 0}
              active={i === current}
              load={playVideos && (i === current || i === (current + 1) % slides.length)}
              playing={i === current && !paused && !away}
            />
          ))}
          <div className="absolute inset-0 bg-brand-950/[0.28]" />
          <div className="absolute inset-0 bg-brand-800/10" />
          <div className="absolute inset-0 bg-linear-to-t from-brand-950/80 via-brand-950/15 to-brand-950/40" />
          <div className="absolute inset-0 bg-linear-to-r from-brand-950/50 to-transparent to-65%" />
        </m.div>

        <m.div className="wrap relative flex h-full flex-col pb-7 lg:pb-9" style={still ? undefined : { y: contentY, opacity: contentOpacity }}>
          <div className="flex flex-1 flex-col justify-center pt-20">
          <p key={`label-${current}`} className="animate-rise font-display text-sm font-medium tracking-[0.14em] uppercase">{name}</p>
          <h1 key={`headline-${current}`} className="animate-rise mt-5 max-w-[12.5em] text-display" style={{ animationDelay: "90ms" }}>
            {slides[current]?.headline || headline}
          </h1>
          <p key={`text-${current}`} className="animate-rise mt-6 max-w-[34em] text-lead text-white/88" style={{ animationDelay: "180ms" }}>
            {slides[current]?.heroText || text}
          </p>
          <div className="animate-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "270ms" }}>
            <ButtonLink href="/packages" look="light">Explore Destinations</ButtonLink>
            <ButtonLink href="/contact" look="glass">Talk to Our Experts</ButtonLink>
          </div>
          </div>

          <div className="flex items-end gap-5 lg:gap-8">
            <ul className="grid flex-1 auto-cols-fr grid-flow-col gap-3 lg:gap-6" aria-label="Background videos">
              {slides.map((slide, i) => (
                <li key={slide.id}>
                  <button type="button" onClick={() => setCurrent(i)} aria-label={`Show ${slide.title}`} aria-current={i === current} className="group block w-full py-3 text-left">
                    <span className="block h-0.5 overflow-hidden rounded-full bg-white/30">
                      <span
                        key={`${current}-${i}`}
                        className="block h-full origin-left bg-white"
                        style={
                          i === current
                            ? slides.length > 1 && !still
                              ? { animation: `chapter ${slide.durationSeconds}s linear forwards`, animationPlayState: running ? "running" : "paused" }
                              : undefined
                            : { transform: `scaleX(${i < current ? 1 : 0})` }
                        }
                        onAnimationEnd={i === current && !still ? next : undefined}
                      />
                    </span>
                    <span className={`mt-3 hidden text-sm transition-opacity duration-500 md:block ${i === current ? "" : "opacity-65 group-hover:opacity-100"}`}>
                      {slide.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {!still && slides.length > 0 && (
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play background video" : "Pause background video"} className="grid size-11 shrink-0 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/15">
                {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
            )}
            <a href="#enquiry" aria-label="Scroll down" className="grid h-11 w-6 shrink-0 place-items-center">
              <span className="relative block h-11 w-px overflow-hidden bg-white/30">
                <span className="absolute inset-0 bg-white" style={{ animation: "scroll-cue 2.4s var(--ease-soft) infinite" }} />
              </span>
            </a>
          </div>
        </m.div>
      </section>
    </LazyMotion>
  );
}

/** Cloudinary can send a smaller file than the one uploaded. Other links are used as they are. */
const videoSource = (url: string) =>
  url.startsWith("https://res.cloudinary.com/") ? url.replace("/video/upload/", "/video/upload/q_auto,c_limit,w_1600/") : url;

type MediaProps = { slide: Slide; first: boolean; active: boolean; load: boolean; playing: boolean };

function SlideMedia({ slide, first, active, load, playing }: MediaProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [everLoaded, setEverLoaded] = useState(false);
  if (load && !everLoaded) setEverLoaded(true);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing) {
      el.playbackRate = 0.8;
      el.play().catch(() => {}); // Blocked autoplay simply leaves the poster in place.
      return;
    }
    // Keep moving until the crossfade has finished.
    const timer = setTimeout(() => el.pause(), 1600);
    return () => clearTimeout(timer);
  }, [playing, everLoaded]);

  return (
    <div className="absolute inset-0 transition-opacity duration-[1500ms] ease-in-out" style={{ opacity: active ? 1 : 0 }} aria-hidden>
      <div className="absolute inset-0" style={active ? { animation: "drift 16s ease-out both" } : undefined}>
        {slide.posterUrl && (first || everLoaded || active) && <Photo src={slide.posterUrl} alt="" sizes="100vw" priority={first} />}
      </div>
      {everLoaded && (
        <video
          ref={video}
          src={videoSource(slide.videoUrl)}
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onCanPlay={() => setReady(true)}
          className="absolute inset-0 size-full object-cover transition-opacity duration-1000"
          style={{ opacity: ready ? 1 : 0 }}
        />
      )}
    </div>
  );
}
