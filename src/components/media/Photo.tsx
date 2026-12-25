"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

function unsplash({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "max");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 72));
  return url.href;
}

const cloudinary = ({ src, width }: ImageLoaderProps) =>
  src.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${width}/`);

type PhotoProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  /** Set for the one image that fills the top of the page. */
  priority?: boolean;
  fit?: "cover" | "contain";
  position?: string;
};

/** Fills its parent, which must be positioned and sized. Shows a brand tint until loaded or if missing. */
export function Photo({ src, alt, sizes, className = "", priority, fit = "cover", position }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span role="img" aria-label={alt} className="absolute inset-0 bg-linear-to-br from-brand-600 to-brand-900" />;

  const loader = src.startsWith("https://images.unsplash.com/")
    ? unsplash
    : src.startsWith("https://res.cloudinary.com/")
      ? cloudinary
      : undefined;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loader={loader}
      unoptimized={!loader && !src.startsWith("/")}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
      className={`${fit === "cover" ? "object-cover" : "object-contain"} ${className}`}
      style={position ? { objectPosition: position } : undefined}
    />
  );
}
