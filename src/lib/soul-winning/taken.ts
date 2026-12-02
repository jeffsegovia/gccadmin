/** A lesson a new believer has taken: the first day they took it, and
 * whether a session report or a leader's mark says so (both can). */
export type Taken = { on: Date; byReport: boolean; marked: boolean }

/** Each believer's lessons taken, from the sessions they were at
 * (`marked: false`) and the lessons a leader marked (`marked: true`). A
 * lesson counts once, from the earliest date. */
export function mergeTaken(
  rows: ReadonlyArray<{
    believerId: string
    lessonId: string
    date: Date
    marked: boolean
  }>,
): Map<string, Map<string, Taken>> {
  const taken = new Map<string, Map<string, Taken>>()
  for (const r of rows) {
    const mine = taken.get(r.believerId) ?? new Map<string, Taken>()
    const had = mine.get(r.lessonId)
    mine.set(r.lessonId, {
      on: had && had.on <= r.date ? had.on : r.date,
      byReport: (had?.byReport ?? false) || !r.marked,
      marked: (had?.marked ?? false) || r.marked,
    })
    taken.set(r.believerId, mine)
  }
  return taken
}
