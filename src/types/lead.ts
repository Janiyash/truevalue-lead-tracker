export type LeadStatus = 'New' | 'Contacted' | 'Won' | 'Lost'

export interface Lead {
  id: string
  name: string
  email: string | null
  phone: string | null
  status: LeadStatus
  followUpDate: string | null
  createdAt: string
  updatedAt: string
}

export interface LeadInput {
  name: string
  email?: string | null
  phone?: string | null
  status: LeadStatus
  followUpDate?: string | null
}
