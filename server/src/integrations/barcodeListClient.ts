import axios from 'axios'
import type {
  MappedBarcodeProduct,
  MicronutrientFields,
} from './openFoodFactsClient.js'

const EMPTY_MICRONUTRIENTS: MicronutrientFields = {
  vitaminA_ug: null,
  vitaminC_mg: null,
  vitaminD_ug: null,
  calcium_mg: null,
  iron_mg: null,
  potassium_mg: null,
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const code = Number(dec)
      return Number.isFinite(code) ? String.fromCharCode(code) : ''
    })
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function extractServingHint(productName: string): string | null {
  const match = /\b(\d+(?:\.\d+)?\s?(?:ml|l|g|kg|oz))\b/i.exec(productName)
  return match ? match[1].replace(/\s+/g, ' ').trim() : null
}

/**
 * Parses HTML from barcode-list.com search results and maps product identity
 * without fabricating any missing nutritional metrics.
 */
export function parseBarcodeListHtml(
  barcode: string,
  html: string,
): MappedBarcodeProduct | null {
  const tableMatch =
    /<table[^>]*class=["'][^"']*randomBarcodes[^"']*["'][^>]*>([\s\S]*?)<\/table>/i.exec(
      html,
    )

  let productName: string | null = null
  const alternateNames: string[] = []

  if (tableMatch) {
    const rowMatches = tableMatch[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)
    for (const row of rowMatches) {
      const cells: string[] = []
      const cellMatches = row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)
      for (const cell of cellMatches) {
        cells.push(stripTags(cell[1]))
      }
      if (cells.length < 3) continue
      const rowBarcode = cells[1]?.replace(/\s+/g, '')
      const rowName = cells[2]?.trim()
      if (!rowName) continue
      if (rowBarcode && rowBarcode !== barcode) continue

      if (!productName) {
        productName = rowName
      } else if (
        rowName.toLowerCase() !== productName.toLowerCase() &&
        alternateNames.length < 4
      ) {
        alternateNames.push(rowName)
      }
    }
  }

  if (!productName) {
    const headingMatch =
      /<h1[^>]*class=["'][^"']*pageTitle[^"']*["'][^>]*>([\s\S]*?)<\/h[12]>/i.exec(
        html,
      )
    if (headingMatch) {
      const heading = stripTags(headingMatch[1])
      if (!/^search\s+for\s*:/i.test(heading)) {
        const prefix = heading.split(/\s*-\s*Barcode\s*:/i)[0]?.trim()
        if (prefix && !/^search\s+for/i.test(prefix)) {
          productName = prefix
        }
      }
    }
  }

  if (!productName) {
    return null
  }

  const warnings = [
    `Product identified from barcode-list.com ("${productName}"). Nutrition facts are not provided by barcode-list.com — enter values from the package label or scan a label photo before confirming.`,
  ]
  if (alternateNames.length > 0) {
    warnings.push(
      `Other matching names on barcode-list.com: ${alternateNames.join(', ')}.`,
    )
  }

  return {
    barcode,
    extractedNutrition: {
      productName,
      servingSize: extractServingHint(productName),
      calories: null,
      proteinG: null,
      carbohydratesG: null,
      totalFatG: null,
      saturatedFatG: null,
      transFatG: null,
      totalSugarG: null,
      addedSugarG: null,
      sodiumMg: null,
    },
    micronutrients: { ...EMPTY_MICRONUTRIENTS },
    ingredients: [],
    allergens: [],
    warnings,
  }
}

export async function lookupBarcodeListCom(
  barcode: string,
): Promise<MappedBarcodeProduct | null> {
  try {
    const { data } = await axios.get<string>(
      `https://barcode-list.com/barcode/EN/Search.htm?barcode=${encodeURIComponent(barcode)}`,
      {
        timeout: 10000,
        responseType: 'text',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
      },
    )
    if (typeof data !== 'string') return null
    return parseBarcodeListHtml(barcode, data)
  } catch {
    return null
  }
}
