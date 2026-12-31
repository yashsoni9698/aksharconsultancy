"use client";
import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import type { Story } from "@/lib/content";
import { rememberStories } from "./ViewAllStories";
/** Equal 3:4 cards showing each whole image. On touch screens it is a swipeable row. */
export function StoriesPreview({ stories }: { stories: Story[] }) {
  return (
    <ul className="-mx-[clamp(1.25rem,4vw,4rem)] flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] [scroll-padding-inline:clamp(1.25rem,4vw,4rem)] lg:mx-0 lg:snap-none lg:gap-4 lg:overflow-visible lg:px-0">
      {stories.map((story) => (
        <li key={story.id} className="w-[72vw] max-w-80 shrink-0 snap-start lg:w-0 lg:max-w-none lg:shrink lg:grow lg:basis-0">
          <Link href={`/visa-success?image=${story.id}`} onClick={rememberStories} scroll className="group relative block aspect-[3/4] overflow-hidden rounded-[18px] bg-brand-100">
            <Photo src={story.imageUrl} alt={story.description || story.title} sizes="(min-width: 1024px) 20vw, 72vw" fit="contain" />
            {(story.title || story.description) && (
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-brand-950/80 to-transparent px-4 pt-14 pb-4 text-white">
                {story.title && <span className="block font-display text-base font-medium">{story.title}</span>}
                {story.description && <span className="block truncate text-sm text-white/85">{story.description}</span>}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
