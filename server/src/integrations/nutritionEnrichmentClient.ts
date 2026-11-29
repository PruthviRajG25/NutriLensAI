import axios from 'axios'
import type { NutritionFieldSet } from '../utils/healthLogic.js'
import {
  lookupOpenFoodFactsBarcode,
  type MappedBarcodeProduct,
  type MicronutrientFields,
} from './openFoodFactsClient.js'

interface OffSearchHit {
  code?: string
  product_name?: string
  states?: string[]
}

interface OffSearchResponse {
  hits?: OffSearchHit[]
}

interface UsdaFoodNutrient {
  nutrientId?: number
  nutrientName?: string
  unitName?: string
  value?: number
}

export interface UsdaFoodItem {
  fdcId?: number
  description?: string
  dataType?: string
  brandOwner?: string
  ingredients?: string
  foodNutrients?: UsdaFoodNutrient[]
}

interface UsdaSearchResponse {
  foods?: UsdaFoodItem[]
}

interface EnrichedMatch {
  extractedNutrition: NutritionFieldSet
  micronutrients: MicronutrientFields
  ingredients: string[]
  allergens: string[]
  matchedLabel: string
  sourceName: string
  isCategoryFallback: boolean
}

const PACKAGING_OR_SIZE_REGEX =
  /\b\d+(?:\.\d+)?\s*(?:gm|g|kg|ml|l|ltr|mg|mcg|ug|oz|lb|pcs|pc|pack|pkt)\b/gi
const PACKAGING_WORD_REGEX =
  /\b(?:gm|grm|can|jar|bottle|btl|pack|pkt|pouch|box|tin|bag|carton|sachet|tub|refill|combo|offer)\b/gi

/**
 * Extracts normalized search queries from a raw crowd-sourced barcode product title
 * such as "KISAN JAM STRAWBERRY 500GM" -> { exactQuery: "KISAN JAM STRAWBERRY", genericQuery: "JAM STRAWBERRY", tailQuery: "STRAWBERRY" }.
 */
export function buildNutritionSearchQueries(productName: string): {
  exactQuery: string
  genericQuery: string | null
  tailQuery: string | null
} {
  const withoutBrandSep = productName.includes('—')
    ? productName.split('—').slice(1).join(' ')
    : productName

  const cleaned = withoutBrandSep
    .replace(/[^\p{L}\p{N}\s.&/-]/gu, ' ')
    .replace(PACKAGING_OR_SIZE_REGEX, ' ')
    .replace(PACKAGING_WORD_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const exactQuery = cleaned || withoutBrandSep.trim() || productName.trim()
  const tokens = exactQuery.split(/\s+/).filter(Boolean)
  const genericQuery =
    tokens.length >= 3
      ? tokens.slice(1).join(' ')
      : tokens.length === 2
        ? tokens.slice(1).join(' ').length >= 4
          ? tokens.slice(1).join(' ')
          : null
        : null

  const lastToken = tokens.length >= 2 ? tokens[tokens.length - 1] : null
  const tailQuery =
    lastToken &&
    lastToken.length >= 4 &&
    lastToken.toLowerCase() !== genericQuery?.toLowerCase()
      ? lastToken
      : null

  return { exactQuery, genericQuery, tailQuery }
}

function roundNutrient(val: number | null): number | null {
  return val === null ? null : Math.round(val * 100) / 100
}

function findUsdaNutrient(
  nutrients: UsdaFoodNutrient[],
  ids: number[],
  expectedUnit?: 'KCAL' | 'G' | 'MG' | 'UG',
): number | null {
  for (const id of ids) {
    const match = nutrients.find((n) => n.nutrientId === id)
    if (
      match &&
      typeof match.value === 'number' &&
      Number.isFinite(match.value)
    ) {
      if (
        expectedUnit &&
        match.unitName &&
        match.unitName.toUpperCase() !== expectedUnit
      ) {
        if (expectedUnit === 'MG' && match.unitName.toUpperCase() === 'G') {
          return roundNutrient(match.value * 1000)
        }
        if (expectedUnit === 'G' && match.unitName.toUpperCase() === 'MG') {
          return roundNutrient(match.value / 1000)
        }
        if (expectedUnit === 'KCAL' && match.unitName.toUpperCase() === 'KJ') {
          return roundNutrient(match.value / 4.184)
        }
        continue
      }
      return roundNutrient(match.value)
    }
  }
  return null
}

export function mapUsdaFoodItem(
  productName: string,
  food: UsdaFoodItem,
): {
  extractedNutrition: NutritionFieldSet
  micronutrients: MicronutrientFields
  ingredients: string[]
} | null {
  const nutrients = food.foodNutrients ?? []
  const calories = findUsdaNutrient(nutrients, [1008, 2047, 2048], 'KCAL')
  if (calories === null) return null

  const extractedNutrition: NutritionFieldSet = {
    productName,
    servingSize: '100 g',
    calories,
    proteinG: findUsdaNutrient(nutrients, [1003], 'G'),
    carbohydratesG: findUsdaNutrient(nutrients, [1005], 'G'),
    totalFatG: findUsdaNutrient(nutrients, [1004], 'G'),
    saturatedFatG: findUsdaNutrient(nutrients, [1258], 'G'),
    transFatG: findUsdaNutrient(nutrients, [1257], 'G'),
    totalSugarG: findUsdaNutrient(nutrients, [2000, 1063], 'G'),
    addedSugarG: findUsdaNutrient(nutrients, [1235], 'G'),
    sodiumMg: findUsdaNutrient(nutrients, [1093], 'MG'),
  }

  const micronutrients: MicronutrientFields = {
    vitaminA_ug: findUsdaNutrient(nutrients, [1106], 'UG'),
    vitaminC_mg: findUsdaNutrient(nutrients, [1162], 'MG'),
    vitaminD_ug: findUsdaNutrient(nutrients, [1114], 'UG'),
    calcium_mg: findUsdaNutrient(nutrients, [1087], 'MG'),
    iron_mg: findUsdaNutrient(nutrients, [1089], 'MG'),
    potassium_mg: findUsdaNutrient(nutrients, [1092], 'MG'),
  }

  const ingredients = food.ingredients
    ? food.ingredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30)
    : []

  return {
    extractedNutrition,
    micronutrients,
    ingredients,
  }
}

