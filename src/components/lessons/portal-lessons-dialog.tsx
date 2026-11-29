import { useEffect, useRef, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  DialogActions,
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/responsive-dialog'
import { SubmitButton } from '@/components/submit-button'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { plural } from '@/lib/labels'
import { messageOf } from '@/lib/errors'
import {
  getPortalLessonSettings,
  savePortalLessonSettings,
} from '@/server/lessons/lessons.functions'

type Settings = Awaited<ReturnType<typeof getPortalLessonSettings>>

/** Admins: which lesson series a disciple can pick when they report from
 * their portal, and whether they may report a custom lesson. Read fresh
 * each time it opens, so the list is every series (not the search). */
export function PortalLessonsDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const router = useRouter()
  const [settings, setSettings] = useState<Settings | null>(null)
  const [shown, setShown] = useState<Set<string>>(new Set())
  const [allowCustom, setAllowCustom] = useState(true)
  const [pending, setPending] = useState(false)
  // Read on open only, not each time the parent hands a new onClose.
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!open) return
    let live = true
    setSettings(null)
    getPortalLessonSettings()
      .then((s) => {
        if (!live) return
        setSettings(s)
        setShown(
          new Set(s.series.filter((x) => x.showInPortal).map((x) => x.id)),
        )
        setAllowCustom(s.allowCustom)
      })
      .catch((error: unknown) => {
        toast.error(messageOf(error))
        close.current()
      })
    return () => {
      live = false
    }
  }, [open])

  const toggle = (id: string, on: boolean) =>
    setShown((cur) => {
      const next = new Set(cur)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const all = settings?.series ?? []
  const everyOn = all.length > 0 && all.every((s) => shown.has(s.id))

  return (
    <ResponsiveDialog open={open} onOpenChange={(o) => !o && onClose()}>
      <ResponsiveDialogContent className="sm:max-w-lg">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Disciple portal</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            The lessons a disciple can choose when they report from their page.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        {!settings ? (
          <div className="grid min-h-40 place-items-center">
            <Spinner aria-label="Loading" />
          </div>
        ) : (
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault()
              setPending(true)
              try {
                await savePortalLessonSettings({
                  data: { seriesIds: [...shown], allowCustom },
                })
                toast.success('Disciple portal lessons saved')
                onClose()
                await router.invalidate()
              } catch (error) {
                toast.error(messageOf(error))
              } finally {
                setPending(false)
              }
            }}
          >
            <label className="flex min-h-13 min-w-0 items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-2 dark:border-transparent">
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] font-medium">
                  Allow custom lessons
                </span>
                <span className="text-xs text-muted-foreground">
                  Their own lesson title and scripture
                </span>
              </span>
              <Switch checked={allowCustom} onCheckedChange={setAllowCustom} />
            </label>

            <fieldset className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center justify-between gap-3 px-0.5">
                <legend className="text-[13px] font-medium text-muted-foreground">
                  Lesson series · {shown.size} of {all.length} shown
                </legend>
                {all.length > 0 && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    onClick={() =>
                      setShown(
                        everyOn ? new Set() : new Set(all.map((s) => s.id)),
                      )
                    }
                  >
                    {everyOn ? 'Hide all' : 'Show all'}
                  </Button>
                )}
              </div>
              {all.length === 0 ? (
                <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                  No lesson series yet.
                </p>
              ) : (
                <div className="flex flex-col overflow-hidden rounded-xl border bg-card dark:border-transparent [&>*+*]:border-t">
                  {all.map((s) => (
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
                        aria-label={`Show ${s.title} in the disciple portal`}
                      />
                    </label>
                  ))}
                </div>
              )}
              {/* Soul winning and consolidation always need a GCC lesson. */}
              {shown.size === 0 && (
                <p className="px-0.5 text-xs text-destructive">
                  With no series shown, disciples can’t report soul winning or
                  consolidation
                  {allowCustom ? '.' : ', or a cell group.'}
                </p>
              )}
            </fieldset>

            <DialogActions>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={onClose}
              >
                Cancel
              </Button>
              <SubmitButton size="lg" pending={pending}>
                Save
              </SubmitButton>
            </DialogActions>
          </form>
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  )
}
