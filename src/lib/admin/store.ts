import "server-only";
import type { z } from "zod";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";
import { removeMedia } from "@/lib/storage";
import type { ResourceKey } from "./resources";
import { schemas } from "./schemas";

const byOrder = [{ order: "asc" as const }, { id: "asc" as const }];

/** The few operations every content table shares. */
type Table = {
  findMany(args: object): Promise<Record<string, unknown>[]>;
  findUnique(args: object): Promise<Record<string, unknown> | null>;
  create(args: object): Promise<{ id: string }>;
  update(args: object): Promise<{ id: string }>;
  delete(args: object): Promise<unknown>;
  count(args?: object): Promise<number>;
};

const table = (key: ResourceKey): Table =>
  ({
    packages: db.tourPackage,
    stories: db.visaSuccessImage,
    reviews: db.review,
    team: db.teamMember,
    videos: db.homepageVideo,
    statistics: db.statistic,
    services: db.service,
  })[key] as unknown as Table;

const HAS_SAMPLE = new Set<ResourceKey>(["packages", "stories", "videos"]);

export const listRecords = (key: ResourceKey) =>
  table(key).findMany({ orderBy: key === "services" ? [{ group: "asc" }, ...byOrder] : byOrder });

export const getRecord = (key: ResourceKey, id: string) =>
  table(key).findUnique({
    where: { id },
    ...(key === "packages" && { include: { images: { orderBy: { order: "asc" } }, itinerary: { orderBy: { dayNumber: "asc" } } } }),
  });

export class SaveError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}

export async function saveRecord(key: ResourceKey, id: string | null, input: unknown): Promise<string> {
  const before = id ? await getRecord(key, id) : null;
  if (id && !before) throw new SaveError("This item no longer exists. It may have been deleted in another tab.");

  const values = schemas[key].parse(input);
  // Editing sample content turns it into the company's own.
  const extra = { ...(HAS_SAMPLE.has(key) && { isSample: false }), ...(!id && { order: await nextOrder(key) }) };

  const savedId =
    key === "packages"
      ? await savePackage(id, values as z.output<typeof schemas.packages>, extra)
      : (id
          ? await table(key).update({ where: { id }, data: { ...values, ...extra } })
          : await table(key).create({ data: { ...values, ...extra } })
        ).id;

  if (before) await cleanMedia(collectMedia(before));
  return savedId;
}

async function savePackage(id: string | null, values: z.output<typeof schemas.packages>, extra: object) {
  const { images, itinerary, slug: wanted, ...rest } = values;
  const slug = wanted || slugify(rest.name);
  if (!slug) throw new SaveError("Add a page address using English letters or numbers.", "slug");
  const clash = await db.tourPackage.findUnique({ where: { slug }, select: { id: true } });
  if (clash && clash.id !== id) throw new SaveError("Another package already uses this page address. Choose a different one.", "slug");

  const photos = images.map((image, order) => ({ ...image, order }));
  const days = itinerary.map((day, i) => ({ ...day, dayNumber: i + 1 }));
  const data = { ...rest, slug, ...extra };
  if (!id) return (await db.tourPackage.create({ data: { ...data, images: { create: photos }, itinerary: { create: days } } })).id;

  await db.$transaction([
    db.packageImage.deleteMany({ where: { packageId: id } }),
    db.packageItineraryDay.deleteMany({ where: { packageId: id } }),
    db.tourPackage.update({ where: { id }, data: { ...data, images: { create: photos }, itinerary: { create: days } } }),
  ]);
  return id;
}

export async function deleteRecord(key: ResourceKey, id: string) {
  const before = await getRecord(key, id);
  if (!before) return;
  await table(key).delete({ where: { id } });
  await cleanMedia(collectMedia(before));
}

export async function setFlag(key: ResourceKey, id: string, flag: "isActive" | "isFeatured", value: boolean) {
  if (flag === "isFeatured" && key !== "packages") return;
  await table(key).update({ where: { id }, data: { [flag]: value } });
}

/** Saves a complete new order, so gaps or ties left by older edits cannot build up. */
export async function reorder(key: ResourceKey, id: string, step: -1 | 1) {
  const rows = (await listRecords(key)) as { id: string; group?: string }[];
  const from = rows.findIndex((r) => r.id === id);
  const to = from + step;
  if (from < 0 || !rows[to] || rows[from].group !== rows[to].group) return;
  [rows[from], rows[to]] = [rows[to], rows[from]];
  await db.$transaction(rows.map((row, order) => table(key).update({ where: { id: row.id }, data: { order } })) as never);
}

async function nextOrder(key: ResourceKey) {
  const rows = (await table(key).findMany({ orderBy: { order: "desc" }, take: 1, select: { order: true } })) as { order: number }[];
  return (rows[0]?.order ?? -1) + 1;
}

/** Every uploaded file mentioned anywhere in a record. */
export function collectMedia(value: unknown): string[] {
  if (typeof value === "string") return value.startsWith("/media/") || value.startsWith("https://res.cloudinary.com/") ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(collectMedia);
  if (value && typeof value === "object" && !(value instanceof Date)) return Object.values(value).flatMap(collectMedia);
  return [];
}

/** Deletes files that nothing on the website uses any more. */
export async function cleanMedia(urls: string[]) {
  for (const url of new Set(urls)) {
    const uses = await Promise.all([
      db.homepageVideo.count({ where: { OR: [{ videoUrl: url }, { posterUrl: url }] } }),
      db.visaSuccessImage.count({ where: { imageUrl: url } }),
      db.tourPackage.count({ where: { coverImageUrl: url } }),
      db.packageImage.count({ where: { url } }),
      db.packageItineraryDay.count({ where: { imageUrl: url } }),
      db.teamMember.count({ where: { photoUrl: url } }),
      db.review.count({ where: { photoUrl: url } }),
      db.aboutUsContent.count({ where: { OR: [{ imageUrl: url }, { imageSecondary: url }] } }),
      db.websiteSettings.count({ where: { OR: [{ logoUrl: url }, { logoLightUrl: url }, { faviconUrl: url }, { seoImageUrl: url }] } }),
    ]);
    if (uses.every((n) => n === 0)) await removeMedia(url);
  }
}
