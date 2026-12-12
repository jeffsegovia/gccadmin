-- The Gift for existing disciples: a lesson of The Gift a leader or admin
-- marks as taken, as "NewBelieverLesson" does for new believers. The day
-- is optional on both: a lesson taken long ago may have no known date.
CREATE TABLE IF NOT EXISTS "DiscipleLesson" (
  "id" TEXT PRIMARY KEY,
  "discipleId" TEXT NOT NULL REFERENCES "Disciple"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "lessonId" TEXT NOT NULL REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "takenOn" TIMESTAMP(3),
  "markedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "DiscipleLesson_discipleId_lessonId_key" ON "DiscipleLesson"("discipleId", "lessonId");

ALTER TABLE "NewBelieverLesson" ALTER COLUMN "takenOn" DROP NOT NULL;
