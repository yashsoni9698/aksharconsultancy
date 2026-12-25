import type { EmblaCarouselType } from "embla-carousel";
import { ArrowLeft, ArrowRight } from "lucide-react";

type Props = { api?: EmblaCarouselType; edges: { prev: boolean; next: boolean }; label: string };

export function SliderArrows({ api, edges, label }: Props) {
  if (!edges.prev && !edges.next) return null;
  const style = "grid size-13 place-items-center rounded-full border border-brand-700/30 text-brand-700 transition-colors duration-300 hover:bg-brand-700 hover:text-white disabled:pointer-events-none disabled:opacity-35";
  return (
    <div className="flex gap-2.5">
      <button type="button" className={style} disabled={!edges.prev} onClick={() => api?.scrollPrev()} aria-label={`Previous ${label}`}>
        <ArrowLeft className="size-5" strokeWidth={1.6} />
      </button>
      <button type="button" className={style} disabled={!edges.next} onClick={() => api?.scrollNext()} aria-label={`Next ${label}`}>
        <ArrowRight className="size-5" strokeWidth={1.6} />
      </button>
    </div>
  );
}
