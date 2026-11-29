-- What the disciple portal offers when a disciple reports: which lesson
-- series (on by default, so nothing changes until an admin turns one off)
-- and whether a custom lesson is allowed (a row in "AppSetting").
ALTER TABLE "LessonSeries" ADD COLUMN IF NOT EXISTS "showInPortal" BOOLEAN NOT NULL DEFAULT true;

-- Church-wide settings an admin changes, one row per key.
CREATE TABLE IF NOT EXISTS "AppSetting" (
  "key" TEXT PRIMARY KEY,
  "value" JSONB NOT NULL,
  "updatedById" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
