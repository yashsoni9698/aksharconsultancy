import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

/**
 * For a forgotten password, or to add a super admin without the admin panel.
 * Set ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run: npm run admin:password
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12 or more characters) in .env first.");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await db.adminUser.upsert({
    where: { email },
    update: { passwordHash, isActive: true, failedLogins: 0, lockedUntil: null },
    create: { email, passwordHash, name: process.env.ADMIN_NAME || "Administrator", role: "SUPER_ADMIN" },
  });
  await db.adminSession.deleteMany({ where: { userId: user.id } });
  await db.$disconnect();
  console.log(`Password set for ${email}. Remove ADMIN_PASSWORD from .env now.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