async function searchOpenFoodFactsByQuery(
  query: string,
  productName: string,
  isCategoryFallback: boolean,
): Promise<EnrichedMatch | null> {
  try {
    const { data } = await axios.get<OffSearchResponse>(
      'https://search.openfoodfacts.org/search',
      {
        params: { q: query, page_size: 5 },
        timeout: 7000,
        headers: {
          'User-Agent': 'NutriLens-AI/1.0 (Academic Mini Project)',
        },
      },
    )
    const hits = data.hits ?? []
    const orderedHits = [...hits].sort((a, b) => {
      const aHas = a.states?.includes('en:nutrition-facts-completed') ? 0 : 1
      const bHas = b.states?.includes('en:nutrition-facts-completed') ? 0 : 1
      return aHas - bHas
    })

    for (const hit of orderedHits.slice(0, 3)) {
      if (!hit.code) continue
      try {
        const mapped = await lookupOpenFoodFactsBarcode(hit.code)
        if (mapped.extractedNutrition.calories !== null) {
          return {
            extractedNutrition: {
              ...mapped.extractedNutrition,
              productName,
            },
            micronutrients: mapped.micronutrients,
            ingredients: isCategoryFallback ? [] : mapped.ingredients,
            allergens: isCategoryFallback ? [] : mapped.allergens,
            matchedLabel: mapped.extractedNutrition.productName ?? query,
            sourceName: 'Open Food Facts',
            isCategoryFallback,
          }
        }
      } catch {
        continue
      }
    }
    return null
  } catch {
    return null
  }
}

function countPopulatedMicronutrients(m: MicronutrientFields): number {
  return Object.values(m).filter((v) => v !== null).length
}

function rankUsdaFoods(foods: UsdaFoodItem[]): UsdaFoodItem[] {
  return [...foods].sort((a, b) => {
    const aRef = a.dataType && a.dataType !== 'Branded' ? 0 : 1
    const bRef = b.dataType && b.dataType !== 'Branded' ? 0 : 1
    if (aRef !== bRef) return aRef - bRef
    const aCount = (a.foodNutrients ?? []).filter((n) =>
      [1087, 1089, 1092, 1106, 1114, 1162].includes(n.nutrientId ?? -1),
    ).length
    const bCount = (b.foodNutrients ?? []).filter((n) =>
      [1087, 1089, 1092, 1106, 1114, 1162].includes(n.nutrientId ?? -1),
    ).length
    return bCount - aCount
  })
}

