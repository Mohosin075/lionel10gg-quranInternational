import { Schema, model } from 'mongoose'
import { FaqModel, IFaq, IPublic, PublicModel } from './public.interface'

const publicSchema = new Schema<IPublic, PublicModel>(
  {
    content: { type: String, required: true },
    type: {
      type: String,
      required: true,
      index: true,
    },
    title: { type: String },
    lastUpdated: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  },
)

export const Public = model<IPublic, PublicModel>('Public', publicSchema)

const faqSchema = new Schema<IFaq, FaqModel>(
  {
    question: { type: String },
    answer: { type: String },
    createdAt: { type: Date },
    updatedAt: { type: Date },
  },
  {
    timestamps: true,
  },
)

export const Faq = model<IFaq, FaqModel>('Faq', faqSchema)
