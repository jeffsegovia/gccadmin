-- A lesson of The Gift a leader or admin marks as taken by a new believer
-- without a session report (one taught before The Gift was tracked, or
-- never reported). Progress counts these together with the lessons of the
-- sessions they were at. "takenOn" is a calendar day (UTC midnight).
CREATE TABLE IF NOT EXISTS "NewBelieverLesson" (
  "id" TEXT PRIMARY KEY,
  "newBelieverId" TEXT NOT NULL REFERENCES "NewBeliever"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "lessonId" TEXT NOT NULL REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "takenOn" TIMESTAMP(3) NOT NULL,
  "markedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "NewBelieverLesson_newBelieverId_lessonId_key" ON "NewBelieverLesson"("newBelieverId", "lessonId");
