import { describe, expect, it } from 'vitest'
import { isSessionSeries, sessionSeries } from '@/lib/soul-winning/lessons'

const lesson = (id: string, seriesId: string, seriesTitle: string) => ({
  id,
  title: `Lesson ${id}`,
  seriesId,
  seriesTitle,
})

describe('isSessionSeries', () => {
  it('takes The Gift, Soul Winning and Consolidation by exact title', () => {
    expect(isSessionSeries('The Gift')).toBe(true)
    expect(isSessionSeries('Soul-Winning')).toBe(true)
    expect(isSessionSeries('Soul Winning')).toBe(true)
    expect(isSessionSeries('Consolidation')).toBe(true)
    expect(isSessionSeries(' The Gift ')).toBe(true)
  })
  it('leaves out every other series', () => {
    expect(isSessionSeries('the gift')).toBe(false)
    expect(isSessionSeries('The Gift of Grace')).toBe(false)
    expect(isSessionSeries('Victory Weekend')).toBe(false)
  })
})

describe('sessionSeries', () => {
  it('groups the allowed lessons by series, The Gift first', () => {
    const got = sessionSeries([
      lesson('1', 'c', 'Consolidation'),
      lesson('2', 'x', 'Cell Lessons'),
      lesson('3', 'g', 'The Gift'),
      lesson('4', 'c', 'Consolidation'),
      lesson('5', 's', 'Soul-Winning'),
    ])
    expect(got.map((s) => s.name)).toEqual([
      'The Gift',
      'Soul-Winning',
      'Consolidation',
    ])
    expect(got[2].lessons.map((l) => l.id)).toEqual(['1', '4'])
  })
})
