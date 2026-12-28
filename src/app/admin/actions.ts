"use server";

import bcrypt from "bcryptjs";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { PERMISSION_KEYS } from "@/lib/admin/permissions";
import { isResource } from "@/lib/admin/resources";
import { aboutSchema, passwordSchema, settingsSchema, socialPlatforms } from "@/lib/admin/schemas";
import { cleanMedia, collectMedia, deleteRecord, reorder, SaveError, saveRecord, setFlag } from "@/lib/admin/store";
import { AuthError, createSession, endSession, requireAdmin } from "@/lib/auth";
import { CONTENT_TAG } from "@/lib/content";
import { db } from "@/lib/db";
import { fieldErrors } from "@/lib/enquiry";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Turns expected problems into messages. Anything else is logged and kept private. */
async function run(work: () => Promise<string | void>): Promise<ActionResult> {
  try {
    const id = await work();
    updateTag(CONTENT_TAG);
    return { ok: true, id: id || undefined };
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, error: "Some fields need attention.", fieldErrors: fieldErrors(error) };
    if (error instanceof SaveError) return { ok: false, error: error.message, fieldErrors: error.field ? { [error.field]: error.message } : undefined };
    if (error instanceof AuthError) return { ok: false, error: error.message };
    console.error("Admin action failed:", error);
    return { ok: false, error: "This could not be saved. Try again in a moment." };
  }
}

const idSchema = z.string().min(1).max(40);
const resourceKey = (key: string) => {
  if (!isResource(key)) throw new SaveError("Unknown content type.");
  return key;
};

// Content --------------------------------------------------------------------

export async function saveContent(resource: string, id: string | null, input: unknown) {
  return run(async () => {
    await requireAdmin(resourceKey(resource));
    return saveRecord(resourceKey(resource), id && idSchema.parse(id), input);
  });
}

export async function deleteContent(resource: string, id: string) {
  return run(async () => {
    await requireAdmin(resourceKey(resource));
    await deleteRecord(resourceKey(resource), idSchema.parse(id));
  });
}

export async function toggleContent(resource: string, id: string, flag: "isActive" | "isFeatured", value: boolean) {
  return run(async () => {
    await requireAdmin(resourceKey(resource));
    await setFlag(resourceKey(resource), idSchema.parse(id), z.enum(["isActive", "isFeatured"]).parse(flag), z.boolean().parse(value));
  });
}

export async function moveContent(resource: string, id: string, step: -1 | 1) {
  return run(async () => {
    await requireAdmin(resourceKey(resource));
    await reorder(resourceKey(resource), idSchema.parse(id), step === 1 ? 1 : -1);
  });
}

export async function saveAbout(input: unknown) {
  return run(async () => {
    await requireAdmin("about");
    const data = aboutSchema.parse(input);
    const before = await db.aboutUsContent.findUnique({ where: { id: 1 } });
    await db.aboutUsContent.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
    await cleanMedia(collectMedia(before));
  });
}

export async function saveSettings(input: unknown) {
  return run(async () => {
    await requireAdmin("settings");
    const values = settingsSchema.parse(input);
    const { facebook, instagram, youtube, linkedin, x, ...data } = values;
    const links = { facebook, instagram, youtube, linkedin, x };
    const before = await db.websiteSettings.findUnique({ where: { id: 1 } });
    await db.$transaction([
      db.websiteSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } }),
      ...socialPlatforms.map((platform, order) =>
        db.socialMediaLink.upsert({ where: { platform }, update: { url: links[platform], order }, create: { platform, url: links[platform], order } }),
      ),
    ]);
    await cleanMedia(collectMedia(before));
  });
}

// Accounts -------------------------------------------------------------------

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
// Compared against when no account matches, so timing does not reveal which emails exist.
const DUMMY_HASH = "$2b$12$Uq3jMf75kOAdHXgCMlA9xOA.1HjVx2YcqAYUuFhstUIrVrZWJUIWS";

export async function signIn(_previous: { error: string } | null, form: FormData): Promise<{ error: string } | null> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const wrong = { error: "That email and password do not match. After five tries, sign-in pauses for 15 minutes." };
  if (!email || !password || password.length > 200) return wrong;

  try {
    const user = await db.adminUser.findUnique({ where: { email } });
    const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !user.isActive) return wrong;
    if (user.lockedUntil && user.lockedUntil > new Date()) return wrong;

    if (!matches) {
      const { failedLogins } = await db.adminUser.update({ where: { id: user.id }, data: { failedLogins: { increment: 1 } }, select: { failedLogins: true } });
      if (failedLogins >= MAX_ATTEMPTS) {
        await db.adminUser.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } });
      }
      return wrong;
    }

    await db.adminUser.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
    await createSession(user.id);
  } catch (error) {
    console.error("Sign-in failed:", error);
    return { error: "Sign-in is not available right now. Please try again in a minute." };
  }
  redirect("/admin/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

export async function changePassword(input: { current: string; next: string }) {
  return run(async () => {
    const admin = await requireAdmin();
    const { current, next } = z.object({ current: z.string().max(200), next: passwordSchema }).parse(input);
    const user = await db.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
    if (!(await bcrypt.compare(current, user.passwordHash))) throw new SaveError("Your current password is not correct.", "current");
    await db.adminUser.update({ where: { id: admin.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
    // Sign out everywhere else.
    await db.adminSession.deleteMany({ where: { userId: admin.id, id: { not: admin.sessionId } } });
  });
}

const accessSchema = z.object({
  isSuperAdmin: z.boolean(),
  permissions: z.array(z.enum(PERMISSION_KEYS)).max(PERMISSION_KEYS.length),
});
/** Super admins have every permission, so their list is stored empty. */
const accessData = ({ isSuperAdmin, permissions }: z.infer<typeof accessSchema>) => ({
  role: isSuperAdmin ? ("SUPER_ADMIN" as const) : ("ADMIN" as const),
  permissions: isSuperAdmin ? [] : [...new Set(permissions)],
});
export async function addAdmin(input: unknown) {
  return run(async () => {
    await requireAdmin("SUPER_ADMIN");
    const data = accessSchema
      .extend({
        name: z.string().trim().min(1, "Name is required").max(100),
        email: z.email("Enter a valid email address").transform((e) => e.toLowerCase()),
        password: passwordSchema,
      })
      .parse(input);
    if (await db.adminUser.findUnique({ where: { email: data.email } })) throw new SaveError("An account with this email already exists.", "email");
    await db.adminUser.create({ data: { name: data.name, email: data.email, ...accessData(data), passwordHash: await bcrypt.hash(data.password, 12) } });
  });
}
export async function updateAdminAccess(id: string, input: unknown) {
  return run(async () => {
    const admin = await requireAdmin("SUPER_ADMIN");
    const access = accessSchema.parse(input);
    if (id === admin.id && !access.isSuperAdmin) throw new SaveError("You cannot remove your own super admin access.");
    await db.adminUser.update({ where: { id: idSchema.parse(id) }, data: accessData(access) });
  });
}
export async function removeAdmin(id: string) {
  return run(async () => {
    const admin = await requireAdmin("SUPER_ADMIN");
    if (id === admin.id) throw new SaveError("You cannot remove your own account.");
    await db.adminUser.deleteMany({ where: { id: idSchema.parse(id) } });
  });
}
