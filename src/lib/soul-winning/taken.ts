/** A lesson of The Gift someone has taken: the first day they took it
 * (null when only marked without a day), and whether a session report or a
 * leader's mark says so (both can). */
export type Taken = { on: Date | null; byReport: boolean; marked: boolean }

/** The earlier of two days; a known day wins over an unknown one. */
function earlier(a: Date | null, b: Date | null): Date | null {
  if (!a) return b
  if (!b) return a
  return a <= b ? a : b
}

/** Each person's lessons taken, from the sessions they were at
 * (`marked: false`) and the lessons a leader marked (`marked: true`). A
 * lesson counts once, from the earliest known day. */
export function mergeTaken(
  rows: ReadonlyArray<{
    believerId: string
    lessonId: string
    date: Date | null
    marked: boolean
  }>,
): Map<string, Map<string, Taken>> {
  const taken = new Map<string, Map<string, Taken>>()
  for (const r of rows) {
    const mine = taken.get(r.believerId) ?? new Map<string, Taken>()
    const had = mine.get(r.lessonId)
    mine.set(r.lessonId, {
      on: had ? earlier(had.on, r.date) : r.date,
      byReport: (had?.byReport ?? false) || !r.marked,
      marked: (had?.marked ?? false) || r.marked,
    })
    taken.set(r.believerId, mine)
  }
  return taken
}

/** A row of The Gift checklist. `locked`: taken by another record (a
 * session, or their new-believer record), so a mark can't undo it. */
export type GiftLesson = {
  id: string
  title: string
  taken: boolean
  takenOn: string | null
  marked: boolean
  locked: boolean
}

/** The Gift's lessons, each with what someone has taken. */
export function giftLessons(
  tracked: ReadonlyArray<{ id: string; title: string }>,
  taken: ReadonlyMap<string, Taken>,
  lockedBy: (t: Taken) => boolean,
): Array<GiftLesson> {
  return tracked.map((l) => {
    const t = taken.get(l.id)
    return {
      id: l.id,
      title: l.title,
      taken: !!t,
      takenOn: t?.on?.toISOString() ?? null,
      marked: t?.marked ?? false,
      locked: t ? lockedBy(t) : false,
    }
  })
}
