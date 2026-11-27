import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface IProduct extends Document {
  userId: Types.ObjectId
  scanId: Types.ObjectId
  name: string
  servingSize: string | null
  score: number
  grade: 'A' | 'B' | 'C' | 'D'
  createdAt: Date
}

const productSchema = new Schema<IProduct>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scanId: { type: Schema.Types.ObjectId, ref: 'LabelScan', required: true, unique: true },
    name: { type: String, required: true, trim: true },
    servingSize: { type: String, default: null },
    score: { type: Number, required: true },
    grade: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  },
  { timestamps: true },
)

export const ProductModel = mongoose.model<IProduct>('Product', productSchema)
