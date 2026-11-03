import { Model } from 'mongoose'

export type IPublic = {
  _id?: string
  content: string
  type: string
  title?: string
  lastUpdated?: Date
  createdAt?: Date
  updatedAt?: Date
}

export interface IContact {
  name: string
  email: string
  phone: string
  country: string
  message: string
  createdAt?: Date
  updatedAt?: Date
}
export type PublicModel = Model<IPublic>

export type IFaq = {
  question: string
  answer: string
  createdAt: Date
  updatedAt: Date
}

export type FaqModel = Model<IFaq>
