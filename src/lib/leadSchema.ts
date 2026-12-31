import { z } from 'zod'

export const LEAD_STATUSES = ['New', 'Contacted', 'Won', 'Lost'] as const

const phoneRegex = /^\+?[0-9\s().-]{7,25}$/
const countDigits = (value: string) => (value.match(/\d/g) ?? []).length

const emailFormat = (value: string) => z.string().email().safeParse(value.toLowerCase()).success

const optionalEmail = z
  .string()
  .trim()
  .max(254, 'Email is too long')
  .superRefine((value, ctx) => {
    if (value === '') return
    if (!emailFormat(value)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a valid email address' })
    }
  })

const requiredEmail = z
  .string()
  .trim()
  .max(254, 'Email is too long')
  .superRefine((value, ctx) => {
    if (value === '') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Email is required' })
      return
    }
    if (!emailFormat(value)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a valid email address' })
    }
  })

const phoneFormat = (value: string, ctx: z.RefinementCtx) => {
  if (!phoneRegex.test(value)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Phone number format is invalid' })
    return
  }
  const digits = countDigits(value)
  if (digits < 7 || digits > 15) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Phone number must contain 7 to 15 digits' })
  }
}

const optionalPhone = z
  .string()
  .trim()
  .max(25, 'Phone number is too long')
  .superRefine((value, ctx) => {
    if (value === '') return
    phoneFormat(value, ctx)
  })

const requiredPhone = z
  .string()
  .trim()
  .max(25, 'Phone number is too long')
  .superRefine((value, ctx) => {
    if (value === '') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Phone number is required' })
      return
    }
    phoneFormat(value, ctx)
  })

const followUpDateFormat = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(`${value}T00:00:00`)
  return !Number.isNaN(d.getTime())
}

const optionalFollowUpDate = z.string().superRefine((value, ctx) => {
  if (value === '') return
  if (!followUpDateFormat(value)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a valid follow-up date' })
  }
})

const requiredFollowUpDate = z.string().superRefine((value, ctx) => {
  if (value === '') {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Follow-up date is required' })
    return
  }
  if (!followUpDateFormat(value)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a valid follow-up date' })
  }
})

const baseFields = {
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be 100 characters or fewer'),
  status: z.enum(LEAD_STATUSES, { message: 'Select a valid status' }),
}

export const leadFormSchema = z.object({
  ...baseFields,
  email: requiredEmail,
  phone: requiredPhone,
  followUpDate: requiredFollowUpDate,
})

export const leadEditFormSchema = z.object({
  ...baseFields,
  email: optionalEmail,
  phone: optionalPhone,
  followUpDate: optionalFollowUpDate,
})

export type LeadFormValues = z.infer<typeof leadFormSchema>
