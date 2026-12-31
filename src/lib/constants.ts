import type { LeadStatus } from '../types/lead'

export const LEAD_STATUSES: { value: LeadStatus; label: string }[] = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Won', label: 'Won' },
  { value: 'Lost', label: 'Lost' },
]

export const STATUS_FILTERS = [{ value: 'all', label: 'All statuses' }, ...LEAD_STATUSES] as const
