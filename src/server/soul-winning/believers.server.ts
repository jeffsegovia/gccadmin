import { asc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db'
import {
  lessonSeries,
  lessons,
  soulWinningNewBelievers,
  soulWinningReports,
} from '@/db/schema'
import { GIFT_SERIES } from '@/lib/soul-winning/lessons'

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
 * part of, with the first date they took it. */
export async function lessonsTakenBy(ids: ReadonlyArray<string>) {
  const taken = new Map<string, Map<string, Date>>()
  if (ids.length === 0) return taken
  const rows = await db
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
    .where(inArray(soulWinningNewBelievers.newBelieverId, [...ids]))
  for (const r of rows) {
    const mine = taken.get(r.believerId) ?? new Map<string, Date>()
    const had = mine.get(r.lessonId)
    if (!had || r.date < had) mine.set(r.lessonId, r.date)
    taken.set(r.believerId, mine)
  }
  return taken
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
