import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateBmi,
  calculateNutritionScore,
  rankAllergySafeFoods,
} from '../src/utils/healthLogic.ts'

test('calculateBmi computes BMI and category deterministically', () => {
  const res = calculateBmi(175, 70)
  assert.equal(res.bmi, 22.9)
  assert.equal(res.category, 'Normal weight')
})

test('calculateNutritionScore preserves missing values without treating null as zero', () => {
  const breakdown = calculateNutritionScore({
    productName: 'Sample Bar',
    servingSize: '40 g',
    calories: 180,
    proteinG: 12,
    carbohydratesG: 20,
    totalFatG: 5,
    saturatedFatG: 1,
    transFatG: null,
    totalSugarG: null,
    addedSugarG: null,
    sodiumMg: 120,
  })
  assert.ok(breakdown.missingFields.includes('Total Sugar'))
  assert.equal(breakdown.score, 93)
  assert.equal(breakdown.grade, 'A')
})

test('rankAllergySafeFoods strictly excludes foods containing user allergies', () => {
  const catalog = [
    {
      foodId: 'f1',
      name: 'Peanut Shake',
      category: 'Snack',
      dietaryTags: ['vegetarian', 'high-protein'],
      allergens: ['peanuts'],
      calories: 300,
      proteinG: 20,
      carbsG: 30,
      fatG: 12,
      fiberG: 4,
      sugarG: 8,
      sodiumMg: 120,
    },
    {
      foodId: 'f2',
      name: 'Moong Chilla',
      category: 'Breakfast',
      dietaryTags: ['vegetarian', 'high-protein'],
      allergens: [],
      calories: 250,
      proteinG: 16,
      carbsG: 32,
      fatG: 5,
      fiberG: 7,
      sugarG: 2,
      sodiumMg: 210,
    },
  ]

  const ranked = rankAllergySafeFoods(
    catalog,
    ['peanuts'],
    ['vegetarian'],
    ['lean-muscle'],
  )
  assert.equal(ranked.length, 1)
  assert.equal(ranked[0].foodId, 'f2')
})
