import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface IRecommendation extends Document {
  userId: Types.ObjectId
  excludedAllergies: string[]
  appliedPreferences: string[]
  items: Array<{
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
  }>
  createdAt: Date
}

const recommendationSchema = new Schema<IRecommendation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    excludedAllergies: { type: [String], default: [] },
    appliedPreferences: { type: [String], default: [] },
    items: {
      type: [
        {
          foodId: String,
          name: String,
          category: String,
          dietaryTags: [String],
          calories: Number,
          proteinG: Number,
          carbsG: Number,
          fatG: Number,
          fiberG: Number,
          sugarG: Number,
          sodiumMg: Number,
          score: Number,
          reason: String,
          aiExplanation: { type: String, default: null },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
)

export const RecommendationModel = mongoose.model<IRecommendation>(
  'Recommendation',
  recommendationSchema,
)
