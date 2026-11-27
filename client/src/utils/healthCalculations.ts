import type { BadgeTone } from '../components/ui/StatusBadge'
import type {
  BmiResult,
  NutritionFields,
  NutritionScoreBreakdown,
} from '../types/api'

export function calculateBmiValue(
  heightCm: number,
  weightKg: number,
): BmiResult {
  const heightM = heightCm / 100
  const raw = weightKg / (heightM * heightM)
  const bmi = Math.round(raw * 10) / 10

  let category: BmiResult['category'] = 'Normal weight'
  if (bmi < 18.5) category = 'Underweight'
  else if (bmi < 25) category = 'Normal weight'
  else if (bmi < 30) category = 'Overweight'
  else category = 'Obesity'

  return {
    bmi,
    category,
    disclaimer:
      'BMI is a general screening measure and does not diagnose body composition or medical conditions.',
    recordedAt: new Date().toISOString(),
  }
}

export function getBmiTone(category: string): BadgeTone {
  switch (category) {
    case 'Normal weight':
      return 'success'
    case 'Underweight':
      return 'info'
    case 'Overweight':
      return 'warning'
    default:
      return 'danger'
  }
}

export function getScoreTone(grade: NutritionScoreBreakdown['grade']): BadgeTone {
  switch (grade) {
    case 'A':
      return 'success'
    case 'B':
      return 'info'
    case 'C':
      return 'warning'
    default:
      return 'danger'
  }
}

export function computeLocalPreviewScore(
  fields: NutritionFields,
): NutritionScoreBreakdown {
  let score = 75
  const positives: string[] = []
  const concerns: string[] = []
  const missingFields: string[] = []

  const numericKeys: Array<[keyof NutritionFields, string]> = [
    ['calories', 'Calories'],
    ['proteinG', 'Protein'],
    ['totalSugarG', 'Total Sugar'],
    ['saturatedFatG', 'Saturated Fat'],
    ['sodiumMg', 'Sodium'],
  ]

  for (const [key, label] of numericKeys) {
    if (fields[key] === null) {
      missingFields.push(label)
    }
  }

  if (fields.proteinG !== null) {
    if (fields.proteinG >= 10) {
      score += 12
      positives.push(`Strong protein content (${fields.proteinG} g)`)
    } else if (fields.proteinG >= 5) {
      score += 6
      positives.push(`Moderate protein (${fields.proteinG} g)`)
    }
  }

  if (fields.totalSugarG !== null) {
    if (fields.totalSugarG > 15) {
      score -= 18
      concerns.push(`High total sugar (${fields.totalSugarG} g)`)
    } else if (fields.totalSugarG <= 5) {
      score += 8
      positives.push(`Low sugar (${fields.totalSugarG} g)`)
    }
  }

  if (fields.saturatedFatG !== null && fields.saturatedFatG > 5) {
    score -= 12
    concerns.push(`Elevated saturated fat (${fields.saturatedFatG} g)`)
  }

  if (fields.transFatG !== null && fields.transFatG > 0) {
    score -= 15
    concerns.push(`Contains trans fat (${fields.transFatG} g)`)
  }

  if (fields.sodiumMg !== null) {
    if (fields.sodiumMg > 400) {
      score -= 14
      concerns.push(`High sodium (${fields.sodiumMg} mg)`)
    } else if (fields.sodiumMg <= 140) {
      score += 6
      positives.push(`Low sodium (${fields.sodiumMg} mg)`)
    }
  }

  const clamped = Math.max(0, Math.min(100, score))
  const grade: NutritionScoreBreakdown['grade'] =
    clamped >= 80 ? 'A' : clamped >= 65 ? 'B' : clamped >= 45 ? 'C' : 'D'

  return { score: clamped, grade, positives, concerns, missingFields }
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return 'Not specified'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
