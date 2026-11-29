import assert from 'node:assert/strict'
import test from 'node:test'
import { parseBarcodeListHtml } from '../src/integrations/barcodeListClient.ts'
import {
  buildNutritionSearchQueries,
  mapUsdaFoodItem,
} from '../src/integrations/nutritionEnrichmentClient.ts'
import { mapOpenFoodFactsProduct } from '../src/integrations/openFoodFactsClient.ts'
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

test('mapOpenFoodFactsProduct converts sodium g to mg and keeps missing vitamins null', () => {
  const mapped = mapOpenFoodFactsProduct('3017620422003', {
    status: 1,
    product: {
      product_name: 'Nutella',
      brands: 'Ferrero',
      allergens_tags: ['en:milk', 'en:nuts'],
      ingredients_text: 'sugar, palm oil, hazelnuts',
      nutriments: {
        'energy-kcal_100g': 539,
        proteins_100g: 6.3,
        carbohydrates_100g: 57.5,
        fat_100g: 30.9,
        'saturated-fat_100g': 10.6,
        sugars_100g: 56.3,
        sodium_100g: 0.0428,
        sodium_unit: 'g',
      },
    },
  })

  assert.equal(mapped.extractedNutrition.calories, 539)
  assert.equal(mapped.extractedNutrition.sodiumMg, 42.8)
  assert.equal(mapped.extractedNutrition.transFatG, null)
  assert.equal(mapped.micronutrients.vitaminC_mg, null)
  assert.deepEqual(mapped.allergens, ['milk', 'nuts'])
})

test('parseBarcodeListHtml extracts product name and keeps nutrition values null', () => {
  const html = `
    <h1 class="pageTitle">COCA COLA 330ML CAN - Barcode: 5449000000996</h2>
    <table class="randomBarcodes">
      <tr><th>Nr</th><th>Barcode</th><th>Product Name</th><th>Measure</th><th>Rating</th></tr>
      <tr class="even">
        <td>1</td>
        <td> 5449000000996</td>
        <td> COCA COLA 330ML CAN</td>
        <td>ITEM</td>
        <td>58</td>
      </tr>
      <tr class=" odd">
        <td>2</td>
        <td> 5449000000996</td>
        <td> COKE 330ML</td>
        <td>ITEM</td>
        <td>7</td>
      </tr>
    </table>
  `
  const mapped = parseBarcodeListHtml('5449000000996', html)
  assert.ok(mapped !== null)
  assert.equal(mapped.extractedNutrition.productName, 'COCA COLA 330ML CAN')
  assert.equal(mapped.extractedNutrition.servingSize, '330ML')
  assert.equal(mapped.extractedNutrition.calories, null)
  assert.equal(mapped.extractedNutrition.totalSugarG, null)
  assert.ok(mapped.warnings[0].includes('barcode-list.com'))
})

test('parseBarcodeListHtml returns null for empty search results', () => {
  const html = `
    <h1 class="pageTitle">Search For:8901063092617</h2>
    <p>Search Results For <b>Barcode: 8901063092617</b></p>
  `
  assert.equal(parseBarcodeListHtml('8901063092617', html), null)
})

test('buildNutritionSearchQueries strips pack sizes and creates category fallback', () => {
  const q = buildNutritionSearchQueries('KISAN JAM STRAWBERRY 500GM')
  assert.equal(q.exactQuery, 'KISAN JAM STRAWBERRY')
  assert.equal(q.genericQuery, 'JAM STRAWBERRY')
})

test('mapUsdaFoodItem maps macro and sodium values while keeping missing nutrients null', () => {
  const res = mapUsdaFoodItem('KISAN JAM STRAWBERRY 500GM', {
    description: 'STRAWBERRY JAM',
    foodNutrients: [
      { nutrientId: 1008, unitName: 'KCAL', value: 247 },
      { nutrientId: 1003, unitName: 'G', value: 0 },
      { nutrientId: 1005, unitName: 'G', value: 60 },
      { nutrientId: 1004, unitName: 'G', value: 0 },
      { nutrientId: 2000, unitName: 'G', value: 53.3 },
      { nutrientId: 1093, unitName: 'MG', value: 10 },
    ],
  })
  assert.ok(res !== null)
  assert.equal(res.extractedNutrition.productName, 'KISAN JAM STRAWBERRY 500GM')
  assert.equal(res.extractedNutrition.calories, 247)
  assert.equal(res.extractedNutrition.carbohydratesG, 60)
  assert.equal(res.extractedNutrition.totalSugarG, 53.3)
  assert.equal(res.extractedNutrition.sodiumMg, 10)
  assert.equal(res.extractedNutrition.addedSugarG, null)
})
