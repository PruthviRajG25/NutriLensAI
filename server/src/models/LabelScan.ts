import mongoose, { Schema, type Document, type Types } from 'mongoose'
import type { MicronutrientFields } from '../integrations/openFoodFactsClient.js'
import type { NutritionFieldSet, ScoreBreakdown } from '../utils/healthLogic.js'

export interface ILabelScan extends Document {
  userId: Types.ObjectId
  source: 'ocr' | 'barcode'
  barcode: string | null
  status: 'draft' | 'confirmed'
  extractedNutrition: NutritionFieldSet
  confirmedNutrition: NutritionFieldSet | null
  micronutrients: MicronutrientFields | null
  ingredients: string[]
  allergens: string[]
  scoreBreakdown: ScoreBreakdown | null
  confidence: number | null
  warnings: string[]
  createdAt: Date
  updatedAt: Date
}

const nutritionFieldsSchema = new Schema<NutritionFieldSet>(
  {
    productName: { type: String, default: null },
    servingSize: { type: String, default: null },
    calories: { type: Number, default: null },
    proteinG: { type: Number, default: null },
    carbohydratesG: { type: Number, default: null },
    totalFatG: { type: Number, default: null },
    saturatedFatG: { type: Number, default: null },
    transFatG: { type: Number, default: null },
    totalSugarG: { type: Number, default: null },
    addedSugarG: { type: Number, default: null },
    sodiumMg: { type: Number, default: null },
  },
  { _id: false },
)

const micronutrientsSchema = new Schema<MicronutrientFields>(
  {
    vitaminA_ug: { type: Number, default: null },
    vitaminC_mg: { type: Number, default: null },
    vitaminD_ug: { type: Number, default: null },
    calcium_mg: { type: Number, default: null },
    iron_mg: { type: Number, default: null },
    potassium_mg: { type: Number, default: null },
  },
  { _id: false },
)

const labelScanSchema = new Schema<ILabelScan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    source: { type: String, enum: ['ocr', 'barcode'], default: 'ocr' },
    barcode: { type: String, default: null },
    status: { type: String, enum: ['draft', 'confirmed'], default: 'draft' },
    extractedNutrition: { type: nutritionFieldsSchema, required: true },
    confirmedNutrition: { type: nutritionFieldsSchema, default: null },
    micronutrients: { type: micronutrientsSchema, default: null },
    ingredients: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    scoreBreakdown: {
      type: {
        score: Number,
        grade: { type: String, enum: ['A', 'B', 'C', 'D'] },
        positives: [String],
        concerns: [String],
        missingFields: [String],
      },
      default: null,
      _id: false,
    },
    confidence: { type: Number, default: null },
    warnings: { type: [String], default: [] },
  },
  { timestamps: true },
)

labelScanSchema.index({ userId: 1, createdAt: -1 })

export const LabelScanModel = mongoose.model<ILabelScan>(
  'LabelScan',
  labelScanSchema,
)
