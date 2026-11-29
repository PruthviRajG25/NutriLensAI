import {
  Activity,
  ArrowRight,
  BotMessageSquare,
  CheckCircle2,
  ChevronRight,
  Eye,
  FileText,
  History,
  PieChart,
  RefreshCw,
  Scale,
  ScanLine,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Upload,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { StatePanel } from '../components/ui/StatePanel'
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
} from '../utils/healthCalculations'

export function DashboardPage() {
  const { user, isMockMode } = useAuth()
  const [range, setRange] = useState<'30d' | '90d' | 'all'>('all')
  const [profile, setProfile] = useState<HealthProfile | null>(null)
  const [trends, setTrends] = useState<TrackingTrends | null>(null)
  const [foods, setFoods] = useState<RecommendedFood[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadDashboard(selectedRange: '30d' | '90d' | 'all') {
    setLoading(true)
    setError(null)
    try {
      const [profileData, trendsData, recData] = await Promise.all([
        fetchHealthProfile(),
        fetchTrackingTrends(selectedRange),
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
    void loadDashboard(range)
  }, [range])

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
            onClick={() => void loadDashboard(range)}
            className="rounded-xl bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163a5c]"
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

  const weightPoints = trends.weightHistory
  const firstWeight = weightPoints[0]
  const latestWeight = weightPoints[weightPoints.length - 1]
  const weightDelta =
    firstWeight && latestWeight
      ? Math.round((latestWeight.weightKg - firstWeight.weightKg) * 10) / 10
      : null

  const latestReport = trends.recentReports[0] ?? null
  const allergenFlagsCount = trends.recentScans.reduce(
    (sum, s) => sum + (s.allergens.length > 0 ? 1 : 0),
    0,
  )

  const readinessChecks = [
    Boolean(profile.heightCm && profile.weightKg),
    profile.allergies.length > 0 || profile.dietaryPreferences.length > 0,
    trends.recentScans.length > 0,
    trends.recentReports.length > 0,
  ]
  const readinessPct = Math.round(
    (readinessChecks.filter(Boolean).length / readinessChecks.length) * 100,
  )

  const firstName = user?.name.split(' ')[0] ?? 'User'

  return (
    <div className="flex flex-col gap-6">
      {/* TOP BANNER & WELCOME SECTION (Part 1 Navy + Green glossy hero) */}
      <section className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl bg-linear-to-br from-[#0f2942] via-[#133554] to-[#0f3d42] p-6 text-white shadow-lg md:flex-row md:items-center">
        <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-brand-green/25 blur-3xl" />
        <div className="pointer-events-none absolute right-32 -bottom-20 h-56 w-56 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative z-10 flex max-w-2xl flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-medium text-emerald-200 backdrop-blur-xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-green" />
              NutriLens AI Active
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-[11px] font-semibold text-sky-200 backdrop-blur-xs">
              {isMockMode
                ? 'Demo Prototype • Mock Mode'
                : 'Connected • Express + MongoDB + FastAPI'}
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, {firstName}!
          </h2>
          <p className="text-sm leading-relaxed text-slate-200">
            Your personal nutrition &amp; health overview based on your
            profile, food scans, and laboratory panels.
          </p>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-green text-white shadow-sm">
            <Activity className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="pr-2">
            <p className="text-[11px] font-medium text-slate-200">
              Profile Readiness
            </p>
            <p className="tabular-nums text-xl font-bold text-white">
              {readinessPct}%
            </p>
            <p className="text-[11px] font-semibold text-emerald-300">
              {readinessPct === 100
                ? 'All Modules Synced'
                : 'Complete Profile & Scans'}
            </p>
          </div>
        </div>
      </section>

      {/* QUICK ACTION BAR */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Link
          to="/nutriscan"
          className="glossy-panel group flex items-center gap-3 rounded-xl p-3.5 transition-all hover:-translate-y-0.5 hover:bg-brand-green hover:text-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-dark transition-colors group-hover:bg-white/20 group-hover:text-white">
            <ScanLine className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Scan Food Label</p>
            <p className="truncate text-[11px] text-ink-muted group-hover:text-white/85">
              Barcode &amp; OCR camera
            </p>
          </div>
        </Link>

        <Link
          to="/reports"
          className="glossy-panel group flex items-center gap-3 rounded-xl p-3.5 transition-all hover:-translate-y-0.5 hover:bg-[#0f2942] hover:text-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-soft text-sky-accent transition-colors group-hover:bg-white/20 group-hover:text-white">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Upload Lab Report</p>
            <p className="truncate text-[11px] text-ink-muted group-hover:text-white/85">
              PDF, Blood Panel, OCR
            </p>
          </div>
        </Link>

        <Link
          to="/chat"
          className="glossy-panel group flex items-center gap-3 rounded-xl p-3.5 transition-all hover:-translate-y-0.5 hover:bg-sky-accent hover:text-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-high text-sky-accent transition-colors group-hover:bg-white/20 group-hover:text-white">
            <BotMessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Ask AI Nutritionist</p>
            <p className="truncate text-[11px] text-ink-muted group-hover:text-white/85">
              Source-grounded Q&amp;A
            </p>
          </div>
        </Link>

        <Link
          to="/profile"
          className="glossy-panel group flex items-center gap-3 rounded-xl p-3.5 transition-all hover:-translate-y-0.5 hover:bg-brand-green-dark hover:text-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-green-soft text-brand-green-dark transition-colors group-hover:bg-white/20 group-hover:text-white">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Log Weight Entry</p>
            <p className="truncate text-[11px] text-ink-muted group-hover:text-white/85">
              Update BMI timeline
            </p>
          </div>
        </Link>
      </section>

      {/* FOUR SUMMARY STAT CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              Current BMI
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-green-dark dark:bg-emerald-500/15 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
              {bmiInfo ? bmiInfo.category : 'Not Set'}
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="tabular-nums text-3xl font-bold text-ink">
              {bmiInfo ? bmiInfo.bmi : '—'}
            </span>
            <span className="font-mono text-xs text-ink-muted">kg/m²</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-brand-green">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {bmiInfo
                ? 'Screening index updated'
                : 'Add height & weight in Profile'}
            </span>
          </div>
        </div>

        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              Current Weight
            </span>
            {weightDelta !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-green-dark dark:bg-emerald-500/15 dark:text-emerald-300">
                {weightDelta <= 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <TrendingUp className="h-3 w-3" />
                )}
                <span>
                  {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
                </span>
              </span>
            ) : null}
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="tabular-nums text-3xl font-bold text-ink">
              {profile.weightKg ?? '—'}
            </span>
            <span className="font-mono text-xs text-ink-muted">kg</span>
          </div>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Height: {profile.heightCm ?? '—'} cm</span>
            <Link
              to="/profile"
              className="font-semibold text-sky-accent hover:underline dark:text-sky-300"
            >
              Update
            </Link>
          </div>
        </div>

        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              Scanned Foods
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-500">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              {allergenFlagsCount} Allergen Flags
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="tabular-nums text-3xl font-bold text-ink">
              {trends.recentScans.length}
            </span>
            <span className="text-xs text-ink-muted">Items analyzed</span>
          </div>
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Barcode &amp; OCR scans</span>
            <Link
              to="/nutriscan"
              className="font-semibold text-sky-accent hover:underline dark:text-sky-300"
            >
              Open
            </Link>
          </div>
        </div>

        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              Lab Panels
            </span>
            <span className="inline-flex items-center rounded-full bg-sky-soft px-2.5 py-0.5 text-[11px] font-semibold text-sky-accent dark:bg-sky-500/15 dark:text-sky-300">
              Active Sync
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="tabular-nums text-3xl font-bold text-ink">
              {trends.recentReports.length}
            </span>
            <span className="text-xs text-ink-muted">Diagnostic reports</span>
          </div>
          <div className="flex items-center gap-1.5 truncate text-xs text-ink-muted">
            <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {latestReport
                ? `Latest: ${formatShortDate(latestReport.reportDate ?? latestReport.createdAt)}`
                : 'No reports uploaded yet'}
            </span>
          </div>
        </div>
      </section>

      {/* PERSONALIZED RECOMMENDATION BANNER */}
      <section className="glossy-panel flex flex-col justify-between gap-4 rounded-2xl bg-sky-soft/75 p-5 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-green text-white shadow-sm">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-bold tracking-wider text-brand-green uppercase">
                Allergy-Safe Nutrition Picks
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
              <span className="text-ink-muted">
                Excludes:{' '}
                {profile.allergies.length > 0
                  ? profile.allergies.join(', ')
                  : 'No allergies listed'}
              </span>
            </div>
            <p className="mt-0.5 text-base font-semibold text-ink">
              Top matched foods aligned with your profile
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {foods.length > 0 ? (
                <>
                  Recommended today:{' '}
                  <strong className="text-ink">
                    {foods.map((f) => f.name).join(', ')}
                  </strong>
                  .
                </>
              ) : (
                'Update your dietary preferences in Health Profile to generate food picks.'
              )}
            </p>
          </div>
        </div>

        <Link
          to="/recommendations"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-green-dark"
        >
          <span>Explore All Recommendations</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* MAIN ANALYTICS GRID (2 COLUMNS) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glossy-panel flex flex-col gap-4 rounded-2xl p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-ink">
                Weight &amp; BMI Progression
              </h2>
              <p className="text-xs text-ink-muted">
                Tracking logged physiological weight and screening BMI
              </p>
            </div>
            <div className="inline-flex shrink-0 gap-1 rounded-xl bg-surface-low p-1">
              {(['30d', '90d', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={
                    range === r
                      ? 'rounded-lg bg-card px-3 py-1 text-xs font-semibold text-ink shadow-xs'
                      : 'rounded-lg px-3 py-1 text-xs font-medium text-ink-muted hover:text-ink'
                  }
                >
                  {r === 'all' ? 'All' : r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 rounded-xl bg-surface-low p-3.5">
            <div>
              <p className="text-[11px] text-ink-muted">Earliest Entry</p>
              <p className="tabular-nums text-sm font-bold text-ink">
                {firstWeight ? `${firstWeight.weightKg} kg` : '—'}{' '}
                <span className="font-normal text-ink-muted">
                  ({firstWeight ? `BMI ${firstWeight.bmi}` : 'No log'})
                </span>
              </p>
            </div>
            <div className="h-7 w-px bg-border" />
            <div>
              <p className="text-[11px] text-ink-muted">Latest Logged</p>
              <p className="tabular-nums text-sm font-bold text-brand-green">
                {latestWeight ? `${latestWeight.weightKg} kg` : '—'}{' '}
                <span className="font-normal text-ink-muted">
                  ({latestWeight ? `BMI ${latestWeight.bmi}` : 'No log'})
                </span>
              </p>
            </div>
            <div className="h-7 w-px bg-border" />
            <div>
              <p className="text-[11px] text-ink-muted">Net Change</p>
              <p className="tabular-nums text-sm font-bold text-sky-accent dark:text-sky-300">
                {weightDelta !== null
                  ? `${weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg`
                  : '—'}
              </p>
            </div>
          </div>

          {weightPoints.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-border bg-surface-low/50 text-xs text-ink-muted">
              Log your BMI in Health Profile to start plotting your progression
              chart.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weightPoints}>
                  <defs>
                    <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    stroke="#94a3b8"
                    strokeOpacity={0.28}
                  />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#weightFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glossy-panel flex flex-col justify-between gap-4 rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PieChart className="h-4 w-4 text-brand-green" />
                <h2 className="text-base font-bold text-ink">
                  Dietary &amp; Goal Calibration
                </h2>
              </div>
              <span className="rounded-full bg-brand-green-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-green-dark">
                {profile.activityLevel.replace('_', ' ')}
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Balanced macro target guide aligned with your activity level and
              food preferences.
            </p>
          </div>

          <div className="flex items-center justify-around gap-4 py-2">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#dbeafe"
                  strokeWidth="14"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#2563eb"
                  strokeDasharray="138.7 301.6"
                  strokeDashoffset="0"
                  strokeWidth="14"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#10b981"
                  strokeDasharray="84.4 301.6"
                  strokeDashoffset="-138.7"
                  strokeWidth="14"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#0f2942"
                  strokeDasharray="78.4 301.6"
                  strokeDashoffset="-223.1"
                  strokeWidth="14"
                />
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="tabular-nums text-lg font-bold text-ink">
                  Balanced
                </span>
                <span className="text-[10px] font-medium text-ink-muted uppercase">
                  Macro Split
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-accent" />
                <div>
                  <p className="text-ink-muted">Carbohydrates</p>
                  <p className="font-bold text-ink">46%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
                <div>
                  <p className="text-ink-muted">Lean Protein</p>
                  <p className="font-bold text-ink">28%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0f2942] dark:bg-slate-400" />
                <div>
                  <p className="text-ink-muted">Healthy Fats</p>
                  <p className="font-bold text-ink">26%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-surface-low p-3.5 text-xs">
            <div className="flex items-center justify-between font-medium">
              <span className="text-ink-muted">Active Health Goals</span>
              <Link
                to="/profile"
                className="font-semibold text-sky-accent hover:underline"
              >
                Edit Goals
              </Link>
            </div>
            <p className="mt-1 font-semibold text-ink">
              {profile.healthGoals.length > 0
                ? profile.healthGoals.join(' · ')
                : 'General wellness & balanced nutrition'}
            </p>
          </div>
        </div>
      </section>

      {/* SECONDARY TWO-PANEL ROW */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScanLine className="h-4 w-4 text-sky-accent" />
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Recent Food Scans
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Barcode &amp; OCR label evaluations
                  </p>
                </div>
              </div>
              <Link
                to="/nutriscan"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-accent hover:underline"
              >
                <span>View All ({trends.recentScans.length})</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {trends.recentScans.length === 0 ? (
                <p className="rounded-xl bg-surface-low p-4 text-xs text-ink-muted">
                  No scans yet. Scan a barcode or upload a nutrition label in
                  NutriScan AI.
                </p>
              ) : (
                trends.recentScans.slice(0, 3).map((scan) => {
                  const name =
                    scan.confirmedNutrition?.productName ??
                    scan.extractedNutrition.productName ??
                    'Unnamed Product'
                  const grade = scan.scoreBreakdown?.grade
                  const pillTone =
                    grade === 'A'
                      ? 'bg-brand-green-soft text-brand-green-dark'
                      : grade === 'B'
                        ? 'bg-sky-soft text-sky-accent'
                        : grade === 'C' || grade === 'D'
                          ? 'bg-rose-500/15 text-rose-500'
                          : 'bg-amber-500/15 text-amber-600'

                  return (
                    <div
                      key={scan.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-surface-low p-3 transition-colors hover:bg-surface-high/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">
                          {name}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {scan.source === 'barcode'
                            ? `Barcode ${scan.barcode}`
                            : 'Label OCR'}{' '}
                          · {formatShortDate(scan.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${pillTone}`}
                        >
                          {scan.scoreBreakdown
                            ? `Score: ${scan.scoreBreakdown.score}/100`
                            : 'Needs Review'}
                        </span>
                        <Link
                          to="/nutriscan"
                          aria-label={`Open ${name}`}
                          className="rounded-lg p-1.5 text-ink-muted hover:bg-card hover:text-sky-accent"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        <div className="glossy-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-brand-green" />
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Lab Biomarker Panel
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {latestReport
                      ? latestReport.fileName
                      : 'Upload a PDF or image report'}
                  </p>
                </div>
              </div>
              <Link
                to="/reports"
                className="text-xs font-semibold text-brand-green hover:underline"
              >
                Open Reports
              </Link>
            </div>

            <div className="mt-4 space-y-2.5">
              {!latestReport || latestReport.markers.length === 0 ? (
                <p className="rounded-xl bg-surface-low p-4 text-xs text-ink-muted">
                  No laboratory markers recorded yet.
                </p>
              ) : (
                latestReport.markers.slice(0, 4).map((mk) => (
                  <div
                    key={mk.id}
                    className={
                      mk.uncertain
                        ? 'flex items-center justify-between rounded-xl bg-rose-500/10 p-3'
                        : 'flex items-center justify-between rounded-xl bg-surface-low p-3'
                    }
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">
                        {mk.markerName}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Target: {mk.referenceRange ?? 'Not listed'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="tabular-nums text-sm font-bold text-ink">
                        {mk.value ?? 'null'}{' '}
                        <span className="text-[11px] font-normal text-ink-muted">
                          {mk.unit ?? ''}
                        </span>
                      </span>
                      <span
                        className={
                          mk.uncertain
                            ? 'rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-500'
                            : 'rounded-full bg-brand-green-soft px-2 py-0.5 text-[11px] font-semibold text-brand-green-dark'
                        }
                      >
                        {mk.uncertain ? 'Verify' : 'Clear'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER BAR */}
      <section className="glossy-panel flex flex-col justify-between gap-2 rounded-2xl px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-2 font-semibold text-ink">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-green" />
            NutriLens System Ready
          </span>
          <span>•</span>
          <span>Part 2 Glossy Theme</span>
          <span>•</span>
          <span>5th Sem Mini Project</span>
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard(range)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh Dashboard</span>
        </button>
      </section>
    </div>
  )
}
