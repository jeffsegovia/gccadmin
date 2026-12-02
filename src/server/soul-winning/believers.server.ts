import { asc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db'
import {
  lessonSeries,
  lessons,
  newBelieverLessons,
  soulWinningNewBelievers,
  soulWinningReports,
} from '@/db/schema'
import { GIFT_SERIES } from '@/lib/soul-winning/lessons'
import { mergeTaken } from '@/lib/soul-winning/taken'

/** The lessons a new believer takes before becoming a disciple: those of
 * The Gift, in the order they were added. */
export async function trackedLessons() {
  return db
    .select({ id: lessons.id, title: lessons.title })
    .from(lessons)
    .innerJoin(lessonSeries, eq(lessonSeries.id, lessons.lessonSeriesId))
    .where(sql`trim(${lessonSeries.title}) = ${GIFT_SERIES}`)
    .orderBy(asc(lessons.createdAt), asc(lessons.title))
}

/** Each believer's lessons taken: the lesson of every session they were
 * part of, and the lessons a leader marked as taken, each once with the
 * first date they took it. */
export async function lessonsTakenBy(ids: ReadonlyArray<string>) {
  if (ids.length === 0) return mergeTaken([])
  const [fromReports, marks] = await Promise.all([
    db
      .select({
        believerId: soulWinningNewBelievers.newBelieverId,
        lessonId: soulWinningReports.lessonId,
        date: soulWinningReports.date,
      })
      .from(soulWinningNewBelievers)
      .innerJoin(
        soulWinningReports,
        eq(soulWinningReports.id, soulWinningNewBelievers.reportId),
      )
      .where(inArray(soulWinningNewBelievers.newBelieverId, [...ids])),
    db
      .select({
        believerId: newBelieverLessons.newBelieverId,
        lessonId: newBelieverLessons.lessonId,
        date: newBelieverLessons.takenOn,
      })
      .from(newBelieverLessons)
      .where(inArray(newBelieverLessons.newBelieverId, [...ids])),
  ])
  return mergeTaken([
    ...fromReports.map((r) => ({ ...r, marked: false })),
    ...marks.map((r) => ({ ...r, marked: true })),
  ])
}

/** As in v2, a believer becomes a disciple only once they have taken every
 * tracked lesson (now The Gift's). */
export async function missingLessons(believerId: string) {
  const [all, taken] = await Promise.all([
    trackedLessons(),
    lessonsTakenBy([believerId]),
  ])
  const mine = taken.get(believerId) ?? new Map()
  return all.filter((l) => !mine.has(l.id))
}
