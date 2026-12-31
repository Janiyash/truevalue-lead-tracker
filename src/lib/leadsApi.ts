import type { Lead, LeadInput } from '../types/lead'
import { apiRequest } from './api'

export const leadsApi = {
  list(): Promise<Lead[]> {
    return apiRequest<Lead[]>('/leads')
  },

  get(id: string): Promise<Lead> {
    return apiRequest<Lead>(`/leads/${encodeURIComponent(id)}`)
  },

  create(input: LeadInput): Promise<Lead> {
    return apiRequest<Lead>('/leads', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  update(id: string, input: Partial<LeadInput>): Promise<Lead> {
    return apiRequest<Lead>(`/leads/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    })
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  },
}
