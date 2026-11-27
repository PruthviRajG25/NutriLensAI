import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface ILabMarker extends Document {
  userId: Types.ObjectId
  reportId: Types.ObjectId
  markerName: string
  value: string | null
  unit: string | null
  referenceRange: string | null
  uncertain: boolean
  confirmed: boolean
}

const labMarkerSchema = new Schema<ILabMarker>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reportId: { type: Schema.Types.ObjectId, ref: 'LabReport', required: true, index: true },
    markerName: { type: String, required: true, trim: true },
    value: { type: String, default: null },
    unit: { type: String, default: null },
    referenceRange: { type: String, default: null },
    uncertain: { type: Boolean, default: false },
    confirmed: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const LabMarkerModel = mongoose.model<ILabMarker>(
  'LabMarker',
  labMarkerSchema,
)
