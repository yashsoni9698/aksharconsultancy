import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { can, type Permission } from "@/lib/admin/permissions";
import { db } from "@/lib/db";
import { isHttps } from "@/lib/env";
import { SESSION_COOKIE } from "@/lib/session-cookie";

const SESSION_DAYS = 7;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.adminSession.create({ data: { userId, tokenHash: hashToken(token), expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.delete(SESSION_COOKIE);
}

/** The signed-in admin, or null. Checked against the database on every request. */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { id: true, expiresAt: true, user: { select: { id: true, name: true, email: true, role: true, permissions: true, isActive: true } } },
  });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return null;
  return { ...session.user, sessionId: session.id };
});

/** "SUPER_ADMIN" for super-admin-only work, a section key for that section, or nothing for any signed-in person. */
type Need = Permission | "SUPER_ADMIN";
const allowed = (admin: NonNullable<Awaited<ReturnType<typeof getAdmin>>>, need?: Need) =>
  !need || (need === "SUPER_ADMIN" ? admin.role === "SUPER_ADMIN" : can(admin, need));
/** For pages: sends visitors who are not signed in to the login page, and people without access to the dashboard. */
export async function requireAdminPage(need?: Need) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (!allowed(admin, need)) redirect("/admin/dashboard");
  return admin;
}
/** For server actions and API routes. */
export async function requireAdmin(need?: Need) {
  const admin = await getAdmin();
  if (!admin) throw new AuthError("Your session has ended. Sign in again.");
  if (!allowed(admin, need)) throw new AuthError(need === "SUPER_ADMIN" ? "Only a super admin can do this." : "You do not have access to this section. Ask a super admin.");
  return admin;
}
export class AuthError extends Error {}
