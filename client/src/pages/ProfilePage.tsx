import { AlertCircle, Calculator, CheckCircle2, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  fetchHealthProfile,
  recordBmiCalculation,
  saveHealthProfile,
} from '../services/nutriDataService'
import type { ActivityLevel, BmiResult, HealthProfile } from '../types/api'
import { calculateBmiValue, getBmiTone } from '../utils/healthCalculations'

const ACTIVITY_OPTIONS: Array<{ value: ActivityLevel; label: string }> = [
  { value: 'sedentary', label: 'Sedentary (desk routine, little exercise)' },
  { value: 'light', label: 'Lightly active (1–3 days/week)' },
  { value: 'moderate', label: 'Moderately active (3–5 days/week)' },
  { value: 'active', label: 'Active (6–7 days/week)' },
  { value: 'very_active', label: 'Very active (intense daily training)' },
]

function splitCsv(text: string): string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function ProfilePage() {
  const [age, setAge] = useState('21')
  const [heightCm, setHeightCm] = useState('172')
  const [weightKg, setWeightKg] = useState('67.5')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate')
  const [dietaryText, setDietaryText] = useState('')
  const [allergiesText, setAllergiesText] = useState('')
  const [goalsText, setGoalsText] = useState('')

  const [bmiResult, setBmiResult] = useState<BmiResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [calculatingBmi, setCalculatingBmi] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const data = await fetchHealthProfile()
        if (!active) return
        setAge(data.age ? String(data.age) : '')
        setHeightCm(data.heightCm ? String(data.heightCm) : '')
        setWeightKg(data.weightKg ? String(data.weightKg) : '')
        setActivityLevel(data.activityLevel)
        setDietaryText(data.dietaryPreferences.join(', '))
        setAllergiesText(data.allergies.join(', '))
        setGoalsText(data.healthGoals.join(', '))
        if (data.heightCm && data.weightKg) {
          setBmiResult(calculateBmiValue(data.heightCm, data.weightKg))
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load health profile.',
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
  }, [])

  function validateMetrics(): {
    ageNum: number
    heightNum: number
    weightNum: number
  } | null {
    const ageNum = Number(age)
    const heightNum = Number(heightCm)
    const weightNum = Number(weightKg)

    if (!Number.isFinite(ageNum) || ageNum < 10 || ageNum > 120) {
      setError('Age must be between 10 and 120 years.')
      return null
    }
    if (!Number.isFinite(heightNum) || heightNum < 80 || heightNum > 250) {
      setError('Height must be between 80 cm and 250 cm.')
      return null
    }
    if (!Number.isFinite(weightNum) || weightNum < 20 || weightNum > 300) {
      setError('Weight must be between 20 kg and 300 kg.')
      return null
    }
    return { ageNum, heightNum, weightNum }
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    const valid = validateMetrics()
    if (!valid) return

    setSaving(true)
    try {
      const payload: HealthProfile = {
        age: valid.ageNum,
        heightCm: valid.heightNum,
        weightKg: valid.weightNum,
        activityLevel,
        dietaryPreferences: splitCsv(dietaryText),
        allergies: splitCsv(allergiesText),
        healthGoals: splitCsv(goalsText),
      }
      await saveHealthProfile(payload)
      setBmiResult(calculateBmiValue(valid.heightNum, valid.weightNum))
      setSuccess('Health profile saved successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save health profile.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleCalculateBmi() {
    setError(null)
    setSuccess(null)
    const heightNum = Number(heightCm)
    const weightNum = Number(weightKg)
    if (
      !Number.isFinite(heightNum) ||
      heightNum < 80 ||
      heightNum > 250 ||
      !Number.isFinite(weightNum) ||
      weightNum < 20 ||
      weightNum > 300
    ) {
      setError(
        'Enter valid height (80–250 cm) and weight (20–300 kg) to calculate BMI.',
      )
      return
    }

    setCalculatingBmi(true)
    try {
      const res = await recordBmiCalculation(heightNum, weightNum)
      setBmiResult(res)
      setSuccess(`BMI recorded: ${res.bmi} (${res.category}).`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record BMI.')
    } finally {
      setCalculatingBmi(false)
    }
  }

  if (loading) {
    return (
      <StatePanel
        variant="loading"
        title="Loading health profile"
        description="Retrieving your saved personal metrics, preferences, and allergies."
      />
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <Card>
          <CardHeader
            title="Health Profile & Preferences"
            subtitle="Used by deterministic BMI and allergy-safe food recommendation rules"
          />
          <CardBody>
            {error ? (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            {success ? (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-brand-green-soft px-3.5 py-2.5 text-sm text-brand-green-dark dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            ) : null}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="profile-age"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Age (years)
                  </label>
                  <input
                    id="profile-age"
                    type="number"
                    min={10}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-height"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Height (cm)
                  </label>
                  <input
                    id="profile-height"
                    type="number"
                    step="0.1"
                    min={80}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-weight"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Weight (kg)
                  </label>
                  <input
                    id="profile-weight"
                    type="number"
                    step="0.1"
                    min={20}
                    max={300}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-activity"
                  className="block text-sm font-medium text-navy-900"
                >
                  Activity level
                </label>
                <select
                  id="profile-activity"
                  value={activityLevel}
                  onChange={(e) =>
                    setActivityLevel(e.target.value as ActivityLevel)
                  }
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm focus:border-sky-accent focus:outline-none"
                >
                  {ACTIVITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-dietary"
                  className="block text-sm font-medium text-navy-900"
                >
                  Dietary preferences (comma-separated)
                </label>
                <input
                  id="profile-dietary"
                  type="text"
                  value={dietaryText}
                  onChange={(e) => setDietaryText(e.target.value)}
                  placeholder="e.g. vegetarian, high-protein, low-sugar"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-allergies"
                  className="block text-sm font-medium text-navy-900"
                >
                  Known allergies (comma-separated, strictly excluded)
                </label>
                <input
                  id="profile-allergies"
                  type="text"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                  placeholder="e.g. peanuts, dairy, soy"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-goals"
                  className="block text-sm font-medium text-navy-900"
                >
                  Health &amp; fitness goals (comma-separated)
                </label>
                <input
                  id="profile-goals"
                  type="text"
                  value={goalsText}
                  onChange={(e) => setGoalsText(e.target.value)}
                  placeholder="e.g. balanced-nutrition, lean-muscle"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm focus:border-sky-accent focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-green-dark disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Health Profile'}</span>
                </button>
                <button
                  type="button"
                  disabled={calculatingBmi}
                  onClick={() => void handleCalculateBmi()}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-navy-900 hover:bg-sky-soft disabled:opacity-60"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {calculatingBmi ? 'Calculating...' : 'Calculate & Log BMI'}
                  </span>
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>

      <div className="space-y-5 lg:col-span-5">
        <Card>
          <CardHeader
            title="BMI Result"
            subtitle="BMI = weight (kg) / (height (m))²"
          />
          <CardBody>
            {bmiResult ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-2xl bg-surface p-5">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      Calculated BMI
                    </p>
                    <p className="mt-1 text-4xl font-bold text-navy-900">
                      {bmiResult.bmi}
                    </p>
                  </div>
                  <StatusBadge tone={getBmiTone(bmiResult.category)}>
                    {bmiResult.category}
                  </StatusBadge>
                </div>

                <div className="space-y-2 text-xs text-ink-muted">
                  <p className="font-medium text-navy-900">
                    Standard WHO Adult Screening Ranges
                  </p>
                  <ul className="space-y-1">
                    <li>Underweight: &lt; 18.5</li>
                    <li>Normal weight: 18.5 – 24.9</li>
                    <li>Overweight: 25.0 – 29.9</li>
                    <li>Obesity: ≥ 30.0</li>
                  </ul>
                </div>

                <p className="rounded-xl border border-blue-200 bg-sky-soft p-3 text-xs leading-relaxed text-navy-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-slate-200">
                  {bmiResult.disclaimer}
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">
                Enter your height and weight and click &ldquo;Calculate &amp;
                Log BMI&rdquo;.
              </p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