async function searchUsdaByQuery(
  query: string,
  productName: string,
  isCategoryFallback: boolean,
  requireMicronutrients = false,
): Promise<EnrichedMatch | null> {
  try {
    const apiKey = process.env.USDA_API_KEY || 'DEMO_KEY'
    const { data } = await axios.get<UsdaSearchResponse>(
      'https://api.nal.usda.gov/fdc/v1/foods/search',
      {
        params: {
          api_key: apiKey,
          query,
          pageSize: 8,
        },
        timeout: 7000,
      },
    )
    for (const food of rankUsdaFoods(data.foods ?? [])) {
      const mapped = mapUsdaFoodItem(productName, food)
      if (!mapped) continue
      if (
        requireMicronutrients &&
        countPopulatedMicronutrients(mapped.micronutrients) === 0
      ) {
        continue
      }
      const label = food.brandOwner
        ? `${food.brandOwner} — ${food.description ?? query}`
        : (food.description ?? query)
      return {
        extractedNutrition: mapped.extractedNutrition,
        micronutrients: mapped.micronutrients,
        ingredients: isCategoryFallback ? [] : mapped.ingredients,
        allergens: [],
        matchedLabel: label,
        sourceName: 'USDA FoodData Central',
        isCategoryFallback,
      }
    }
    return null
  } catch {
    return null
  }
}

export async function enrichMissingMicronutrientsOnly(
  baseProduct: MappedBarcodeProduct,
): Promise<MappedBarcodeProduct> {
  const productName = baseProduct.extractedNutrition.productName?.trim()
  if (!productName) return baseProduct

  const { exactQuery, genericQuery, tailQuery } =
    buildNutritionSearchQueries(productName)
  const queries = [
    exactQuery,
    ...(genericQuery ? [genericQuery] : []),
    ...(tailQuery ? [tailQuery] : []),
  ]

  for (const q of queries) {
    const match = await searchUsdaByQuery(q, productName, true, true)
    if (!match) continue

    const merged: MicronutrientFields = {
      vitaminA_ug:
        baseProduct.micronutrients.vitaminA_ug ??
        match.micronutrients.vitaminA_ug,
      vitaminC_mg:
        baseProduct.micronutrients.vitaminC_mg ??
        match.micronutrients.vitaminC_mg,
      vitaminD_ug:
        baseProduct.micronutrients.vitaminD_ug ??
        match.micronutrients.vitaminD_ug,
      calcium_mg:
        baseProduct.micronutrients.calcium_mg ?? match.micronutrients.calcium_mg,
      iron_mg: baseProduct.micronutrients.iron_mg ?? match.micronutrients.iron_mg,
      potassium_mg:
        baseProduct.micronutrients.potassium_mg ??
        match.micronutrients.potassium_mg,
    }

    if (countPopulatedMicronutrients(merged) > 0) {
      return {
        ...baseProduct,
        micronutrients: merged,
        warnings: [
          ...baseProduct.warnings,
          `Vitamins & Minerals per 100 g were supplemented from USDA FoodData Central ("${match.matchedLabel}") because this barcode entry omitted micronutrients.`,
        ],
      }
    }
  }

  return baseProduct
}

export async function enrichProductNutritionByName(
  baseProduct: MappedBarcodeProduct,
): Promise<MappedBarcodeProduct> {
  const productName = baseProduct.extractedNutrition.productName?.trim()
  if (!productName) return baseProduct

  const { exactQuery, genericQuery, tailQuery } =
    buildNutritionSearchQueries(productName)

  const match =
    (await searchOpenFoodFactsByQuery(exactQuery, productName, false)) ??
    (await searchUsdaByQuery(exactQuery, productName, false)) ??
    (genericQuery
      ? ((await searchOpenFoodFactsByQuery(genericQuery, productName, true)) ??
        (await searchUsdaByQuery(genericQuery, productName, true)))
      : null) ??
    (tailQuery ? await searchUsdaByQuery(tailQuery, productName, true) : null)

  if (!match) {
    return baseProduct
  }

  const enrichedProduct: MappedBarcodeProduct = {
    barcode: baseProduct.barcode,
    extractedNutrition: {
      ...match.extractedNutrition,
      servingSize:
        baseProduct.extractedNutrition.servingSize &&
        match.extractedNutrition.servingSize === '100 g'
          ? `100 g (pack: ${baseProduct.extractedNutrition.servingSize})`
          : match.extractedNutrition.servingSize,
    },
    micronutrients: match.micronutrients,
    ingredients: match.ingredients,
    allergens: match.allergens,
    warnings: [
      match.isCategoryFallback
        ? `Product identified from barcode-list.com ("${productName}"). Exact barcode nutrition was missing, so reference values per 100 g were pre-filled from "${match.matchedLabel}" via ${match.sourceName} — verify against your physical package label before confirming.`
        : `Product identified from barcode-list.com ("${productName}"). Nutrition values per 100 g were matched from "${match.matchedLabel}" via ${match.sourceName} — verify against your physical package label before confirming.`,
    ],
  }

  if (countPopulatedMicronutrients(enrichedProduct.micronutrients) === 0) {
    return await enrichMissingMicronutrientsOnly(enrichedProduct)
  }

  return enrichedProduct
}
