import Link from "next/link";
import { Photo } from "@/components/media/Photo";
import type { PackageCardData } from "@/lib/content";
import { formatDuration, formatPlace, formatPrice } from "@/lib/format";

export function PackageCard({ pkg, sizes }: { pkg: PackageCardData; sizes: string }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-brand-100">
        <Photo src={pkg.coverImageUrl} alt={formatPlace(pkg.destination, pkg.country)} sizes={sizes} className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.05]" />
        <div className="absolute inset-0 bg-linear-to-t from-brand-950/75 via-transparent via-55% to-transparent" />
        {pkg.isSample && <SampleTag className="absolute top-4 left-4" />}
        <p className="absolute inset-x-5 bottom-5 text-white">
          <span className="block font-display text-2xl leading-tight font-medium tracking-[-0.03em]">{pkg.country}</span>
          <span className="mt-1 block text-sm text-white/85">{formatDuration(pkg.days, pkg.nights)}</span>
        </p>
      </div>
      <h3 className="mt-5 text-xl leading-snug tracking-[-0.02em]">
        <Link href={`/packages/${pkg.slug}`} draggable={false} className="after:absolute after:inset-0">
          {pkg.name}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed text-muted">{pkg.shortDescription}</p>
      <div className="mt-auto flex items-end justify-between gap-4 pt-5">
        <p className="text-sm text-muted">
          {pkg.priceFrom !== null && "Starting from"}
          <span className="block font-display text-lg font-semibold tracking-tight text-ink">{formatPrice(pkg.priceFrom)}</span>
        </p>
        <span aria-hidden className="rounded-full border border-brand-700/30 px-4.5 py-2.5 text-sm font-medium text-brand-700 transition-colors duration-300 group-hover:border-brand-700 group-hover:bg-brand-700 group-hover:text-white">
          View Details
        </span>
      </div>
    </article>
  );
}

/** Shown on seeded packages until an admin edits them, so example prices are never taken for real ones. */
export function SampleTag({ className = "" }: { className?: string }) {
  return <span className={`rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-brand-800 ${className}`}>Sample package</span>;
}
