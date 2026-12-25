"use client";

import type { EmblaOptionsType } from "embla-carousel";
import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";

export function useSlider(options: EmblaOptionsType) {
  const [ref, api] = useEmblaCarousel(options);
  const [edges, setEdges] = useState({ prev: false, next: true });

  useEffect(() => {
    if (!api) return;
    const update = () => setEdges({ prev: api.canScrollPrev(), next: api.canScrollNext() });
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return { ref, api, edges };
}
