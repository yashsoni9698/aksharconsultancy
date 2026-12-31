"use client";

import { useCallback, useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { Photo } from "@/components/media/Photo";
import type { Story } from "@/lib/content";
import { Lightbox } from "./Lightbox";

export function StoriesGrid({ stories, openId }: { stories: Story[]; openId?: string }) {
  const [index, setIndex] = useState<number | null>(() => {
    const found = stories.findIndex((s) => s.id === openId);
    return found < 0 ? null : found;
  });
  const change = useCallback((next: number | null) => {
    setIndex(next);
    // Drop ?image= once closed, so a refresh shows the gallery.
    if (next === null && window.location.search) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-7">
        {stories.map((story, i) => (
          <li key={story.id}>
            <Reveal delay={(i % 3) * 0.07}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`Open image: ${story.description || story.title}`} className="group block w-full text-left">
                <span className="relative block aspect-[3/4] overflow-hidden rounded-[18px] bg-brand-100">
                  <Photo src={story.imageUrl} alt="" sizes="(min-width: 1024px) 33vw, 50vw" fit="contain" className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.05]" />
                </span>
                {story.title && <span className="mt-4 block font-display font-medium sm:text-lg">{story.title}</span>}
                {story.description && <span className="mt-0.5 block text-sm text-muted sm:text-[0.9375rem]">{story.description}</span>}
              </button>
            </Reveal>
          </li>
        ))}
      </ul>
      <Lightbox images={stories.map((s) => ({ id: s.id, url: s.imageUrl, title: s.title, description: s.description }))} index={index} onChange={change} />
    </>
  );
}
