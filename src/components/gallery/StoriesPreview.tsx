"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/media/Photo";
import type { Story } from "@/lib/content";
import { rememberStories } from "./ViewAllStories";

/** Five equal panels; the one in focus opens up. On touch screens it is a swipeable row. */
export function StoriesPreview({ stories }: { stories: Story[] }) {
  const [active, setActive] = useState(0);
  return (
    <ul className="-mx-[clamp(1.25rem,4vw,4rem)] flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] [scroll-padding-inline:clamp(1.25rem,4vw,4rem)] lg:mx-0 lg:h-[33rem] lg:snap-none lg:overflow-visible lg:px-0">
      {stories.map((story, i) => (
        <li
          key={story.id}
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          className="w-[72vw] max-w-80 shrink-0 snap-start transition-[flex-grow] duration-[900ms] ease-soft lg:w-0 lg:max-w-none lg:shrink lg:basis-0"
          style={{ flexGrow: active === i ? 3.1 : 1 }}
        >
          <Link href={`/visa-success?image=${story.id}`} onClick={rememberStories} scroll className="group relative block aspect-[3/4] overflow-hidden rounded-[18px] bg-brand-100 lg:aspect-auto lg:h-full">
            {/* A fixed-width layer keeps the photo steady while the panel opens. */}
            <span className="absolute inset-0 lg:right-auto lg:left-1/2 lg:w-[36rem] lg:-translate-x-1/2">
              <Photo src={story.imageUrl} alt={story.description || story.title} sizes="(min-width: 1024px) 576px, 72vw" fit="contain" className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.04]" />
            </span>
            {(story.title || story.description) && <span className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-950/80 to-transparent px-6 pt-20 pb-5 text-white transition-opacity duration-500 lg:whitespace-nowrap ${active === i ? "" : "lg:opacity-0"}`}>
              {story.title && <span className="block font-display text-lg font-medium">{story.title}</span>}
              {story.description && <span className="block truncate text-sm text-white/85">{story.description}</span>}
            </span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
