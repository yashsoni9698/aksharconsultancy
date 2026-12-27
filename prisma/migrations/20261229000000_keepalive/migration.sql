-- Heartbeat rows that keep a free Supabase project from being paused.
CREATE TABLE "KeepAlive" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KeepAlive_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "KeepAlive_createdAt_idx" ON "KeepAlive"("createdAt");
