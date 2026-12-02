import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { CheckMark } from '@/components/check-mark'
import { FormField } from '@/components/form-field'
import { DialogActions } from '@/components/responsive-dialog'
import { SubmitButton } from '@/components/submit-button'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { manilaDay, shortDate } from '@/lib/dates'
import { messageOf } from '@/lib/errors'
import type { GiftLesson } from '@/lib/soul-winning/taken'

/** "Nov 26", "Taken" (no known day) or "Not yet", with "· marked" for a
 * lesson only a leader's mark counts. */
function when(l: GiftLesson) {
  if (!l.taken) return 'Not yet'
  const day = l.takenOn ? shortDate(l.takenOn) : 'Taken'
  return l.locked ? day : `${day} · marked`
}

/** The Gift's lessons, ticked when taken. */
export function GiftList({ lessons }: { lessons: ReadonlyArray<GiftLesson> }) {
  return (
    <ul className="flex flex-col overflow-hidden rounded-xl bg-muted/40 [&>*+*]:border-t">
      {lessons.map((l) => (
        <li
          key={l.id}
          className="flex min-h-11 min-w-0 items-center gap-3 px-3.5 py-2 text-sm"
        >
          <CheckMark on={l.taken} />
          <span className="min-w-0 flex-1 break-words">{l.title}</span>
          <span
            className={cn(
              'shrink-0 text-xs',
              l.taken ? 'text-muted-foreground' : 'text-caution',
            )}
          >
            {when(l)}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Tick the lessons of The Gift someone has taken without a record that
 * says so, with the day if it's known. A lesson another record counts
 * (`lockedLabel`) is ticked already and stays so. */
export function GiftChecklist({
  name,
  lessons,
  lockedLabel,
  intro,
  onSave,
  onCancel,
}: {
  name: string
  lessons: ReadonlyArray<GiftLesson>
  lockedLabel: string
  intro: string
  onSave: (lessonIds: Array<string>, takenOn: string | null) => Promise<void>
  onCancel: () => void
}) {
  const [picked, setPicked] = useState(
    () => new Set(lessons.filter((l) => l.marked).map((l) => l.id)),
  )
  const [takenOn, setTakenOn] = useState('')
  const [pending, setPending] = useState(false)
  const adding = lessons.some((l) => picked.has(l.id) && !l.marked && !l.locked)
  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setPending(true)
        try {
          await onSave([...picked], adding && takenOn ? takenOn : null)
          toast.success('Lessons saved')
        } catch (err) {
          toast.error(messageOf(err))
        } finally {
          setPending(false)
        }
      }}
    >
      <p className="text-sm text-muted-foreground">{intro}</p>
      <div
        role="group"
        aria-label={`Lessons of The Gift ${name} has taken`}
        className="flex flex-col overflow-hidden rounded-xl border [&>*+*]:border-t"
      >
        {lessons.map((l) => {
          const on = l.locked || picked.has(l.id)
          return (
            <button
              key={l.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              disabled={l.locked}
              onClick={() => {
                const next = new Set(picked)
                if (picked.has(l.id)) next.delete(l.id)
                else next.add(l.id)
                setPicked(next)
              }}
              className={cn(
                'flex min-h-12 min-w-0 items-center gap-3 px-3 py-2 text-left',
                on && 'bg-covered/8',
                l.locked && 'cursor-default',
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium break-words">{l.title}</span>
                {(l.locked || l.marked) && (
                  <span className="text-xs text-muted-foreground">
                    {l.locked ? lockedLabel : 'Marked'}
                    {l.takenOn ? ` · ${shortDate(l.takenOn)}` : ''}
                  </span>
                )}
              </span>
              <CheckMark on={on} />
            </button>
          )
        })}
      </div>
      {adding && (
        <FormField
          label="Taken on"
          htmlFor="gift-taken-on"
          optional
          hint="For the lessons you just ticked. Leave it empty if you don’t know the day."
        >
          <Input
            id="gift-taken-on"
            type="date"
            value={takenOn}
            max={manilaDay()}
            onChange={(e) => setTakenOn(e.target.value)}
          />
        </FormField>
      )}
      <DialogActions>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={onCancel}
          disabled={pending}
        >
          Cancel
        </Button>
        <SubmitButton size="lg" pending={pending}>
          Save
        </SubmitButton>
      </DialogActions>
    </form>
  )
}
