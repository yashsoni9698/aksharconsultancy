"use client";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
const format = (n: number) => Math.round(n).toLocaleString("en-IN", { useGrouping: false });
/**
 * The server sends the final number, so it is right without JavaScript and for search engines.
 * In the browser it counts up each time it scrolls into view, and resets to 0 once it is out of view.
 */
export function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { margin: "0px 0px -15% 0px" });
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    if (!seen) {
      if (ref.current) ref.current.textContent = "0";
      return;
    }
    const controls = animate(0, value, {
      duration: 1,
      ease: "easeOut",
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
