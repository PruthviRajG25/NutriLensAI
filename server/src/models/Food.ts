import mongoose, { Schema, type Document } from 'mongoose'

export interface IFood extends Document {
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

const foodSchema = new Schema<IFood>(
  {
    foodId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    dietaryTags: { type: [String], default: [] },
    allergens: { type: [String], default: [] },
    calories: { type: Number, required: true },
    proteinG: { type: Number, required: true },
    carbsG: { type: Number, required: true },
    fatG: { type: Number, required: true },
    fiberG: { type: Number, required: true },
    sugarG: { type: Number, required: true },
    sodiumMg: { type: Number, required: true },
  },
  { timestamps: true },
)

export const FoodModel = mongoose.model<IFood>('Food', foodSchema)
