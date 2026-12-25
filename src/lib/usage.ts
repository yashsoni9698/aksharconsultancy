import "server-only";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { db } from "@/lib/db";
import { cloudinaryConfig } from "@/lib/env";
const MB = 1024 * 1024;
/** Supabase free plan. Change these if the plan changes. */
export const PLAN = {
  name: "Supabase free plan",
  databaseBytes: 500 * MB,
  storageBytes: 1024 * MB,
  maxUploadBytes: 50 * MB,
  compute: "Shared CPU, 500 MB RAM",
};
export type Usage = { used: number | null; limit: number; source: string };
/** Size of the whole database on disk, as Postgres reports it. Works the same on Supabase. */
async function databaseUsage(): Promise<Usage> {
  try {
    const [row] = await db.$queryRaw<{ size: bigint }[]>`SELECT pg_database_size(current_database()) AS size`;
    return { used: Number(row.size), limit: PLAN.databaseBytes, source: "PostgreSQL" };
  } catch (error) {
    console.error("Could not read database size:", error);
    return { used: null, limit: PLAN.databaseBytes, source: "PostgreSQL" };
  }
}
async function folderSize(dir: string): Promise<number> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const sizes = await Promise.all(
    entries.map((e) => {
      const full = path.join(/* turbopackIgnore: true */ dir, e.name);
      return e.isDirectory() ? folderSize(full) : e.isFile() ? stat(full).then((s) => s.size) : 0;
    }),
  );
  return sizes.reduce((a, b) => a + b, 0);
}
// Cloudinary's usage API is rate limited, so the answer is kept for 10 minutes.
let cloudinaryCache: { at: number; bytes: number } | null = null;
/** Uploaded photos and videos: Cloudinary when it is set up, otherwise the upload folder. */
async function storageUsage(): Promise<Usage> {
  const config = cloudinaryConfig();
  if (!config) {
    const dir = path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "./storage/uploads");
    return { used: await folderSize(dir), limit: PLAN.storageBytes, source: "Upload folder on the server" };
  }
  try {
    if (!cloudinaryCache || Date.now() - cloudinaryCache.at > 10 * 60_000) {
      cloudinary.config({ cloud_name: config.cloudName, api_key: config.apiKey, api_secret: config.apiSecret, secure: true });
      const usage = await cloudinary.api.usage();
      cloudinaryCache = { at: Date.now(), bytes: Number(usage.storage?.usage ?? 0) };
    }
    return { used: cloudinaryCache.bytes, limit: PLAN.storageBytes, source: "Cloudinary account" };
  } catch (error) {
    console.error("Could not read Cloudinary usage:", error);
    return { used: null, limit: PLAN.storageBytes, source: "Cloudinary account" };
  }
}
export async function getUsage() {
  const [database, storage] = await Promise.all([databaseUsage(), storageUsage()]);
  return { database, storage };
}
export function formatBytes(bytes: number) {
  if (bytes < MB) return `${(bytes / 1024).toFixed(0)} KB`;
  const trim = (n: number, digits: number) => String(Number(n.toFixed(digits)));
  if (bytes < 1024 * MB) return `${trim(bytes / MB, 1)} MB`;
  return `${trim(bytes / 1024 / MB, 2)} GB`;
}
