export type VoiceLang = 'en' | 'hi' | 'kn'

interface FoodNutritionEntry {
  name: string
  hiName: string
  knName: string
  aliases: string[]
  servingDesc: string
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
}

const VERIFIED_FOODS: FoodNutritionEntry[] = [
  {
    name: 'Idli',
    hiName: 'इडली',
    knName: 'ಇಡ್ಲಿ',
    aliases: ['idli', 'idlis', 'इडली', 'ಇಡ್ಲಿ'],
    servingDesc: '1 steamed idli (45g)',
    calories: 58,
    proteinG: 2.0,
    carbsG: 11.8,
    fatG: 0.3,
    fiberG: 0.8,
  },
  {
    name: 'Sambar',
    hiName: 'सांभर',
    knName: 'ಸಾಂಬಾರ್',
    aliases: ['sambar', 'सांभर', 'ಸಾಂಬಾರ್'],
    servingDesc: '1 bowl (150ml)',
    calories: 112,
    proteinG: 4.8,
    carbsG: 16.5,
    fatG: 2.8,
    fiberG: 3.4,
  },
  {
    name: 'Masala Dosa',
    hiName: 'मसाला डोसा',
    knName: 'ಮಸಾಲೆ ದೋಸೆ',
    aliases: ['dosa', 'masala dosa', 'डोसा', 'ದೋಸೆ'],
    servingDesc: '1 dosa (140g)',
    calories: 250,
    proteinG: 5.8,
    carbsG: 38.0,
    fatG: 8.2,
    fiberG: 2.9,
  },
  {
    name: 'Rolled Oats',
    hiName: 'ओट्स',
    knName: 'ಓಟ್ಸ್',
    aliases: ['oats', 'oatmeal', 'rolled oats', 'ओट्स', 'ಓಟ್ಸ್'],
    servingDesc: '1 bowl (40g dry)',
    calories: 152,
    proteinG: 5.4,
    carbsG: 27.0,
    fatG: 2.8,
    fiberG: 4.2,
  },
  {
    name: 'Chickpea Quinoa Bowl',
    hiName: 'छोले क्विनोआ बाउल',
    knName: 'ಕಡಲೆ ಕ್ವಿನೋವಾ ಬೌಲ್',
    aliases: ['chickpea', 'quinoa', 'chana', 'chole', 'छोले'],
    servingDesc: '1 bowl (280g)',
    calories: 420,
    proteinG: 18.0,
    carbsG: 54.0,
    fatG: 14.0,
    fiberG: 11.0,
  },
  {
    name: 'Paneer Tikka',
    hiName: 'पनीर टिक्का',
    knName: 'ಪನೀರ್ ಟಿಕ್ಕಾ',
    aliases: ['paneer', 'पनीर', 'ಪನೀರ್'],
    servingDesc: '100g serving',
    calories: 265,
    proteinG: 18.3,
    carbsG: 4.5,
    fatG: 19.5,
    fiberG: 0.5,
  },
  {
    name: 'Roti / Chapati',
    hiName: 'रोटी',
    knName: 'ರೊಟ್ಟಿ',
    aliases: ['roti', 'rotis', 'chapati', 'phulka', 'रोटी', 'ರೊಟ್ಟಿ'],
    servingDesc: '1 whole-wheat roti (35g)',
    calories: 104,
    proteinG: 3.3,
    carbsG: 20.5,
    fatG: 1.1,
    fiberG: 2.7,
  },
  {
    name: 'Almonds',
    hiName: 'बादाम',
    knName: 'ಬಾದಾಮಿ',
    aliases: ['almond', 'almonds', 'बादाम', 'ಬಾದಾಮಿ'],
    servingDesc: '10 almonds (14g)',
    calories: 82,
    proteinG: 3.0,
    carbsG: 3.0,
    fatG: 7.1,
    fiberG: 1.8,
  },
]

