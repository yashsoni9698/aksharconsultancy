"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/Button";

/**
 * Marks the homepage's own history entry with this section before leaving, so the
 * browser's Back button returns here, even after a full page reload.
 */
export function rememberStories() {
  if (window.location.pathname === "/") window.history.replaceState(null, "", "/#visa-success-stories");
}

/**
 * After a full page load, some mobile browsers restore a wrong scroll position on top
 * of the link to this section. This puts the section back, unless the visitor has
 * already started to scroll.
 */
function useReturnToStories() {
  useEffect(() => {
    if (window.location.hash !== "#visa-success-stories") return;
    let done = false;
    const stop = () => {
      done = true;
    };
    const settle = () => {
      if (!done) document.getElementById("visa-success-stories")?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((name) => window.addEventListener(name, stop, { passive: true, once: true }));
    window.addEventListener("load", settle);
    settle();
    const timers = [100, 350, 800].map((ms) => setTimeout(settle, ms));
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("load", settle);
      events.forEach((name) => window.removeEventListener(name, stop));
    };
  }, []);
}

export function ViewAllStories() {
  useReturnToStories();
  return (
    <ButtonLink href="/visa-success" look="outline" onClick={rememberStories}>
      View All Success Stories
    </ButtonLink>
  );
}
