import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface IHealthProfile extends Document {
  userId: Types.ObjectId
  age: number | null
  heightCm: number | null
  weightKg: number | null
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
  dietaryPreferences: string[]
  allergies: string[]
  healthGoals: string[]
  createdAt: Date
  updatedAt: Date
}

const healthProfileSchema = new Schema<IHealthProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    age: { type: Number, default: null, min: 10, max: 120 },
    heightCm: { type: Number, default: null, min: 80, max: 250 },
    weightKg: { type: Number, default: null, min: 20, max: 300 },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'],
      default: 'moderate',
    },
    dietaryPreferences: { type: [String], default: [] },
    allergies: { type: [String], default: [] },
    healthGoals: { type: [String], default: [] },
  },
  { timestamps: true },
)

export const HealthProfileModel = mongoose.model<IHealthProfile>(
  'HealthProfile',
  healthProfileSchema,
)
