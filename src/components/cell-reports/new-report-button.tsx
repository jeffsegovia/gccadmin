import { Link } from '@tanstack/react-router'
import { Lock, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { LOCKED_MESSAGE, isLocked } from '@/lib/cell-reports/lock'

/** The link to a new cell report, or on Sundays the same button with a
 * lock, turned off. Its title says why, so a hover explains it. */
export function NewReportButton({
  size,
  children,
}: {
  size?: 'default' | 'lg'
  children: ReactNode
}) {
  if (isLocked())
    return (
      // A disabled button gets no hover, so the title sits on a wrapper.
      <span title={LOCKED_MESSAGE} className="inline-flex">
        <Button size={size} disabled>
          <Lock aria-hidden="true" /> {children}
          <span className="sr-only">(locked on Sundays)</span>
        </Button>
      </span>
    )
  return (
    <Link to="/reports/new" className={buttonVariants({ size })}>
      <Plus aria-hidden="true" /> {children}
    </Link>
  )
}
