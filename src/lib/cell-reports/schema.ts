import { z } from 'zod'
import { cellType } from '@/db/schema'

/** A cell group report, shared by the form, the portal and the server.
 * `date` is Manila wall time from <input type="datetime-local">. */
export const cellReportSchema = z
  .object({
    type: z.enum(cellType.enumValues),
    venue: z
      .string()
      .trim()
      .min(1, { message: 'Where did you meet?' })
      .max(200),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, {
      message: 'Pick the date and time',
    }),
    lessonId: z.string().optional(),
    lessonTitle: z.string().trim().max(200).optional(),
    // A GCC lesson's references come with the lesson, as an admin (or v2)
    // saved them: up to 12, and older ones may be longer than a custom
    // lesson's limit. Only a custom lesson's own references are held to
    // that limit (below), so picking a lesson never blocks the form.
    scriptureReferences: z
      .array(z.string().trim())
      .max(50)
      .default([])
      .transform((refs) => refs.filter(Boolean)),
    assistantId: z.string().optional(),
    leaderId: z.string().optional(),
    attendees: z
      .array(z.string())
      .min(1, { message: 'Tick at least one person who came' }),
    worship: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(120, { message: 'Keep each song to 120 characters' }),
      )
      .max(10, { message: 'Up to 10 songs' })
      .default([]),
    work: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(200, { message: 'Keep each plan to 200 characters' }),
      )
      .max(10, { message: 'Up to 10 plans' })
      .default([]),
  })
  .refine((v) => !!v.lessonId || !!v.lessonTitle?.trim(), {
    message: 'Lesson is required',
    path: ['lessonId'],
  })
  .refine(
    (v) =>
      !!v.lessonId ||
      (v.scriptureReferences.length <= 10 &&
        v.scriptureReferences.every((r) => r.length <= 80)),
    {
      message: 'Up to 10 scripture references, each up to 80 characters',
      path: ['scriptureReferences'],
    },
  )
  // A custom lesson names its scripture (v2's rule); a GCC lesson has its own.
  .refine(
    (v) =>
      !!v.lessonId ||
      !v.lessonTitle?.trim() ||
      (v.scriptureReferences ?? []).length > 0,
    {
      message: 'Add at least one scripture reference',
      path: ['scriptureReferences'],
    },
  )
export type CellReportInput = z.input<typeof cellReportSchema>

export const REPORT_RANGES = [
  'this_week',
  'last_week',
  'this_month',
  'last_month',
  'year_to_date',
  'last_year',
  'all',
] as const
export type ReportRange = (typeof REPORT_RANGES)[number]

export const RANGE_LABEL: Record<ReportRange, string> = {
  // v2's words for its date ranges.
  this_week: 'This Week',
  last_week: 'Last Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  year_to_date: 'Year To Date (YTD)',
  last_year: 'Last Year',
  all: 'All Time',
}

export const listReportsSchema = z.object({
  range: z.enum(REPORT_RANGES).optional(),
  mine: z.boolean().optional(),
  leader: z.string().optional(),
  /** Reports led by this assistant (v2's link from Disciples with Cell
   * Groups). */
  assistant: z.string().optional(),
  type: z.enum(cellType.enumValues).optional(),
  page: z.number().int().min(1).optional(),
})
export type ReportsSearch = z.infer<typeof listReportsSchema>

/** Comma or line separated words to a clean list. */
export function splitList(text: string): Array<string> {
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** A saved report as the form's values (dates in Manila wall time). */
export function reportToForm(
  r: {
    type: CellReportInput['type']
    venue: string
    date: Date | string
    lessonId: string | null
    lessonTitle: string | null
    scriptureReferences: Array<string> | null
    assistantId: string | null
    leaderId: string
    worship: Array<string> | null
    work: Array<string> | null
  },
  attendees: Array<string>,
  toLocal: (d: Date | string) => string,
): CellReportInput {
  return {
    type: r.type,
    venue: r.venue,
    date: toLocal(r.date),
    lessonId: r.lessonId ?? undefined,
    lessonTitle: r.lessonTitle ?? undefined,
    scriptureReferences: r.scriptureReferences ?? [],
    assistantId: r.assistantId ?? undefined,
    leaderId: r.leaderId,
    attendees,
    worship: r.worship ?? [],
    work: r.work ?? [],
  }
}
