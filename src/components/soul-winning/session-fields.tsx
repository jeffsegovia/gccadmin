import { useMemo, useState } from 'react'
import { FormField } from '@/components/form-field'
import { PersonCombobox } from '@/components/person-combobox'
import { Input } from '@/components/ui/input'
import { sessionSeries } from '@/lib/soul-winning/lessons'

/** Date and time side by side, as in the cell report form: the phone's own
 * pickers are easier one at a time. Both write the one local date-time
 * (`YYYY-MM-DDTHH:mm`) the session keeps. */
export function SessionDateTime({
  id,
  value,
  onChange,
}: {
  id: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3">
      <FormField label="Date" htmlFor={`${id}-date`}>
        <Input
          id={`${id}-date`}
          type="date"
          value={value.slice(0, 10)}
          onChange={(e) =>
            onChange(`${e.target.value}T${value.slice(11, 16) || '19:00'}`)
          }
        />
      </FormField>
      <FormField label="Time" htmlFor={`${id}-time`}>
        <Input
          id={`${id}-time`}
          type="time"
          value={value.slice(11, 16)}
          onChange={(e) => onChange(`${value.slice(0, 10)}T${e.target.value}`)}
        />
      </FormField>
    </div>
  )
}

/** The series (The Gift, Soul-Winning or Consolidation), then one of its
 * lessons. A lone series is picked already. */
export function SessionLessonFields({
  lessons,
  value,
  onChange,
}: {
  lessons: ReadonlyArray<{
    id: string
    title: string
    seriesId: string
    seriesTitle: string
  }>
  value: string
  onChange: (lessonId: string) => void
}) {
  const series = useMemo(() => sessionSeries(lessons), [lessons])
  const [chosen, setChosen] = useState('')
  const seriesId =
    lessons.find((l) => l.id === value)?.seriesId ??
    (series.length === 1 ? series[0].id : chosen)
  const seriesLessons = (
    series.find((s) => s.id === seriesId)?.lessons ?? []
  ).map((l) => ({ id: l.id, name: l.title }))

  return (
    <div className="grid min-w-0 gap-4 sm:grid-cols-2">
      <FormField label="Series">
        <PersonCombobox
          aria-label="Series"
          people={series}
          value={seriesId}
          disabled={series.length === 0}
          onChange={(id) => {
            setChosen(id)
            if (id !== seriesId) onChange('')
          }}
          placeholder={
            series.length === 0
              ? 'No The Gift, Soul-Winning or Consolidation series'
              : 'Select series'
          }
          searchPlaceholder="Search series"
          emptyText="No series by that name."
        />
      </FormField>
      <FormField label="Lesson">
        <PersonCombobox
          aria-label="Lesson"
          people={seriesLessons}
          value={value}
          disabled={!seriesId}
          onChange={onChange}
          placeholder={seriesId ? 'Select lesson' : 'Select a series first'}
          searchPlaceholder="Search lessons"
          emptyText="No lesson by that name."
        />
      </FormField>
    </div>
  )
}
