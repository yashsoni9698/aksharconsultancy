-- Each homepage video can carry its own hero headline and paragraph.
ALTER TABLE "HomepageVideo" ADD COLUMN "headline" TEXT NOT NULL DEFAULT '';
ALTER TABLE "HomepageVideo" ADD COLUMN "heroText" TEXT NOT NULL DEFAULT '';
