import { z } from 'zod'

const contactZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Name is required',
    }),
    email: z
      .string({
        required_error: 'Email is required',
      })
      .email('Invalid email format'),
    phone: z.string({
      required_error: 'Phone number is required',
    }),
    country: z.string({
      required_error: 'Country is required',
    }),
    message: z.string({
      required_error: 'Message is required',
    }),
  }),
})

export const PublicValidation = {
  create: z.object({
    body: z.object({
      content: z.string({ required_error: 'Content is required' }),
      type: z.string({ required_error: 'Type is required' }),
      title: z.string().optional(),
    }),
  }),

  update: z.object({
    body: z.object({
      content: z.string().optional(),
      type: z.string().optional(),
      title: z.string().optional(),
    }),
  }),
  contactZodSchema,
}

export const FaqValidations = {
  create: z.object({
    body: z.object({
      question: z.string(),
      answer: z.string(),
    }),
  }),

  update: z.object({
    body: z.object({
      question: z.string().optional(),
      answer: z.string().optional(),
    }),
  }),
}

export const updatePublicZodSchema = z.object({
  body: z.object({
    content: z.string(),
    title: z.string().optional(),
  }),
})
