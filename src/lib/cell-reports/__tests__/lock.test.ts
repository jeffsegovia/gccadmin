import { describe, expect, it } from 'vitest'
import { isLocked } from '@/lib/cell-reports/lock'

describe('isLocked', () => {
  it('locks all of Sunday in Manila', () => {
    // Sunday, Dec 20, 2026: 12:00 AM to 11:59 PM Manila time.
    expect(isLocked(new Date('2026-12-20T00:00:00+08:00'))).toBe(true)
    expect(isLocked(new Date('2026-12-20T12:00:00+08:00'))).toBe(true)
    expect(isLocked(new Date('2026-12-20T23:59:59+08:00'))).toBe(true)
  })

  it('is open the rest of the week', () => {
    expect(isLocked(new Date('2026-12-19T23:59:59+08:00'))).toBe(false)
    expect(isLocked(new Date('2026-12-21T00:00:00+08:00'))).toBe(false)
    expect(isLocked(new Date('2026-12-17T10:00:00+08:00'))).toBe(false)
  })

  it('follows Manila, not the server’s clock', () => {
    // Saturday 5 PM in UTC is already Sunday 1 AM in Manila.
    expect(isLocked(new Date('2026-12-19T17:00:00Z'))).toBe(true)
    // Sunday 4 PM in UTC is already Monday 12 AM in Manila.
    expect(isLocked(new Date('2026-12-20T16:00:00Z'))).toBe(false)
  })
})
