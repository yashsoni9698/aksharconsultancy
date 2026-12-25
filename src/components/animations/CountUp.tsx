"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

const format = (n: number) => Math.round(n).toLocaleString("en-IN", { useGrouping: false });

/** The server sends the final number, so it is right without JavaScript and for search engines. */
export function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const still = useReducedMotion();

  useEffect(() => {
    if (!still && ref.current && ref.current.getBoundingClientRect().top > window.innerHeight) ref.current.textContent = "0";
  }, [still]);

  useEffect(() => {
    if (!seen || still) return;
    const controls = animate(0, value, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = format(n);
      },
    });
    return () => controls.stop();
  }, [seen, still, value]);

  return (
    <span>
      <span className="sr-only">
        {format(value)}
        {suffix}
      </span>
      <span aria-hidden>
        <span ref={ref}>{format(value)}</span>
        {suffix}
      </span>
    </span>
  );
}
