"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Photo } from "@/components/media/Photo";
import { SliderArrows } from "@/components/ui/SliderArrows";
import { useSlider } from "@/components/ui/useSlider";
import type { ReviewData } from "@/lib/content";
import { Reveal } from "@/components/animations/Reveal";
import { REVIEW_CATEGORIES, reviewCategoryLabel } from "@/lib/review-categories";

export function ReviewSlider({ reviews: all, filterable = false }: { reviews: ReviewData[]; filterable?: boolean }) {
  const [category, setCategory] = useState("ALL");
  const tabs = REVIEW_CATEGORIES.filter((c) => all.some((r) => r.category === c.value));
  const reviews = category === "ALL" ? all : all.filter((r) => r.category === category);
  const { ref, api, edges } = useSlider({ align: "start", containScroll: "trimSnaps", duration: 34 });
  useEffect(() => {
    api?.reInit();
    api?.scrollTo(0, true);
  }, [api, category]);
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Client reviews">
      <Reveal className="flex flex-wrap items-end justify-between gap-7">
        <div className="max-w-3xl">
          <h2 className="text-title">Stories From Our Happy Travellers</h2>
          <p className="mt-5 text-lead text-muted">Real experiences. Genuine trust. Journeys worth remembering.</p>
        </div>
        <SliderArrows api={api} edges={edges} label="reviews" />
      </Reveal>
      {filterable && tabs.length > 1 && (
        <div role="group" aria-label="Filter reviews by type" className="mt-8 flex flex-wrap gap-2">
          {[{ value: "ALL", label: "All" }, ...tabs].map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setCategory(t.value)}
              aria-pressed={category === t.value}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${category === t.value ? "border-brand-700 bg-brand-700 text-white" : "border-line bg-white hover:border-brand-700"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div ref={ref} className="mt-12 cursor-grab overflow-hidden active:cursor-grabbing lg:mt-16">
        <ul className="flex touch-pan-y gap-5 lg:gap-7">
          {reviews.map((review) => (
            <li key={review.id} className="flex w-full shrink-0 select-none md:w-[calc(50%-0.875rem)]">
              <figure className="flex w-full flex-col rounded-[18px] bg-white p-7 sm:p-10">
                <p className="flex gap-1 text-brand-700" role="img" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="size-4.5" strokeWidth={1.5} fill={n <= review.rating ? "currentColor" : "none"} />
                  ))}
                </p>
                {reviewCategoryLabel(review.category) && review.category !== "OTHER" && (
                  <p className="mt-4 text-sm text-muted">{reviewCategoryLabel(review.category)}</p>
                )}
                <blockquote className="mt-6 mb-9 font-display text-lg leading-relaxed tracking-[-0.01em] sm:text-[1.375rem]">{review.description}</blockquote>
                <figcaption className="mt-auto flex items-center gap-4">
                  {review.photoUrl && (
                    <span className="relative size-13 shrink-0 overflow-hidden rounded-full bg-brand-100">
                      <Photo src={review.photoUrl} alt="" sizes="52px" />
                    </span>
                  )}
                  <span>
                    <span className="block font-semibold">{review.name}</span>
                    {review.location && <span className="block text-sm text-muted">{review.location}</span>}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
