import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { X, AlertCircle } from 'lucide-react'
import type { Lead, LeadInput } from '../../types/lead'
import { LEAD_STATUSES } from '../../lib/constants'
import { leadEditFormSchema, leadFormSchema, type LeadFormValues } from '../../lib/leadSchema'
import { toDateInputValue } from '../../lib/format'
import { Button } from '../ui/Button'

interface LeadFormModalProps {
  open: boolean
  initialLead?: Lead | null
  saving?: boolean
  serverError?: string | null
  onClose: () => void
  onSubmit: (values: LeadInput) => Promise<void>
}

const emptyForm: LeadFormValues = {
  name: '',
  email: '',
  phone: '',
  status: 'New',
  followUpDate: '',
}

function formFromLead(initialLead?: Lead | null): LeadFormValues {
  if (!initialLead) return emptyForm
  return {
    name: initialLead.name,
    email: initialLead.email ?? '',
    phone: initialLead.phone ?? '',
    status: initialLead.status,
    followUpDate: toDateInputValue(initialLead.followUpDate),
  }
}

export function LeadFormModal(props: LeadFormModalProps) {
  const { open, initialLead } = props
  const formKey = `${open ? 'open' : 'closed'}-${initialLead?.id ?? 'new'}-${initialLead?.updatedAt ?? ''}`
  return open ? <LeadFormModalContent key={formKey} {...props} /> : null
}

function LeadFormModalContent({
  initialLead,
  saving,
  serverError,
  onClose,
  onSubmit,
}: LeadFormModalProps) {
  const [localError, setLocalError] = useState<string | null>(null)
  const isCreate = !initialLead
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(isCreate ? leadFormSchema : leadEditFormSchema),
    defaultValues: formFromLead(initialLead),
    mode: 'onBlur',
  })

  const busy = saving || isSubmitting

  const onValid = async (values: LeadFormValues) => {
    setLocalError(null)
    const payload: LeadInput = {
      name: values.name.trim(),
      email: values.email.trim() ? values.email.trim().toLowerCase() : null,
      phone: values.phone.trim() ? values.phone.trim() : null,
      status: values.status,
      followUpDate: values.followUpDate ? new Date(`${values.followUpDate}T00:00:00`).toISOString() : null,
    }
    try {
      await onSubmit(payload)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save lead'
      const details = (err as { details?: { field?: string } } | null)?.details
      const field = details?.field
      if (field === 'email' || field === 'phone' || field === 'name' || field === 'followUpDate' || field === 'status') {
        setError(field, { type: 'server', message: msg })
      } else {
        setLocalError(msg)
      }
    }
  }

  const title = initialLead ? 'Edit lead' : 'Add new lead'
  const bannerError = localError || serverError

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]" onClick={busy ? undefined : onClose} aria-hidden="true" />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-slide-in">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">Lead details</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">Keep contact and follow-up information accurate.</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50" aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onValid)} className="space-y-4 px-6 py-5" noValidate>
          {bannerError && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{bannerError}</span>
            </div>
          )}

          <Field label="Full name" htmlFor="lead-name" required error={errors.name?.message}>
            <input id="lead-name" {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="e.g. Asha Mehta" autoFocus aria-invalid={!!errors.name} aria-describedby={errors.name ? 'lead-name-error' : undefined} />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Email" htmlFor="lead-email" required={isCreate} error={errors.email?.message} hint={isCreate ? 'Must be unique.' : 'Optional. Must be unique.'}>
              <input id="lead-email" type="email" {...register('email')} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="name@company.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'lead-email-error' : undefined} />
            </Field>
            <Field label="Phone" htmlFor="lead-phone" required={isCreate} error={errors.phone?.message} hint={isCreate ? 'Must be unique. International formats ok.' : 'Optional. International formats ok.'}>
              <input id="lead-phone" type="tel" {...register('phone')} className={`input ${errors.phone ? 'input-error' : ''}`} placeholder="+91 98765 43210" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'lead-phone-error' : undefined} />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Status" htmlFor="lead-status" required={isCreate} error={errors.status?.message}>
              <select id="lead-status" {...register('status')} className={`input ${errors.status ? 'input-error' : ''}`} aria-invalid={!!errors.status}>
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Follow-up date" htmlFor="lead-followup" required={isCreate} error={errors.followUpDate?.message} hint={isCreate ? undefined : 'Optional.'}>
              <input id="lead-followup" type="date" {...register('followUpDate')} className={`input ${errors.followUpDate ? 'input-error' : ''}`} aria-invalid={!!errors.followUpDate} aria-describedby={errors.followUpDate ? 'lead-followup-error' : undefined} />
            </Field>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Button type="button" variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
            <Button type="submit" loading={busy}>{initialLead ? 'Save changes' : 'Create lead'}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, htmlFor, required, error, hint, children }: { label: string; htmlFor: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="block">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label} {required ? <span className="text-rose-500">*</span> : <span className="font-normal text-slate-400">(optional)</span>}
      </label>
      {children}
      {error ? <p id={`${htmlFor}-error`} className="mt-1.5 text-xs text-rose-600" role="alert">{error}</p> : hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}
