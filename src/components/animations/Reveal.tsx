"use client";

import { m, LazyMotion, domAnimation, useReducedMotion } from "framer-motion";

const ease = [0.22, 0.8, 0.24, 1] as const;

/** A single quiet fade-up. Use on headings and groups, not on every element. With `repeat`, it plays again each time it scrolls into view. */
export function Reveal({ children, className, delay = 0, repeat = false }: { children: React.ReactNode; className?: string; delay?: number; repeat?: boolean }) {
  const still = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        className={className}
        initial={still ? false : { opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: !repeat, margin: "0px 0px -12% 0px" }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}

/** Opens an image from the bottom edge, like a shutter. The parent sets the size. */
export function MaskReveal({ children, className = "", radius = 18 }: { children: React.ReactNode; className?: string; radius?: number }) {
  const still = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        className={className}
        initial={still ? false : "closed"}
        whileInView="open"
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      >
        <m.div
          className="absolute inset-0 overflow-hidden"
          style={{ borderRadius: radius }}
          variants={{
            closed: { clipPath: `inset(100% 0% 0% 0% round ${radius}px)` },
            open: { clipPath: `inset(0% 0% 0% 0% round ${radius}px)` },
          }}
          transition={{ duration: 1.2, ease }}
        >
          <m.div
            className="absolute inset-0"
            variants={{ closed: { scale: 1.12 }, open: { scale: 1 } }}
            transition={{ duration: 1.6, ease }}
          >
            {children}
          </m.div>
        </m.div>
      </m.div>
    </LazyMotion>
  );
}
