-- Replace Owner/Editor with Super admin/Admin plus per-person section access.
ALTER TABLE "AdminUser" ADD COLUMN "permissions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Keep what existing people could already open.
UPDATE "AdminUser" SET "permissions" = ARRAY['enquiries','packages','stories','reviews','team','services','videos','statistics','about','settings']
WHERE "role" = 'OWNER';
UPDATE "AdminUser" SET "permissions" = ARRAY['enquiries','packages','stories','reviews','team','services','videos','statistics','about']
WHERE "role" = 'EDITOR';

CREATE TYPE "AdminRole_new" AS ENUM ('SUPER_ADMIN', 'ADMIN');
ALTER TABLE "AdminUser" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "AdminUser" ALTER COLUMN "role" TYPE "AdminRole_new"
  USING (CASE WHEN "role"::text = 'SUPER_ADMIN' THEN 'SUPER_ADMIN' ELSE 'ADMIN' END)::"AdminRole_new";
DROP TYPE "AdminRole";
ALTER TYPE "AdminRole_new" RENAME TO "AdminRole";
ALTER TABLE "AdminUser" ALTER COLUMN "role" SET DEFAULT 'ADMIN';
