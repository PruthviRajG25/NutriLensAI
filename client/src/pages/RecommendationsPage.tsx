import { Filter, RefreshCw, ShieldAlert, Utensils } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import { generateRecommendations } from '../services/nutriDataService'
import type { RecommendationResponse } from '../types/api'

const DIETARY_FILTERS = [
  { value: '', label: 'Profile Default' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'high-protein', label: 'High Protein' },
  { value: 'low-sugar', label: 'Low Sugar' },
  { value: 'gluten-free', label: 'Gluten-Free' },
]

export function RecommendationsPage() {
  const [selectedFilter, setSelectedFilter] = useState('')
  const [data, setData] = useState<RecommendationResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadRecommendations(filterValue: string) {
    setLoading(true)
    setError(null)
    try {
      const result = await generateRecommendations(filterValue || undefined)
      setData(result)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load recommendations.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRecommendations(selectedFilter)
  }, [selectedFilter])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Allergy-Aware Food Recommendations"
          subtitle="Deterministic filtering excludes conflicting allergens before ranking suitability"
          action={
            <button
              type="button"
              onClick={() => void loadRecommendations(selectedFilter)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-sky-soft"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dietary filter:</span>
            </span>
            {DIETARY_FILTERS.map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={() => setSelectedFilter(f.value)}
                className={
                  selectedFilter === f.value
                    ? 'rounded-full bg-[#0f2942] px-3 py-1 text-xs font-medium text-white dark:bg-emerald-600'
                    : 'rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-muted hover:bg-sky-soft'
                }
              >
                {f.label}
              </button>
            ))}
          </div>

          {data ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-brand-green-soft/60 px-3.5 py-2.5 text-xs text-navy-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-slate-100">
              <ShieldAlert
                className="h-4 w-4 text-brand-green-dark dark:text-emerald-300"
                aria-hidden="true"
              />
              <span>
                Strictly excluded allergies:{' '}
                <strong>
                  {data.excludedAllergies.length > 0
                    ? data.excludedAllergies.join(', ')
                    : 'None configured'}
                </strong>
              </span>
            </div>
          ) : null}
        </CardBody>
      </Card>

      {loading ? (
        <StatePanel
          variant="loading"
          title="Generating personalized food picks"
          description="Applying allergy exclusions, dietary filters, and nutritional suitability scores."
        />
      ) : error ? (
        <StatePanel
          variant="error"
          title="Could not load recommendations"
          description={error}
        />
      ) : !data || data.items.length === 0 ? (
        <StatePanel
          variant="empty"
          title="No foods match these filters"
          description="Try switching the dietary filter or updating your Health Profile preferences."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((item) => (
            <Card key={item.foodId} className="flex flex-col">
              <CardHeader
                title={item.name}
                subtitle={item.category}
                action={<StatusBadge tone="success">{item.score}/100</StatusBadge>}
              />
              <CardBody className="flex flex-1 flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-center text-xs">
                    <div>
                      <p className="text-ink-muted">Calories</p>
                      <p className="font-semibold text-navy-900">
                        {item.calories} kcal
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Protein</p>
                      <p className="font-semibold text-navy-900">
                        {item.proteinG} g
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Fiber</p>
                      <p className="font-semibold text-navy-900">
                        {item.fiberG} g
                      </p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-navy-900">
                    {item.reason}
                  </p>
                  {item.aiExplanation ? (
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {item.aiExplanation}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.dietaryTags.map((tag) => (
                    <StatusBadge key={tag} tone="info">
                      <Utensils className="h-3 w-3" aria-hidden="true" />
                      <span>{tag}</span>
                    </StatusBadge>
                  ))}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