const NUMBER_WORDS: Record<string, number> = {
  one: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, half: 0.5,
  ek: 1, एक: 1, do: 2, दो: 2, teen: 3, तीन: 3, char: 4, चार: 4,
  ondu: 1, ಒಂದು: 1, eradu: 2, ಎರಡು: 2, mooru: 3, ಮೂರು: 3, nalku: 4, ನಾಲ್ಕು: 4,
}

export function detectVoiceLanguage(text: string, preferred: VoiceLang = 'en'): VoiceLang {
  if (/[\u0900-\u097F]/.test(text)) return 'hi'
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'
  return preferred
}

function extractQuantity(text: string, keyword: string): number {
  const lower = text.toLowerCase()
  const idx = lower.indexOf(keyword.toLowerCase())
  if (idx === -1) return 1
  const prefix = lower.slice(Math.max(0, idx - 22), idx).trim()
  const tokens = prefix.split(/\s+/)
  const last = tokens[tokens.length - 1] || ''
  const num = Number.parseFloat(last)
  if (!Number.isNaN(num) && num > 0 && num <= 20) return num
  return NUMBER_WORDS[last] ?? 1
}

export interface VoiceAgentResponse {
  reply: string
  language: VoiceLang
  model: string
  latencyMs: number
  matchedFoods?: Array<{
    name: string
    quantity: number
    calories: number
    proteinG: number
  }>
}

