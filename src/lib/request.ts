import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";

/** Blocks form posts and scripts on other sites from using an admin's session. */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!origin && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** A keyed hash of the visitor's IP, so limits work without storing the address. */
export async function visitorHash() {
  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0].trim() || list.get("x-real-ip") || "unknown";
  return createHmac("sha256", process.env.APP_SECRET || "development").update(ip).digest("hex").slice(0, 32);
}
