export type BmiCategory =
  | 'Underweight'
  | 'Normal weight'
  | 'Overweight'
  | 'Obesity'

export interface BmiComputation {
  bmi: number
  category: BmiCategory
  disclaimer: string
}

export function calculateBmi(
  heightCm: number,
  weightKg: number,
): BmiComputation {
  if (heightCm <= 0 || weightKg <= 0) {
    throw new Error('Height and weight must be positive values.')
  }
  const heightM = heightCm / 100
  const raw = weightKg / (heightM * heightM)
  const bmi = Math.round(raw * 10) / 10

  let category: BmiCategory = 'Normal weight'
  if (bmi < 18.5) category = 'Underweight'
  else if (bmi < 25) category = 'Normal weight'
  else if (bmi < 30) category = 'Overweight'
  else category = 'Obesity'

  return {
    bmi,
    category,
    disclaimer:
      'BMI is a general screening measure and does not diagnose body composition or medical conditions.',
  }
}

export interface NutritionFieldSet {
  productName: string | null
  servingSize: string | null
  calories: number | null
  proteinG: number | null
  carbohydratesG: number | null
  totalFatG: number | null
  saturatedFatG: number | null
  transFatG: number | null
  totalSugarG: number | null
  addedSugarG: number | null
  sodiumMg: number | null
}

export interface ScoreBreakdown {
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  positives: string[]
  concerns: string[]
  missingFields: string[]
}

/**
 * Deterministic nutrition score calculation. Missing values remain null and are never scored as 0.
 */
export function calculateNutritionScore(
  fields: NutritionFieldSet,
): ScoreBreakdown {
  let score = 75
  const positives: string[] = []
  const concerns: string[] = []
  const missingFields: string[] = []

  const checked: Array<[keyof NutritionFieldSet, string]> = [
    ['calories', 'Calories'],
    ['proteinG', 'Protein'],
    ['totalSugarG', 'Total Sugar'],
    ['saturatedFatG', 'Saturated Fat'],
    ['sodiumMg', 'Sodium'],
  ]

  for (const [key, label] of checked) {
    if (fields[key] === null || fields[key] === undefined) {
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
  const grade: ScoreBreakdown['grade'] =
    clamped >= 80 ? 'A' : clamped >= 65 ? 'B' : clamped >= 45 ? 'C' : 'D'

  return { score: clamped, grade, positives, concerns, missingFields }
}

export interface FoodCandidate {
  foodId: string
  name: string
  category: string
  dietaryTags: string[]
  allergens: string[]
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  sugarG: number
  sodiumMg: number
}

export interface RankedFood extends FoodCandidate {
  score: number
  reason: string
}

/**
 * Deterministic allergy-safe recommendation filtering and ranking.
 */
export function rankAllergySafeFoods(
  catalog: FoodCandidate[],
  userAllergies: string[],
  preferences: string[],
  healthGoals: string[],
): RankedFood[] {
  const allergySet = new Set(userAllergies.map((a) => a.trim().toLowerCase()))
  const prefList = preferences.map((p) => p.trim().toLowerCase()).filter(Boolean)

  return catalog
    .filter((food) => {
      const conflicts = food.allergens.some((allergen) =>
        allergySet.has(allergen.trim().toLowerCase()),
      )
      if (conflicts) return false
      if (prefList.length === 0) return true
      return prefList.some((pref) =>
        food.dietaryTags.map((t) => t.toLowerCase()).includes(pref),
      )
    })
    .map((food) => {
      let score = 68 + food.proteinG * 0.9 + food.fiberG * 1.4 - food.sugarG
      if (
        healthGoals.some((g) => g.toLowerCase().includes('muscle')) &&
        food.proteinG >= 18
      ) {
        score += 5
      }
      const rounded = Math.max(10, Math.min(99, Math.round(score)))
      const excludedNote =
        userAllergies.length > 0 ? userAllergies.join(', ') : 'none listed'
      return {
        ...food,
        score: rounded,
        reason: `Allergy-safe (excludes ${excludedNote}) · ${food.proteinG}g protein and ${food.fiberG}g fiber per serving.`,
      }
    })
    .sort((a, b) => b.score - a.score)
}
