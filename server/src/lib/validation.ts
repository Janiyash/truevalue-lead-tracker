import { z } from 'zod'
import { HttpError } from './httpError.js'

export const LEAD_STATUSES = ['New', 'Contacted', 'Won', 'Lost'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

const phoneRegex = /^\+?[0-9\s().-]{7,25}$/

function normalizeEmail(value: unknown): unknown {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') return value
  const trimmed = value.trim().toLowerCase()
  return trimmed === '' ? null : trimmed
}

function normalizePhone(value: unknown): unknown {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function normalizeName(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value
}

function countDigits(value: string): number {
  return (value.match(/\d/g) ?? []).length
}

const optionalEmailSchema = z.preprocess(
  normalizeEmail,
  z.union([
    z.literal(null),
    z.string().email('Email must be a valid email address').max(254, 'Email is too long'),
  ]),
)

const requiredEmailSchema = z.preprocess(
  normalizeEmail,
  z
    .string({ message: 'Email is required' })
    .min(1, 'Email is required')
    .email('Email must be a valid email address')
    .max(254, 'Email is too long'),
)

const optionalPhoneSchema = z.preprocess(
  normalizePhone,
  z.union([
    z.literal(null),
    z
      .string()
      .max(25, 'Phone number is too long')
      .regex(phoneRegex, 'Phone number format is invalid')
      .refine((v) => countDigits(v) >= 7 && countDigits(v) <= 15, {
        message: 'Phone number must contain 7 to 15 digits',
      }),
  ]),
)

const requiredPhoneSchema = z.preprocess(
  normalizePhone,
  z
    .string({ message: 'Phone number is required' })
    .min(1, 'Phone number is required')
    .max(25, 'Phone number is too long')
    .regex(phoneRegex, 'Phone number format is invalid')
    .refine((v) => countDigits(v) >= 7 && countDigits(v) <= 15, {
      message: 'Phone number must contain 7 to 15 digits',
    }),
)

const followUpDateSchema = z.preprocess((value) => {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  if (typeof value !== 'string') return value
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toISOString()
}, z.union([z.literal(null), z.string().datetime({ offset: true, message: 'Follow-up date must be a valid date' })]))

const requiredFollowUpDateSchema = z.preprocess((value) => {
  if (typeof value !== 'string') return value
  if (value.trim() === '') return value
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toISOString()
}, z.string().min(1, 'Follow-up date is required').datetime({ offset: true, message: 'Follow-up date must be a valid date' }))

const statusSchema = z.enum(LEAD_STATUSES, {
  message: `Status must be one of: ${LEAD_STATUSES.join(', ')}`,
})

const nameSchema = z.preprocess(
  normalizeName,
  z
    .string({ message: 'Name is required' })
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be 100 characters or fewer'),
)

export const leadCreateSchema = z
  .object({
    name: nameSchema,
    email: requiredEmailSchema,
    phone: requiredPhoneSchema,
    status: statusSchema,
    followUpDate: requiredFollowUpDateSchema,
  })
  .strict()

export const leadUpdateSchema = z
  .object({
    name: nameSchema.optional(),
    email: optionalEmailSchema.optional(),
    phone: optionalPhoneSchema.optional(),
    status: statusSchema.optional(),
    followUpDate: followUpDateSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  })

export type LeadCreateInput = z.infer<typeof leadCreateSchema>
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>

export function parseLeadCreate(body: unknown): LeadCreateInput {
  const parsed = leadCreateSchema.safeParse(body)
  if (!parsed.success) throw zodToHttpError(parsed.error)
  const data = parsed.data
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    status: data.status,
    followUpDate: data.followUpDate,
  }
}

export function parseLeadUpdate(body: unknown): LeadUpdateInput {
  const parsed = leadUpdateSchema.safeParse(body)
  if (!parsed.success) throw zodToHttpError(parsed.error)
  return parsed.data
}

function zodToHttpError(error: z.ZodError): HttpError {
  const first = error.issues[0]
  const field = first?.path?.length ? String(first.path[0]) : undefined
  const message = first?.message || 'Invalid request'
  const details = {
    ...(field ? { field } : {}),
    issues: error.issues.map((issue) => ({
      field: issue.path.length ? issue.path.join('.') : undefined,
      message: issue.message,
      code: issue.code,
    })),
  }
  return new HttpError(400, message, details)
}
