import { useMemo, useState } from 'react'
import { AlertCircle, Filter, Loader2, RefreshCw, Search } from 'lucide-react'
import { AppLayout } from '../components/layout/AppLayout'
import { Header } from '../components/layout/Header'
import { LeadList } from '../components/leads/LeadList'
import { LeadFormModal } from '../components/leads/LeadFormModal'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useLeads } from '../hooks/useLeads'
import { LEAD_STATUSES } from '../lib/constants'
import type { Lead, LeadInput, LeadStatus } from '../types/lead'

type StatusFilter = 'all' | LeadStatus

export function DashboardPage() {
  const { leads, loading, error, refresh, addLead, updateLead, deleteLead } = useLeads()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase()
    return leads.filter((lead) => {
      const matchesQuery =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        (lead.email ?? '').toLowerCase().includes(q) ||
        (lead.phone ?? '').toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || lead.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [leads, query, statusFilter])

  const stats = useMemo(() => {
    return {
      total: leads.length,
      new: leads.filter((l) => l.status === 'New').length,
      contacted: leads.filter((l) => l.status === 'Contacted').length,
      won: leads.filter((l) => l.status === 'Won').length,
    }
  }, [leads])

  const openCreate = () => {
    setEditingLead(null)
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (lead: Lead) => {
    setEditingLead(lead)
    setFormError(null)
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return
    setModalOpen(false)
    setEditingLead(null)
    setFormError(null)
  }

  const handleSubmit = async (values: LeadInput) => {
    setSaving(true)
    setFormError(null)
    setActionError(null)
    try {
      if (editingLead) {
        await updateLead(editingLead.id, values)
      } else {
        await addLead(values)
      }
      setModalOpen(false)
      setEditingLead(null)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save lead')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (lead: Lead) => {
    const ok = window.confirm(`Delete lead "${lead.name}"? This cannot be undone.`)
    if (!ok) return
    setActionError(null)
    try {
      await deleteLead(lead.id)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete lead')
    }
  }

  return (
    <AppLayout
      header={
        <Header
          title="Lead Follow-Up Tracker"
          subtitle="Track leads, manage follow-ups, and keep your pipeline moving."
          onPrimaryAction={openCreate}
          primaryActionLabel="Add lead"
        />
      }
    >
      <div className="space-y-6">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total leads" value={stats.total} />
          <StatCard label="New" value={stats.new} tone="blue" />
          <StatCard label="Contacted" value={stats.contacted} tone="amber" />
          <StatCard label="Won" value={stats.won} tone="green" />
        </section>

        <Card padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search leads..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="all">All statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {actionError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {actionError}
          </div>
        )}

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Leads</h2>
            <p className="text-sm text-slate-500">{filteredLeads.length} shown</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-16 text-slate-600">
              <Loader2 size={20} className="animate-spin text-brand-600" />
              <span className="text-sm">Loading leads...</span>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-white px-6 py-10 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertCircle size={20} />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Could not load leads</h3>
              <p className="mt-2 text-sm text-slate-600">{error}</p>
              <p className="mt-1 text-xs text-slate-500">
                Confirm PostgreSQL is running, the API server is started, and <code className="rounded bg-slate-100 px-1">server/.env</code> has a valid <code className="rounded bg-slate-100 px-1">DATABASE_URL</code>.
              </p>
              <div className="mt-4">
                <Button variant="secondary" onClick={() => void refresh()} icon={<RefreshCw size={14} />}>
                  Retry
                </Button>
              </div>
            </div>
          ) : (
            <LeadList leads={filteredLeads} onEditLead={openEdit} onDeleteLead={handleDelete} />
          )}
        </section>

        <p className="text-xs text-slate-500">
          Data is stored in PostgreSQL via the Express API (no LocalStorage persistence).
        </p>
      </div>

      <LeadFormModal
        open={modalOpen}
        initialLead={editingLead}
        saving={saving}
        error={formError}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </AppLayout>
  )
}

function StatCard({
  label,
  value,
  tone = 'slate',
}: {
  label: string
  value: number
  tone?: 'slate' | 'blue' | 'amber' | 'green'
}) {
  const toneClasses = {
    slate: 'text-slate-900',
    blue: 'text-blue-700',
    amber: 'text-amber-700',
    green: 'text-emerald-700',
  } as const

  return (
    <Card padding="sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${toneClasses[tone]}`}>{value}</p>
    </Card>
  )
}
