import { describe, expect, it } from 'vitest'
import { cellReportSchema } from '@/lib/cell-reports/schema'

const base = {
  type: 'DISCIPLESHIP' as const,
  venue: 'GCC Chapel',
  date: '2026-12-17T19:00',
  attendees: ['a'],
}
const refs = (n: number) =>
  Array.from({ length: n }, (_, i) => `John ${i + 1}:1`)
const fields = (input: object) => {
  const r = cellReportSchema.safeParse(input)
  return r.success ? [] : r.error.issues.map((i) => String(i.path[0]))
}

describe('cellReportSchema', () => {
  // A GCC lesson's references are the lesson's own: they never block the
  // form's Next button, however many an admin (or v2) saved.
  it('takes a GCC lesson with its references as they are', () => {
    expect(
      fields({ ...base, lessonId: 'l1', scriptureReferences: refs(12) }),
    ).toEqual([])
    expect(
      fields({
        ...base,
        lessonId: 'l1',
        scriptureReferences: ['John 1:1', ' '],
      }),
    ).toEqual([])
    expect(
      fields({
        ...base,
        lessonId: 'l1',
        scriptureReferences: ['x'.repeat(120)],
      }),
    ).toEqual([])
  })

  it('drops blank references', () => {
    const r = cellReportSchema.parse({
      ...base,
      lessonId: 'l1',
      scriptureReferences: ['John 1:1', ''],
    })
    expect(r.scriptureReferences).toEqual(['John 1:1'])
  })

  it('holds a custom lesson’s own references to the limit', () => {
    expect(
      fields({ ...base, lessonTitle: 'Grace', scriptureReferences: refs(10) }),
    ).toEqual([])
    expect(
      fields({ ...base, lessonTitle: 'Grace', scriptureReferences: refs(11) }),
    ).toEqual(['scriptureReferences'])
    expect(
      fields({
        ...base,
        lessonTitle: 'Grace',
        scriptureReferences: ['x'.repeat(81)],
      }),
    ).toEqual(['scriptureReferences'])
    expect(
      fields({ ...base, lessonTitle: 'Grace', scriptureReferences: [] }),
    ).toEqual(['scriptureReferences'])
  })

  it('still asks for a lesson', () => {
    expect(fields(base)).toEqual(['lessonId'])
  })
})
