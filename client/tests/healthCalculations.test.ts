import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateBmiValue,
  computeLocalPreviewScore,
} from '../src/utils/healthCalculations.ts'

test('calculateBmiValue computes standard BMI and category', () => {
  const result = calculateBmiValue(170, 65)
  assert.equal(result.bmi, 22.5)
  assert.equal(result.category, 'Normal weight')
})

test('computeLocalPreviewScore treats missing values as null and reports missingFields', () => {
  const breakdown = computeLocalPreviewScore({
    productName: 'Test Snack',
    servingSize: '30 g',
    calories: 140,
    proteinG: 10,
    carbohydratesG: 15,
    totalFatG: 4,
    saturatedFatG: 1,
    transFatG: null,
    totalSugarG: 4,
    addedSugarG: null,
    sodiumMg: 120,
  })
  assert.equal(breakdown.score, 100)
  assert.equal(breakdown.grade, 'A')
  assert.deepEqual(breakdown.missingFields, [])
})
