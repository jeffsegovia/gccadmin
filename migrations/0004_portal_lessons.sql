-- What a disciple's portal offers when they report, chosen by their leader
-- in the portal sheet. "lessonSeriesIds" NULL means every series (also
-- ones added later), so a portal starts with everything on, as before.
ALTER TABLE "DisciplePortalLink" ADD COLUMN IF NOT EXISTS "lessonSeriesIds" TEXT[];
ALTER TABLE "DisciplePortalLink" ADD COLUMN IF NOT EXISTS "allowCustomLesson" BOOLEAN NOT NULL DEFAULT true;
