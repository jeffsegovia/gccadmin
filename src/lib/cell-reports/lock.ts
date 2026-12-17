import { dayToDate, manilaDay } from '@/lib/dates'

/** Why a new cell report can't be made right now, for the locked buttons
 * and the server's refusal. */
export const LOCKED_MESSAGE =
  'Cell reports are locked on Sundays. You can create one again on Monday.'

/** Whether new cell reports are locked: all of Sunday, Philippine time.
 * The one rule behind every create button and the server's check, so they
 * never disagree. Editing a report already filed isn't locked. */
export function isLocked(now: Date = new Date()): boolean {
  return dayToDate(manilaDay(now)).getUTCDay() === 0
}
