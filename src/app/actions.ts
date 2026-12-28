"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { enquiryMail, sendMail } from "@/lib/email";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { visitorHash } from "@/lib/request";
const requestSchema = enquirySchema.extend({
  packageId: z.string().max(40).optional(),
  website: z.string().optional(),
});
type Result = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> };
/**
 * Spam limit kept in memory only, so no enquiry or visitor data is stored anywhere.
 * It resets when the server restarts, and each server instance counts on its own.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 6;
const recent = new Map<string, number[]>();
function tooMany(key: string) {
  const now = Date.now();
  for (const [k, times] of recent) if (times.every((t) => now - t > WINDOW_MS)) recent.delete(k);
  const times = (recent.get(key) ?? []).filter((t) => now - t <= WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(key, [...times, now]);
  return false;
}
/** Emails the enquiry to the business inbox. Nothing is saved, so a failed email is reported to the visitor. */
export async function submitEnquiry(input: z.input<typeof requestSchema>): Promise<Result> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields and try again.", fieldErrors: fieldErrors(parsed.error) };
  const { packageId, website, ...fields } = parsed.data;
  if (website) return { ok: true }; // A bot filled the hidden field. Give it nothing to learn from.
  if (tooMany(await visitorHash())) return { ok: false, error: "You have sent several enquiries in a short time. Wait ten minutes, or call us." };
  // Take the package name from the database, not from the browser.
  const pkg = packageId ? await db.tourPackage.findUnique({ where: { id: packageId }, select: { name: true } }) : null;
  const settings = await db.websiteSettings.findUniqueOrThrow({ where: { id: 1 }, select: { enquiryEmail: true } });
  const status = await sendMail({ to: settings.enquiryEmail.split(/[,;\s]+/).filter(Boolean), replyTo: fields.email, ...enquiryMail({ ...fields, packageName: pkg?.name ?? "" }) });
  if (status !== "SENT") return { ok: false, error: "Your enquiry could not be emailed right now. Please use Send via WhatsApp, or call us." };
  return { ok: true };
}