export function runQuickVoiceAgent(
  message: string,
  preferredLanguage: VoiceLang = 'en',
): VoiceAgentResponse {
  const start = Date.now()
  const lang = detectVoiceLanguage(message, preferredLanguage)
  const lower = message.toLowerCase()

  // 1. Instant verified food & quantity calculation
  const matched: Array<{
    food: FoodNutritionEntry
    quantity: number
    calories: number
    proteinG: number
    carbsG: number
    fatG: number
    fiberG: number
  }> = []

  for (const food of VERIFIED_FOODS) {
    const hit = food.aliases.find(
      (alias) => lower.includes(alias.toLowerCase()) || message.includes(alias),
    )
    if (hit) {
      const quantity = extractQuantity(message, hit)
      matched.push({
        food,
        quantity,
        calories: Math.round(food.calories * quantity),
        proteinG: Math.round(food.proteinG * quantity * 10) / 10,
        carbsG: Math.round(food.carbsG * quantity * 10) / 10,
        fatG: Math.round(food.fatG * quantity * 10) / 10,
        fiberG: Math.round(food.fiberG * quantity * 10) / 10,
      })
    }
  }

  if (matched.length > 0) {
    const totals = matched.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        proteinG: Math.round((acc.proteinG + m.proteinG) * 10) / 10,
        carbsG: Math.round((acc.carbsG + m.carbsG) * 10) / 10,
        fatG: Math.round((acc.fatG + m.fatG) * 10) / 10,
        fiberG: Math.round((acc.fiberG + m.fiberG) * 10) / 10,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 },
    )

    let reply = ''
    if (lang === 'hi') {
      const items = matched
        .map((m) => `${m.quantity} ${m.food.hiName} (${m.calories} kcal)`)
        .join(', ')
      reply = `${items}। कुल: ${totals.calories} कैलोरी, ${totals.proteinG}g प्रोटीन, ${totals.carbsG}g कार्ब्स, ${totals.fatG}g फैट और ${totals.fiberG}g फाइबर।`
    } else if (lang === 'kn') {
      const items = matched
        .map((m) => `${m.quantity} ${m.food.knName} (${m.calories} kcal)`)
        .join(', ')
      reply = `${items}. ಒಟ್ಟು: ${totals.calories} ಕ್ಯಾಲೋರಿ, ${totals.proteinG}g ಪ್ರೋಟೀನ್, ${totals.carbsG}g ಕಾರ್ಬ್ಸ್, ${totals.fatG}g ಕೊಬ್ಬು ಮತ್ತು ${totals.fiberG}g ಫೈಬರ್.`
    } else {
      const items = matched
        .map((m) => `${m.quantity}x ${m.food.name} (${m.calories} kcal)`)
        .join(', ')
      reply = `${items}. Total: ${totals.calories} kcal · ${totals.proteinG}g protein · ${totals.carbsG}g carbs · ${totals.fatG}g fat · ${totals.fiberG}g fibre.`
    }

    return {
      reply,
      language: lang,
      model: 'nutrivoice-verified-engine',
      latencyMs: Math.max(1, Date.now() - start),
      matchedFoods: matched.map((m) => ({
        name: m.food.name,
        quantity: m.quantity,
        calories: m.calories,
        proteinG: m.proteinG,
      })),
    }
  }

  // 2. Quick & precise nutrition, label & lab Q&A
  let reply = ''
  if (lower.includes('granola') || lower.includes('49/100') || lower.includes('65/100')) {
    reply =
      'Honey Nut Granola scores 49/100 (Grade D) mainly because 18% of its weight comes from added glucose & honey syrup (~9.8g added sugar per 45g serving) plus refined palmolein oil. Swap to Wholegrain Rolled Oats (93/100) with fresh berries for sustained energy.'
  } else if (lower.includes('compare') || lower.includes('cereal')) {
    reply =
      'Wholegrain Rolled Oats (93/100, 0g added sugar, 10.5g fibre/100g) beats Honey Nut Granola (49/100, 21.8g added sugar/100g) for steady blood sugar and higher satiety.'
  } else if (lower.includes('vitamin d') || lower.includes('22 ng')) {
    reply =
      'Your sample Wellness Blood Panel shows Vitamin D at 22 ng/mL (reference: 30–100 ng/mL). 15–20 minutes of morning sunlight, fortified milk/yogurt, and clinician-guided supplementation can help restore optimal levels.'
  } else if (lower.includes('hba1c') || lower.includes('glucose')) {
    reply =
      'HbA1c reflects your average blood sugar over the past 2–3 months (normal <5.7%). Pair high-fibre foods like oats, chickpeas, and vegetables with protein to keep post-meal glucose steady.'
  } else if (lower.includes('snack') || lower.includes('healthier') || lower.includes('alternative')) {
    reply =
      'For an everyday snack, try Dry Roasted Almonds (82/100, 6g protein per 28g) or a Fresh Fruit & Yogurt Bowl (240 kcal, 13g protein) instead of sweetened granola.'
  } else if (lower.includes('ingredient')) {
    reply =
      'Ingredients are listed heaviest-first. Watch for free sugars (glucose syrup, honey, invert sugar) or palmolein oil in the top three items—whole grains, nuts, and pulses at the top indicate cleaner nutrition.'
  } else if (lang === 'hi') {
    reply =
      'मैं न्यूट्रीवॉइस हूँ! मुझसे किसी भी भोजन (जैसे "2 इडली और 1 कटोरी सांभर"), फूड लेबल या लैब रिपोर्ट के बारे में पूछें।'
  } else if (lang === 'kn') {
    reply =
      'ನಾನು ನ್ಯೂಟ್ರಿವಾಯ್ಸ್! ನೀವು ತಿಂದ ಆಹಾರ (ಉದಾ: "2 ಇಡ್ಲಿ ಮತ್ತು 1 ಬೌಲ್ ಸಾಂಬಾರ್"), ಫುಡ್ ಲೇಬಲ್ ಅಥವಾ ಲ್ಯಾಬ್ ವರದಿಯ ಬಗ್ಗೆ ಕೇಳಿ.'
  } else {
    reply =
      'Ask me about any meal (e.g. "2 idlis and 1 bowl sambar"), a food label score, or a lab marker like Vitamin D or HbA1c—I will give you a quick, precise breakdown.'
  }

  return {
    reply,
    language: lang,
    model: 'nutrivoice-verified-engine',
    latencyMs: Math.max(1, Date.now() - start),
  }
}
