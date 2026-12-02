// Soul winning and consolidation teach from these series only, matched by
// their exact title in Lessons (Soul-Winning is spelled both ways, as in
// v2). Cell group series are for cell reports.
export const SESSION_SERIES = [
  'The Gift',
  'Soul-Winning',
  'Soul Winning',
  'Consolidation',
] as const

export function isSessionSeries(title: string): boolean {
  return (SESSION_SERIES as ReadonlyArray<string>).includes(title.trim())
}

type SeriesLesson = {
  id: string
  title: string
  seriesId: string
  seriesTitle: string
}

/** The series a session can pick from, in SESSION_SERIES order, each with
 * its lessons in the order given. */
export function sessionSeries<T extends SeriesLesson>(
  lessons: ReadonlyArray<T>,
): Array<{ id: string; name: string; lessons: Array<T> }> {
  const by = new Map<string, { id: string; name: string; lessons: Array<T> }>()
  for (const l of lessons) {
    if (!isSessionSeries(l.seriesTitle)) continue
    const s = by.get(l.seriesId) ?? {
      id: l.seriesId,
      name: l.seriesTitle.trim(),
      lessons: [],
    }
    s.lessons.push(l)
    by.set(l.seriesId, s)
  }
  const rank = (name: string) =>
    (SESSION_SERIES as ReadonlyArray<string>).indexOf(name)
  return [...by.values()].sort((a, b) => rank(a.name) - rank(b.name))
}
