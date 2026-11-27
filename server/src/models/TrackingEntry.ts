import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface ITrackingEntry extends Document {
  userId: Types.ObjectId
  type: 'bmi' | 'weight'
  heightCm: number
  weightKg: number
  bmi: number
  category: string
  recordedAt: Date
}

const trackingEntrySchema = new Schema<ITrackingEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['bmi', 'weight'], default: 'bmi' },
    heightCm: { type: Number, required: true },
    weightKg: { type: Number, required: true },
    bmi: { type: Number, required: true },
    category: { type: String, required: true },
    recordedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
)

trackingEntrySchema.index({ userId: 1, recordedAt: 1 })

export const TrackingEntryModel = mongoose.model<ITrackingEntry>(
  'TrackingEntry',
  trackingEntrySchema,
)
