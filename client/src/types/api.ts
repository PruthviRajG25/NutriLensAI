export interface ApiErrorDetail {
  field?: string
  message: string
}

export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: ApiErrorDetail[]
  }
}

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface AuthResult {
  user: AuthUser
  token: string | null
  isMock: boolean
}

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

export interface HealthProfile {
  age: number | null
  heightCm: number | null
  weightKg: number | null
  activityLevel: ActivityLevel
  dietaryPreferences: string[]
  allergies: string[]
  healthGoals: string[]
  updatedAt?: string
}

export interface BmiResult {
  bmi: number
  category: 'Underweight' | 'Normal weight' | 'Overweight' | 'Obesity'
  disclaimer: string
  recordedAt: string
}

export interface NutritionFields {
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

export interface NutritionScoreBreakdown {
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  positives: string[]
  concerns: string[]
  missingFields: string[]
}

export interface MicronutrientFields {
  vitaminA_ug: number | null
  vitaminC_mg: number | null
  vitaminD_ug: number | null
  calcium_mg: number | null
  iron_mg: number | null
  potassium_mg: number | null
}

export interface LabelScan {
  id: string
  source?: 'ocr' | 'barcode'
  barcode?: string | null
  status: 'draft' | 'confirmed'
  extractedNutrition: NutritionFields
  confirmedNutrition: NutritionFields | null
  micronutrients?: MicronutrientFields | null
  ingredients: string[]
  allergens: string[]
  scoreBreakdown: NutritionScoreBreakdown | null
  confidence: number | null
  warnings: string[]
  createdAt: string
}

export interface ProductComparisonResult {
  scans: LabelScan[]
  winnerScanId: string | null
  summary: string
}

export interface LabMarker {
  id: string
  markerName: string
  value: string | null
  unit: string | null
  referenceRange: string | null
  uncertain: boolean
  confirmed: boolean
}

export interface LabReport {
  id: string
  fileName: string
  reportDate: string | null
  status: 'draft' | 'confirmed'
  extractionMethod: 'pymupdf' | 'tesseract' | 'manual'
  markers: LabMarker[]
  warnings: string[]
  createdAt: string
}

export interface RecommendedFood {
  foodId: string
  name: string
  category: string
  dietaryTags: string[]
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  sugarG: number
  sodiumMg: number
  score: number
  reason: string
  aiExplanation?: string | null
}

export interface RecommendationResponse {
  id: string
  excludedAllergies: string[]
  appliedPreferences: string[]
  items: RecommendedFood[]
  createdAt: string
}

export interface ChatSource {
  title: string
  organization: string
  snippet: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: ChatSource[]
  createdAt: string
}

export interface ChatResponse {
  sessionId: string
  reply: string
  sources: ChatSource[]
  disclaimer: string
}

export interface TrackingPoint {
  id: string
  date: string
  weightKg: number
  bmi: number
  category: string
}

export interface TrackingTrends {
  bmiHistory: TrackingPoint[]
  weightHistory: TrackingPoint[]
  recentScans: LabelScan[]
  recentReports: LabReport[]
}
