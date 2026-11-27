import {
  Activity,
  ArrowRight,
  BotMessageSquare,
  FileText,
  ScanLine,
  Utensils,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import {
  fetchHealthProfile,
  fetchTrackingTrends,
  generateRecommendations,
} from '../services/nutriDataService'
import type {
  HealthProfile,
  RecommendedFood,
  TrackingTrends,
} from '../types/api'
import {
  calculateBmiValue,
  formatShortDate,
  getBmiTone,
  getScoreTone,
} from '../utils/healthCalculations'

export function DashboardPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<HealthProfile | null>(null)
  const [trends, setTrends] = useState<TrackingTrends | null>(null)
  const [foods, setFoods] = useState<RecommendedFood[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadDashboard() {
    setLoading(true)
    setError(null)
    try {
      const [profileData, trendsData, recData] = await Promise.all([
        fetchHealthProfile(),
        fetchTrackingTrends('90d'),
        generateRecommendations(),
      ])
      setProfile(profileData)
      setTrends(trendsData)
      setFoods(recData.items.slice(0, 3))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDashboard()
  }, [])

  if (loading) {
    return (
      <StatePanel
        variant="loading"
        title="Loading your NutriLens dashboard"
        description="Fetching your health profile, recent scans, lab reports, and food picks."
      />
    )
  }

  if (error || !profile || !trends) {
    return (
      <StatePanel
        variant="error"
        title="Could not load dashboard"
        description={error ?? 'Dashboard data is currently unavailable.'}
        action={
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="rounded-xl bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800"
          >
            Try Again
          </button>
        }
      />
    )
  }

  const bmiInfo =
    profile.heightCm && profile.weightKg
      ? calculateBmiValue(profile.heightCm, profile.weightKg)
      : null

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-navy-900 p-6 text-white shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-medium tracking-wide text-brand-green uppercase">
              Personal Nutrition Overview
            </p>
            <h2 className="mt-1 text-xl font-semibold sm:text-2xl">
              Welcome back, {user?.name ?? 'User'}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Review your latest BMI screening, packaged food scans, lab report
              markers, and allergy-aware recommendations from one workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/nutriscan"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-green-dark"
            >
              <ScanLine className="h-4 w-4" aria-hidden="true" />
              <span>Scan Food Label</span>
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-navy-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-700"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Upload Lab Report</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader
            title="BMI Summary"
            subtitle="Screening metric from current profile"
            action={
              <Link
                to="/profile"
                className="text-xs font-medium text-sky-accent hover:underline"
              >
                Update
              </Link>
            }
          />
          <CardBody>
            {bmiInfo ? (
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-navy-900">
                    {bmiInfo.bmi}
                  </span>
                  <StatusBadge tone={getBmiTone(bmiInfo.category)}>
                    {bmiInfo.category}
                  </StatusBadge>
                </div>
                <p className="mt-3 text-xs text-ink-muted">
                  Height: {profile.heightCm} cm · Weight: {profile.weightKg} kg
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {bmiInfo.disclaimer}
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                Add your height and weight in Health Profile to calculate BMI.
              </p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Health Profile"
            subtitle="Allergies & dietary filters"
            action={
              <Activity
                className="h-4 w-4 text-brand-green-dark"
                aria-hidden="true"
              />
            }
          />
          <CardBody className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                Dietary Preferences
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {profile.dietaryPreferences.length > 0 ? (
                  profile.dietaryPreferences.map((pref) => (
                    <StatusBadge key={pref} tone="info">
                      {pref}
                    </StatusBadge>
                  ))
                ) : (
                  <span className="text-xs text-ink-muted">None specified</span>
                )}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">
                Excluded Allergies
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {profile.allergies.length > 0 ? (
                  profile.allergies.map((allergy) => (
                    <StatusBadge key={allergy} tone="danger">
                      {allergy}
                    </StatusBadge>
                  ))
                ) : (
                  <span className="text-xs text-ink-muted">None listed</span>
                )}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="md:col-span-2 xl:col-span-1">
          <CardHeader
            title="Quick Navigation"
            subtitle="Jump directly to a module"
          />
          <CardBody className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
            <Link
              to="/recommendations"
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-navy-900 hover:bg-sky-soft"
            >
              <span className="flex items-center gap-2.5">
                <Utensils
                  className="h-4 w-4 text-brand-green-dark"
                  aria-hidden="true"
                />
                <span>Food Recommendations</span>
              </span>
              <ArrowRight className="h-4 w-4 text-ink-muted" />
            </Link>
            <Link
              to="/chat"
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-medium text-navy-900 hover:bg-sky-soft"
            >
              <span className="flex items-center gap-2.5">
                <BotMessageSquare
                  className="h-4 w-4 text-sky-accent"
                  aria-hidden="true"
                />
                <span>Ask AI Nutrition Coach</span>
              </span>
              <ArrowRight className="h-4 w-4 text-ink-muted" />
            </Link>
          </CardBody>
        </Card>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Recent NutriScan Results"
            subtitle="Latest packaged food label evaluations"
            action={
              <Link
                to="/nutriscan"
                className="text-xs font-medium text-sky-accent hover:underline"
              >
                View all
              </Link>
            }
          />
          <CardBody>
            {trends.recentScans.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No food scans yet. Upload your first nutrition label in
                NutriScan AI.
              </p>
            ) : (
              <ul className="space-y-3">
                {trends.recentScans.slice(0, 3).map((scan) => {
                  const name =
                    scan.confirmedNutrition?.productName ??
                    scan.extractedNutrition.productName ??
                    'Unnamed Product'
                  return (
                    <li
                      key={scan.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-navy-900">
                          {name}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {formatShortDate(scan.createdAt)} ·{' '}
                          {scan.status === 'confirmed'
                            ? 'Confirmed'
                            : 'Draft review'}
                        </p>
                      </div>
                      {scan.scoreBreakdown ? (
                        <StatusBadge
                          tone={getScoreTone(scan.scoreBreakdown.grade)}
                        >
                          Score {scan.scoreBreakdown.score}/100 (
                          {scan.scoreBreakdown.grade})
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="warning">Needs Review</StatusBadge>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent Laboratory Reports"
            subtitle="Extracted blood and wellness markers"
            action={
              <Link
                to="/reports"
                className="text-xs font-medium text-sky-accent hover:underline"
              >
                Open Analyzer
              </Link>
            }
          />
          <CardBody>
            {trends.recentReports.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No laboratory reports uploaded yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {trends.recentReports.slice(0, 3).map((report) => (
                  <li
                    key={report.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-900">
                        {report.fileName}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Report date: {formatShortDate(report.reportDate)} ·{' '}
                        {report.markers.length} markers
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        report.status === 'confirmed' ? 'success' : 'warning'
                      }
                    >
                      {report.status === 'confirmed' ? 'Confirmed' : 'Draft'}
                    </StatusBadge>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Recommended Foods for Your Profile"
          subtitle="Filtered deterministically to exclude your allergies"
          action={
            <Link
              to="/recommendations"
              className="text-xs font-medium text-sky-accent hover:underline"
            >
              Explore all
            </Link>
          }
        />
        <CardBody>
          {foods.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No matching foods found for your current filter combination.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {foods.map((food) => (
                <article
                  key={food.foodId}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-navy-900">
                      {food.name}
                    </h3>
                    <StatusBadge tone="success">{food.score}/100</StatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    {food.calories} kcal · {food.proteinG}g protein ·{' '}
                    {food.fiberG}g fiber
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                    {food.reason}
                  </p>
                </article>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
