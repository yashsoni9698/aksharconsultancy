import { timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
/**
 * Called by a scheduler every few days. Deletes heartbeat rows older than two
 * hours, then adds a new one, so the database sees writes and stays active.
 */
export async function GET(request: Request) {
  if (!isAuthorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const removed = await db.keepAlive.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - MAX_AGE_MS) } } });
  await db.keepAlive.create({ data: {} });
  return Response.json({ ok: true, removed: removed.count });
}
