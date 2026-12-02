// Soul winning and consolidation teach from The Gift only, matched by its
// exact title in Lessons, and a new believer takes every one of its
// lessons before becoming a disciple. Other series are for cell reports.
export const GIFT_SERIES = 'The Gift'

export function isSessionSeries(title: string): boolean {
  return title.trim() === GIFT_SERIES
}

type SeriesLesson = {
  id: string
  title: string
  seriesId: string
  seriesTitle: string
}

/** The series a session can pick from, each with its lessons in the order
 * given. */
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
  return [...by.values()]
}
