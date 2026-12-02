import { useState } from 'react'
import { toast } from 'sonner'
import { DialogActions } from '@/components/responsive-dialog'
import { SubmitButton } from '@/components/submit-button'
import { Button } from '@/components/ui/button'
import { Group } from '@/components/ui/list'
import { Switch } from '@/components/ui/switch'
import { plural } from '@/lib/labels'
import { isSessionSeries } from '@/lib/soul-winning/lessons'
import { messageOf } from '@/lib/errors'
import { savePortalLessons } from '@/server/disciples/disciples.functions'

export type PortalLessons = {
  /** null: every series, including ones added later. */
  seriesIds: Array<string> | null
  allowCustom: boolean
}
type Series = { id: string; title: string; lessons: number }

/** One line for the sheet's Lessons row. */
export function portalLessonsSummary(
  l: PortalLessons,
  series: ReadonlyArray<Series>,
) {
  const shown = l.seriesIds
    ? `${l.seriesIds.filter((id) => series.some((s) => s.id === id)).length} of ${plural(series.length, 'series', 'series')}`
    : 'Every series'
  return `${shown} · custom lessons ${l.allowCustom ? 'allowed' : 'off'}`
}

/** The leader's choice of what this disciple can report from their
 * portal: which lesson series, and whether a custom lesson. */
export function PortalLessonsForm({
  discipleId,
  first,
  value,
  series,
  onBack,
  onSaved,
}: {
  discipleId: string
  first: string
  value: PortalLessons
  series: ReadonlyArray<Series>
  onBack: () => void
  onSaved: (next: PortalLessons) => void
}) {
  const [shown, setShown] = useState(
    () => new Set(value.seriesIds ?? series.map((s) => s.id)),
  )
  const [allowCustom, setAllowCustom] = useState(value.allowCustom)
  const [pending, setPending] = useState(false)
  const everyOn = series.length > 0 && series.every((s) => shown.has(s.id))
  // Sessions only teach from The Gift, Soul-Winning and Consolidation.
  const noSessionSeries =
    series.some((s) => isSessionSeries(s.title)) &&
    !series.some((s) => shown.has(s.id) && isSessionSeries(s.title))
  const toggle = (id: string, on: boolean) =>
    setShown((cur) => {
      const next = new Set(cur)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        // Every series on is saved as "every series", so new ones show too.
        const next: PortalLessons = {
          seriesIds: everyOn
            ? null
            : series.filter((s) => shown.has(s.id)).map((s) => s.id),
          allowCustom,
        }
        setPending(true)
        try {
          await savePortalLessons({ data: { id: discipleId, ...next } })
          toast.success(`${first}’s lessons saved`)
          onSaved(next)
        } catch (error) {
          toast.error(messageOf(error))
        } finally {
          setPending(false)
        }
      }}
    >
      <p className="text-sm text-muted-foreground">
        What {first} can choose when they report from their page.
      </p>
      <Group>
        <label className="flex min-h-13 min-w-0 cursor-pointer items-center gap-3 px-3.5 py-2">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] font-medium">
              Allow custom lessons
            </span>
            <span className="text-xs text-muted-foreground">
              Their own lesson title and scripture
            </span>
          </span>
          <Switch checked={allowCustom} onCheckedChange={setAllowCustom} />
        </label>
      </Group>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center justify-between gap-3 px-0.5">
          <legend className="text-[13px] font-medium text-muted-foreground">
            Lesson series ·{' '}
            {everyOn ? 'all' : `${shown.size} of ${series.length}`}
          </legend>
          {series.length > 0 && (
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={() =>
                setShown(everyOn ? new Set() : new Set(series.map((s) => s.id)))
              }
            >
              {everyOn ? 'Turn all off' : 'Turn all on'}
            </Button>
          )}
        </div>
        {series.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No lesson series yet.
          </p>
        ) : (
          <Group>
            {series.map((s) => (
              <label
                key={s.id}
                className="flex min-h-13 min-w-0 cursor-pointer items-center gap-3 px-3.5 py-2"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[15px] font-medium">
                    {s.title}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {plural(s.lessons, 'lesson')}
                  </span>
                </span>
                <Switch
                  checked={shown.has(s.id)}
                  onCheckedChange={(on) => toggle(s.id, on)}
                  aria-label={`${first} can use ${s.title}`}
                />
              </label>
            ))}
          </Group>
        )}
        {/* Soul winning and consolidation always need a GCC lesson. */}
        {shown.size === 0 && series.length > 0 ? (
          <p className="px-0.5 text-xs text-destructive">
            With no series on, {first} can’t report soul winning or
            consolidation{allowCustom ? '.' : ', or a cell group.'}
          </p>
        ) : (
          noSessionSeries && (
            <p className="px-0.5 text-xs text-destructive">
              With The Gift, Soul-Winning and Consolidation off, {first} can’t
              report soul winning or consolidation.
            </p>
          )
        )}
      </fieldset>

      <DialogActions>
        <Button type="button" variant="secondary" size="lg" onClick={onBack}>
          Back
        </Button>
        <SubmitButton size="lg" pending={pending}>
          Save
        </SubmitButton>
      </DialogActions>
    </form>
  )
}
