import { useCallback, useEffect, useState } from 'react'
import { leadsApi } from '../lib/leadsApi'
import type { Lead, LeadInput } from '../types/lead'

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await leadsApi.list()
      setLeads(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load leads'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const data = await leadsApi.list()
        if (!active) return
        setLeads(data)
        setError(null)
      } catch (err) {
        if (!active) return
        const message = err instanceof Error ? err.message : 'Failed to load leads'
        setError(message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [])

  const addLead = async (values: LeadInput) => {
    const created = await leadsApi.create(values)
    setLeads((prev) => [created, ...prev])
    return created
  }

  const updateLead = async (id: string, patch: Partial<LeadInput>) => {
    const updated = await leadsApi.update(id, patch)
    setLeads((prev) => prev.map((lead) => (lead.id === id ? updated : lead)))
    return updated
  }

  const deleteLead = async (id: string) => {
    await leadsApi.remove(id)
    setLeads((prev) => prev.filter((lead) => lead.id !== id))
  }

  const getLeadById = (id: string) => leads.find((lead) => lead.id === id)

  return {
    leads,
    loading,
    error,
    refresh,
    addLead,
    updateLead,
    deleteLead,
    getLeadById,
  }
}
