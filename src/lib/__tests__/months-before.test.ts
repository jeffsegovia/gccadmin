import { describe, expect, it } from 'vitest'
import { monthsBefore } from '@/lib/dates'

describe('monthsBefore', () => {
  it('goes back whole months', () => {
    expect(monthsBefore('2026-12-09', 6)).toBe('2026-06-09')
    expect(monthsBefore('2026-03-15', 6)).toBe('2025-09-15')
  })

  it('lands on the month’s last day when it is shorter', () => {
    expect(monthsBefore('2026-08-31', 6)).toBe('2026-02-28')
    expect(monthsBefore('2026-12-31', 6)).toBe('2026-06-30')
  })
})
