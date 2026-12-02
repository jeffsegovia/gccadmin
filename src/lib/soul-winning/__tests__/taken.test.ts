import { describe, expect, it } from 'vitest'
import { mergeTaken } from '@/lib/soul-winning/taken'

const d = (s: string) => new Date(`${s}T00:00:00Z`)

describe('mergeTaken', () => {
  it('counts a lesson once, from the earliest date', () => {
    const got = mergeTaken([
      { believerId: 'a', lessonId: 'l1', date: d('2026-11-20'), marked: false },
      { believerId: 'a', lessonId: 'l1', date: d('2026-10-01'), marked: true },
      { believerId: 'a', lessonId: 'l2', date: d('2026-11-21'), marked: true },
    ]).get('a')
    expect(got?.size).toBe(2)
    expect(got?.get('l1')).toEqual({
      on: d('2026-10-01'),
      byReport: true,
      marked: true,
    })
    expect(got?.get('l2')).toEqual({
      on: d('2026-11-21'),
      byReport: false,
      marked: true,
    })
  })
  it('takes a lesson marked without a day, and a known day over none', () => {
    const got = mergeTaken([
      { believerId: 'a', lessonId: 'l1', date: null, marked: true },
      { believerId: 'a', lessonId: 'l2', date: null, marked: true },
      { believerId: 'a', lessonId: 'l2', date: d('2026-11-20'), marked: false },
    ]).get('a')
    expect(got?.get('l1')).toEqual({ on: null, byReport: false, marked: true })
    expect(got?.get('l2')?.on).toEqual(d('2026-11-20'))
  })
  it('keeps believers apart', () => {
    const got = mergeTaken([
      { believerId: 'a', lessonId: 'l1', date: d('2026-11-20'), marked: false },
      { believerId: 'b', lessonId: 'l2', date: d('2026-11-20'), marked: false },
    ])
    expect([...(got.get('a')?.keys() ?? [])]).toEqual(['l1'])
    expect([...(got.get('b')?.keys() ?? [])]).toEqual(['l2'])
  })
})
