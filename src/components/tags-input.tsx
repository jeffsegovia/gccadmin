import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from 'cn'

/** Whether a finger or mouse button is down right now, anywhere. */
let pressing = false
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', () => (pressing = true), true)
  const up = () => (pressing = false)
  window.addEventListener('pointerup', up, true)
  window.addEventListener('pointercancel', up, true)
}

/** Runs `fn` once the press under way has turned into a click, just
 * before the click reaches what was pressed, or soon after the press ends
 * without one (a scroll). */
function afterPress(fn: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = () => {
    clearTimeout(timer)
    window.removeEventListener('click', run, true)
    window.removeEventListener('pointerup', later, true)
    window.removeEventListener('pointercancel', run, true)
    fn()
  }
  const later = () => (timer = setTimeout(run, 400))
  window.addEventListener('click', run, true)
  window.addEventListener('pointerup', later, true)
  window.addEventListener('pointercancel', run, true)
}

/** Words typed one at a time (v2's tags input): type one, then Enter or a
 * comma; each shows as a tag that can be removed. Leaving the field keeps
 * what was typed, so nothing is lost on Next. */
export function TagsInput({
  id,
  value,
  onChange,
  placeholder,
  hint,
  invalid,
}: {
  id?: string
  value: ReadonlyArray<string>
  onChange: (value: Array<string>) => void
  placeholder?: string
  hint?: string
  invalid?: boolean
}) {
  const [text, setText] = useState('')
  // The latest text and props (or null once gone), for a tag added after
  // a press (below), when this render's are out of date.
  const latest = useRef<{
    text: string
    value: ReadonlyArray<string>
    onChange: (value: Array<string>) => void
  } | null>(null)
  useEffect(() => {
    latest.current = { text, value, onChange }
  })
  useEffect(
    () => () => {
      latest.current = null
    },
    [],
  )
  const tagsOf = (raw: string, have: ReadonlyArray<string>) =>
    raw
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !have.includes(t))
  const add = (raw: string) => {
    const next = tagsOf(raw, value)
    if (next.length) onChange([...value, ...next])
    setText('')
  }
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div
        className={cn(
          'flex min-h-10 min-w-0 flex-wrap items-center gap-1.5 border border-input px-2 py-1.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 rounded-lg',
          invalid && 'border-destructive',
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-md bg-secondary py-0.5 pr-1 pl-2 text-[13px]"
          >
            <span className="min-w-0 break-words">{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="grid size-5 shrink-0 place-items-center text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          enterKeyHint="enter"
          aria-invalid={invalid || undefined}
          placeholder={value.length ? '' : placeholder}
          onChange={(e) => {
            if (e.target.value.includes(',')) add(e.target.value)
            else setText(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(text)
            } else if (e.key === 'Backspace' && !text && value.length)
              onChange(value.slice(0, -1))
          }}
          onBlur={() => {
            if (!text.trim()) return
            if (!pressing) return add(text)
            // Leaving the field by pressing a button (Next, Back) blurs it
            // as the press starts, but the button only clicks as it ends.
            // A tag added in between moves the buttons under the finger,
            // and the click is lost: Next "can't be clicked". So the tag
            // is added just before the click lands instead.
            afterPress(() => {
              const now = latest.current
              if (!now?.text.trim()) return
              const next = tagsOf(now.text, now.value)
              flushSync(() => {
                if (next.length) now.onChange([...now.value, ...next])
                setText('')
              })
            })
          }}
          className="h-7 min-w-32 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
        />
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
