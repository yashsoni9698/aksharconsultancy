import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

/** Every public query carries this tag. Admin saves expire it, so edits show at once. */
export const CONTENT_TAG = "content";

/**
 * Next keeps cached data on disk but forgets which tags have expired when the server
 * restarts, which could bring old content back. A key per start avoids that. Vercel
 * shares its cache between instances and remembers expired tags, so it needs no key.
 */
const cacheKey = process.env.VERCEL ? "shared" : String(Date.now());

function cached<Args extends unknown[], Result>(key: string, query: (...args: Args) => Promise<Result>) {
  return cache(unstable_cache(query, [key, cacheKey], { tags: [CONTENT_TAG], revalidate: 300 }));
}

const active = { isActive: true };
const byOrder = [{ order: "asc" as const }, { id: "asc" as const }];

export const getSettings = cached("settings", async () => {
  const settings = await db.websiteSettings.findUnique({ where: { id: 1 } });
  if (!settings) throw new Error("Website settings are missing. Run: npm run db:seed");
  return settings;
});

export const getSocialLinks = cached("social", () =>
  db.socialMediaLink.findMany({ where: { url: { not: "" } }, orderBy: byOrder }),
);

export const getVideos = cached("videos", () => db.homepageVideo.findMany({ where: active, orderBy: byOrder }));

export const getStatistics = cached("statistics", () => db.statistic.findMany({ where: active, orderBy: byOrder }));

export const getServices = cached("services", () => db.service.findMany({ where: active, orderBy: byOrder }));

export const getStories = cached("stories", (take?: number) =>
  db.visaSuccessImage.findMany({ where: active, orderBy: byOrder, take }),
);

export const getReviews = cached("reviews", () => db.review.findMany({ where: active, orderBy: byOrder }));

export const getTeam = cached("team", () => db.teamMember.findMany({ where: active, orderBy: byOrder }));

export const getAbout = cached("about", async () => {
  const about = await db.aboutUsContent.findUnique({ where: { id: 1 } });
  if (!about) throw new Error("About Us content is missing. Run: npm run db:seed");
  return about;
});

const cardFields = {
  id: true,
  slug: true,
  name: true,
  destination: true,
  country: true,
  days: true,
  nights: true,
  priceFrom: true,
  shortDescription: true,
  coverImageUrl: true,
  isSample: true,
} as const;

/** Featured packages first, then the admin's own order. */
export const getPackages = cached("packages", () =>
  db.tourPackage.findMany({ where: active, orderBy: [{ isFeatured: "desc" }, ...byOrder], select: cardFields }),
);

export const getPackage = cached("package", (slug: string) =>
  db.tourPackage.findFirst({
    where: { slug, isActive: true },
    include: { images: { orderBy: { order: "asc" } }, itinerary: { orderBy: { dayNumber: "asc" } } },
  }),
);

export type PackageCardData = Awaited<ReturnType<typeof getPackages>>[number];
export type PackageDetail = NonNullable<Awaited<ReturnType<typeof getPackage>>>;
export type Settings = Awaited<ReturnType<typeof getSettings>>;
export type Story = Awaited<ReturnType<typeof getStories>>[number];
export type ReviewData = Awaited<ReturnType<typeof getReviews>>[number];
export type Member = Awaited<ReturnType<typeof getTeam>>[number];
export type Video = Awaited<ReturnType<typeof getVideos>>[number];
