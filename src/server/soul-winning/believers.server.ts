import { asc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db'
import {
  lessonSeries,
  discipleLessons,
  lessons,
  newBelieverLessons,
  newBelievers,
  soulWinningNewBelievers,
  soulWinningReports,
} from '@/db/schema'
import { GIFT_SERIES } from '@/lib/soul-winning/lessons'
import { giftLessons, mergeTaken } from '@/lib/soul-winning/taken'
import type { Taken } from '@/lib/soul-winning/taken'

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

/** An existing disciple's progress in The Gift: the lessons a leader
 * marked for them, and those they took as a new believer (the record they
 * were made a disciple from), which can't be unmarked here. */
export async function giftOfDisciple(discipleId: string) {
  const [tracked, marks, records] = await Promise.all([
    trackedLessons(),
    db
      .select({
        lessonId: discipleLessons.lessonId,
        date: discipleLessons.takenOn,
      })
      .from(discipleLessons)
      .where(eq(discipleLessons.discipleId, discipleId)),
    db
      .select({ id: newBelievers.id })
      .from(newBelievers)
      .where(eq(newBelievers.discipleProfileId, discipleId)),
  ])
  const asBeliever = await lessonsTakenBy(records.map((r) => r.id))
  const rows = [
    ...[...asBeliever.values()].flatMap((m) =>
      [...m.entries()].map(([lessonId, t]) => ({
        believerId: discipleId,
        lessonId,
        date: t.on,
        // Taken as a new believer: counted like a session.
        marked: false,
      })),
    ),
    ...marks.map((m) => ({ ...m, believerId: discipleId, marked: true })),
  ]
  const mine = mergeTaken(rows).get(discipleId) ?? new Map<string, Taken>()
  return giftLessons(tracked, mine, (t) => t.byReport)
}
