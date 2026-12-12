import { describe, expect, it } from 'vitest'
import { isSessionSeries, sessionSeries } from '@/lib/soul-winning/lessons'

const lesson = (id: string, seriesId: string, seriesTitle: string) => ({
  id,
  title: `Lesson ${id}`,
  seriesId,
  seriesTitle,
})

describe('isSessionSeries', () => {
  it('takes The Gift by its exact title', () => {
    expect(isSessionSeries('The Gift')).toBe(true)
    expect(isSessionSeries(' The Gift ')).toBe(true)
  })
  it('leaves out every other series', () => {
    expect(isSessionSeries('the gift')).toBe(false)
    expect(isSessionSeries('The Gift of Grace')).toBe(false)
    expect(isSessionSeries('Soul-Winning')).toBe(false)
    expect(isSessionSeries('Consolidation')).toBe(false)
  })
})

describe('sessionSeries', () => {
  it('keeps only The Gift, its lessons in order', () => {
    const got = sessionSeries([
      lesson('1', 'g', 'The Gift'),
      lesson('2', 's', 'Soul-Winning'),
      lesson('3', 'c', 'Consolidation'),
      lesson('4', 'g', 'The Gift'),
    ])
    expect(got.map((s) => s.name)).toEqual(['The Gift'])
    expect(got[0].lessons.map((l) => l.id)).toEqual(['1', '4'])
  })
})
