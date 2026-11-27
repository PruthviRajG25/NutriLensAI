import mongoose, { Schema, type Document, type Types } from 'mongoose'

export interface IChatSession extends Document {
  userId: Types.ObjectId
  title: string
  messages: Array<{
    role: 'user' | 'assistant'
    content: string
    sources?: Array<{
      title: string
      organization: string
      snippet: string
    }>
    createdAt: Date
  }>
  createdAt: Date
  updatedAt: Date
}

const chatSessionSchema = new Schema<IChatSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Nutrition Consultation' },
    messages: {
      type: [
        {
          role: { type: String, enum: ['user', 'assistant'], required: true },
          content: { type: String, required: true },
          sources: {
            type: [
              {
                title: String,
                organization: String,
                snippet: String,
              },
            ],
            default: [],
          },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
)

export const ChatSessionModel = mongoose.model<IChatSession>(
  'ChatSession',
  chatSessionSchema,
)
