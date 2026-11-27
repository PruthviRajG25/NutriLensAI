import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'

interface ModulePlaceholderPageProps {
  title: string
  milestone: string
  summary: string
  plannedItems: string[]
}

export function ModulePlaceholderPage({
  title,
  milestone,
  summary,
  plannedItems,
}: ModulePlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title={title}
          subtitle={summary}
          action={<StatusBadge tone="info">{milestone}</StatusBadge>}
        />
        <CardBody>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {plannedItems.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-navy-900"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-brand-green"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <StatePanel
        variant="empty"
        title={`${title} screen scheduled for ${milestone}`}
        description="Layout, responsive navigation, and reusable UI states are active. Feature components will be built in the upcoming approved milestone."
        action={
          <Link
            to="/dashboard"
            className="inline-flex items-center rounded-xl bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800"
          >
            Back to Dashboard
          </Link>
        }
      />
    </div>
  )
}
