import { StatusCodes } from 'http-status-codes'
import ApiError from '../../../errors/ApiError'
import { IContact, IFaq, IPublic } from './public.interface'
import { Faq, Public } from './public.model'
import { User } from '../user/user.model'
import { emailHelper } from '../../../helpers/emailHelper'
import { DEFAULT_POLICY_CONTENT, POLICY_META } from './public.constants'

const resolveQueryTypes = (type: string): string[] => {
  const normalized = type.trim().toLowerCase()
  if (normalized === 'terms-and-conditions' || normalized === 'terms-and-condition') {
    return ['terms-and-conditions', 'terms-and-condition']
  }
  if (normalized === 'data-deletion' || normalized === 'account-deletion') {
    return ['data-deletion', 'account-deletion']
  }
  return [normalized]
}

const createPublic = async (payload: IPublic) => {
  const normalizedType = payload.type.trim().toLowerCase()
  const candidateTypes = resolveQueryTypes(normalizedType)

  const isExist = await Public.findOne({
    type: { $in: candidateTypes },
  })

  if (isExist) {
    const updated = await Public.findByIdAndUpdate(
      isExist._id,
      {
        $set: {
          content: payload.content,
          title: payload.title || isExist.title || POLICY_META[normalizedType]?.title,
          lastUpdated: new Date(),
        },
      },
      {
        new: true,
      },
    )
    return updated
  } else {
    const result = await Public.create({
      ...payload,
      type: normalizedType,
      title: payload.title || POLICY_META[normalizedType]?.title,
      lastUpdated: new Date(),
    })

    if (!result) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to create Public policy')
    }
    return result
  }
}

const getAllPublics = async (type: string) => {
  const normalizedType = type.trim().toLowerCase()
  const candidateTypes = resolveQueryTypes(normalizedType)

  const result = await Public.findOne({ type: { $in: candidateTypes } }).lean()
  if (result) {
    return {
      ...result,
      title: result.title || POLICY_META[result.type]?.title || normalizedType,
      isDefault: false,
    }
  }

  // Fallback to default template if not found in database
  const defaultContent = DEFAULT_POLICY_CONTENT[normalizedType] || DEFAULT_POLICY_CONTENT[candidateTypes[0]]
  if (defaultContent) {
    return {
      type: normalizedType,
      title: POLICY_META[normalizedType]?.title || normalizedType,
      content: defaultContent,
      isDefault: true,
      lastUpdated: new Date(),
    }
  }

  return null
}

const listAllPublics = async () => {
  const canonicalTypes = [
    'privacy-policy',
    'terms-and-conditions',
    'data-deletion',
    'disclaimer',
    'refund-policy',
    'contact',
    'about',
  ]

  const dbRecords = await Public.find({}).lean()
  const recordMap = new Map<string, any>()
  for (const rec of dbRecords) {
    recordMap.set(rec.type.toLowerCase(), rec)
  }

  return canonicalTypes.map(key => {
    const candidateTypes = resolveQueryTypes(key)
    const matchedRecord = candidateTypes.map(t => recordMap.get(t)).find(Boolean)

    if (matchedRecord) {
      return {
        _id: matchedRecord._id,
        type: key,
        title: matchedRecord.title || POLICY_META[key]?.title || key,
        content: matchedRecord.content,
        category: POLICY_META[key]?.category || 'Policy',
        description: POLICY_META[key]?.description || '',
        isDefault: false,
        lastUpdated: matchedRecord.lastUpdated || matchedRecord.updatedAt,
      }
    }

    return {
      type: key,
      title: POLICY_META[key]?.title || key,
      content: DEFAULT_POLICY_CONTENT[key] || '',
      category: POLICY_META[key]?.category || 'Policy',
      description: POLICY_META[key]?.description || '',
      isDefault: true,
      lastUpdated: new Date(),
    }
  })
}

const deletePublic = async (id: string) => {
  const result = await Public.findByIdAndDelete(id)
  return result
}

const updatePublic = async (id: string, payload: Partial<IPublic>) => {
  const data = await Public.findById(id)

  if (!data) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Public document not found')
  }

  const updateData: Partial<IPublic> = {
    content: payload.content,
    lastUpdated: new Date(),
  }

  if (payload.title) {
    updateData.title = payload.title
  }

  const result = await Public.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true },
  )

  return result
}

const createContact = async (payload: IContact) => {
  try {
    const admin = await User.findOne({ role: 'admin' })

    if (!admin || !admin.email) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Admin user not found',
      )
    }

    const emailData = {
      to: admin.email,
      subject: 'New Contact Form Submission',
      html: `
        <h1>New Contact Form Submission</h1>
        <p>You have received a new message from the contact form:</p>
        <ul>
          <li><strong>Name:</strong> ${payload.name}</li>
          <li><strong>Email:</strong> ${payload.email}</li>
          <li><strong>Phone:</strong> ${payload.phone}</li>
          <li><strong>Country:</strong> ${payload.country}</li>
        </ul>
        <h2>Message:</h2>
        <p>${payload.message}</p>
        <p>You can respond directly to the sender by replying to: ${payload.email}</p>
      `,
    }

    await emailHelper.sendEmail(emailData)

    const userEmailData = {
      to: payload.email,
      subject: 'Thank you for contacting us',
      html: `
        <h1>Thank You for Contacting Us</h1>
        <p>Dear ${payload.name},</p>
        <p>We have received your message and will get back to you as soon as possible.</p>
        <p>Here's a copy of your message:</p>
        <p><em>${payload.message}</em></p>
        <p>Best regards,<br>The Quran International Team</p>
      `,
    }

    await emailHelper.sendEmail(userEmailData)

    return {
      message: 'Contact form submitted successfully',
    }
  } catch {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      'Failed to submit contact form',
    )
  }
}

const createFaq = async (payload: IFaq) => {
  const result = await Faq.create(payload)
  if (!result)
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Failed to create Faq')
  return result
}

const getAllFaqs = async () => {
  const result = await Faq.find({})
  return result || []
}

const getSingleFaq = async (id: string) => {
  const result = await Faq.findById(id)
  return result || null
}

const updateFaq = async (id: string, payload: Partial<IFaq>) => {
  const result = await Faq.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
    },
  )
  return result
}

const deleteFaq = async (id: string) => {
  const result = await Faq.findByIdAndDelete(id)
  return result
}

export const PublicServices = {
  createPublic,
  getAllPublics,
  listAllPublics,
  deletePublic,
  createContact,
  createFaq,
  getAllFaqs,
  getSingleFaq,
  updateFaq,
  deleteFaq,
  updatePublic,
}
