"use client";
import { useEffect } from "react";

const RED = "#E03050";
const TEAL = "#58a9ae";
const PARTICLES = 8;

/** A small ring and burst where the mouse clicks. Skipped on touch screens and for reduced motion. */
export function ClickEffect() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:100;overflow:hidden";
    document.body.appendChild(layer);

    const spawn = (x: number, y: number) => {
      const ring = document.createElement("span");
      ring.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:2px solid ${RED};will-change:transform,opacity`;
      layer.appendChild(ring);
      const ringAnimation = ring.animate(
        [
          { transform: "scale(0.4)", opacity: 0.9 },
          { transform: "scale(3.6)", opacity: 0 },
        ],
        { duration: 650, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)" },
      );
      ringAnimation.onfinish = () => ring.remove();

      for (let i = 0; i < PARTICLES; i++) {
        const angle = (Math.PI * 2 * i) / PARTICLES + Math.random() * 0.4;
        const distance = 26 + Math.random() * 16;
        const dot = document.createElement("span");
        dot.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:${i % 2 ? RED : TEAL};will-change:transform,opacity`;
        layer.appendChild(dot);
        const animation = dot.animate(
          [
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
            { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0.2)`, opacity: 0 },
          ],
          { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
        animation.onfinish = () => dot.remove();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      spawn(event.clientX, event.clientY);
    };
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      layer.remove();
    };
  }, []);
  return null;
}
