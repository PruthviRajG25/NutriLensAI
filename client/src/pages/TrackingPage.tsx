import { FileText, ScanLine, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { fetchTrackingTrends } from '../services/nutriDataService'
import type { TrackingTrends } from '../types/api'
import {
  formatShortDate,
  getBmiTone,
  getScoreTone,
} from '../utils/healthCalculations'

export function TrackingPage() {
  const [range, setRange] = useState<'30d' | '90d' | 'all'>('all')
  const [data, setData] = useState<TrackingTrends | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchTrackingTrends(range)
        if (active) setData(result)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load tracking trends.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [range])

  if (loading) {
    return (
      <StatePanel
        variant="loading"
        title="Loading tracking trends"
        description="Building BMI, weight, food scan, and lab report visualizations."
      />
    )
  }

  if (error || !data) {
    return (
      <StatePanel
        variant="error"
        title="Could not load tracking history"
        description={error ?? 'No tracking data available.'}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <TrendingUp className="h-4 w-4 text-brand-green-dark" />
          <span>Progress Timeline</span>
        </div>
        <div className="flex gap-2">
          {(['30d', '90d', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={
                range === r
                  ? 'rounded-xl bg-[#0f2942] px-3 py-1.5 text-xs font-medium text-white dark:bg-emerald-600'
                  : 'rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-sky-soft'
              }
            >
              {r === 'all' ? 'All Time' : `Last ${r}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="BMI History"
            subtitle="Recorded screening BMI values over time"
          />
          <CardBody>
            {data.bmiHistory.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No BMI entries logged yet.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.bmiHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="bmi"
                      name="BMI"
                      stroke="#0f2942"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Weight History (kg)"
            subtitle="Weight progression alongside BMI logs"
          />
          <CardBody>
            {data.weightHistory.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No weight entries logged yet.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.weightHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="weightKg"
                      name="Weight (kg)"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Food Scan History"
            subtitle="Confirmed and draft label evaluations"
            action={<ScanLine className="h-4 w-4 text-brand-green-dark" />}
          />
          <CardBody>
            {data.recentScans.length === 0 ? (
              <p className="text-sm text-ink-muted">No scans recorded.</p>
            ) : (
              <ul className="space-y-2.5">
                {data.recentScans.map((scan) => (
                  <li
                    key={scan.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-navy-900">
                        {scan.confirmedNutrition?.productName ??
                          scan.extractedNutrition.productName ??
                          'Unnamed Product'}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {formatShortDate(scan.createdAt)}
                      </p>
                    </div>
                    {scan.scoreBreakdown ? (
                      <StatusBadge
                        tone={getScoreTone(scan.scoreBreakdown.grade)}
                      >
                        {scan.scoreBreakdown.score}/100
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="warning">Draft</StatusBadge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="BMI & Lab Checkpoints"
            subtitle="Recent BMI snapshots and lab reports"
            action={<FileText className="h-4 w-4 text-sky-accent" />}
          />
          <CardBody className="space-y-2.5">
            {data.bmiHistory.map((pt) => (
              <div
                key={pt.id}
                className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm"
              >
                <div>
                  <p className="font-medium text-navy-900">
                    BMI {pt.bmi} · {pt.weightKg} kg
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatShortDate(pt.date)}
                  </p>
                </div>
                <StatusBadge tone={getBmiTone(pt.category)}>
                  {pt.category}
                </StatusBadge>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
