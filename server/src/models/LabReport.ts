import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface ILabReport extends Document {
  userId: Types.ObjectId
  fileName: string
  mimeType: string
  reportDate: string | null
  status: 'draft' | 'confirmed'
  extractionMethod: 'pymupdf' | 'tesseract' | 'manual'
  warnings: string[]
  createdAt: Date
  updatedAt: Date
}

const labReportSchema = new Schema<ILabReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true },
    reportDate: { type: String, default: null },
    status: { type: String, enum: ['draft', 'confirmed'], default: 'draft' },
    extractionMethod: {
      type: String,
      enum: ['pymupdf', 'tesseract', 'manual'],
      default: 'pymupdf',
    },
    warnings: { type: [String], default: [] },
  },
  { timestamps: true },
)

labReportSchema.index({ userId: 1, createdAt: -1 })

export const LabReportModel = mongoose.model<ILabReport>(
  'LabReport',
  labReportSchema,
)
