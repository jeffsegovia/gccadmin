import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { Empty, Page } from '@/components/shell/page'
import { buttonVariants } from '@/components/ui/button'
import { LOCKED_MESSAGE, isLocked } from '@/lib/cell-reports/lock'
import { ReportForm } from '@/components/cell-reports/report-form'
import {
  createReport,
  getReportFormOptions,
} from '@/server/cell-reports/cell-reports.functions'

export const Route = createFileRoute('/_app/reports/new')({
  loader: () => getReportFormOptions({ data: {} }),
  head: () => ({ meta: [{ title: 'New cell report · GCC Admin' }] }),
  component: NewReportPage,
})

function NewReportPage() {
  const initial = Route.useLoaderData()
  const navigate = useNavigate()
  const [opts, setOpts] = useState(initial)
  // Opened from a reminder email or a saved link on a Sunday.
  if (isLocked())
    return (
      <Page
        title="New cell report"
        back={{ to: '/reports', label: 'Cell reports' }}
        className="max-w-3xl"
      >
        <Empty icon={Lock} title={LOCKED_MESSAGE}>
          <Link
            to="/reports"
            className={buttonVariants({ variant: 'secondary' })}
          >
            Back to cell reports
          </Link>
        </Empty>
      </Page>
    )
  return (
    <Page
      title="New cell report"
      description="Kept on this device until you save, so nothing is lost."
      back={{ to: '/reports', label: 'Cell reports' }}
      className="max-w-3xl pb-0 md:pb-12"
    >
      <div className="md:rounded-xl md:border md:bg-card md:p-6 md:dark:border-transparent">
        <ReportForm
          opts={opts}
          draftKey="new"
          submitLabel="Save report"
          onCancel={() => void navigate({ to: '/reports' })}
          onLeaderChange={async (leaderId) =>
            setOpts(await getReportFormOptions({ data: { leaderId } }))
          }
          onSubmit={async (values, again) => {
            const made = await createReport({ data: values })
            toast.success('Report saved')
            // "Create another report": the form clears for the next one.
            if (again) return
            await navigate({
              to: '/reports/$reportId',
              params: { reportId: made.id },
            })
          }}
        />
      </div>
    </Page>
  )
}
