
import { useMemo, useState } from 'react'
import { Search, X, Plus, ArrowUpDown } from 'lucide-react'
import type { Lead, LeadStatus } from '../types/lead'
import { LEAD_STATUSES } from '../lib/constants'
import { Button } from '../components/ui/Button'
import { LeadTable } from '../components/dashboard/OverviewContent'

type SortKey = 'newest' | 'oldest' | 'name'

const PAGE_SIZE = 10

interface AllLeadsContentProps {
  leads: Lead[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onAddLead: () => void
  globalSearch: string
  onClearGlobalSearch: () => void
  onView: (lead: Lead) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
}

export function AllLeadsContent({
  leads,
  loading,
  error,
  onRetry,
  onAddLead,
  globalSearch,
  onClearGlobalSearch,
  onView,
  onEdit,
  onDelete,
}: AllLeadsContentProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<'all' | LeadStatus>('all')
  const [sort, setSort] = useState<SortKey>('newest')
  const [page, setPage] = useState(1)

  const effectiveQuery = (globalSearch || query).trim().toLowerCase()

  const hasFilters =
    effectiveQuery !== '' || status !== 'all' || sort !== 'newest'

  const filtered = useMemo(() => {
    const result = leads.filter((lead) => {
      const matchesQuery =
        !effectiveQuery ||
        lead.name.toLowerCase().includes(effectiveQuery) ||
        (lead.email ?? '').toLowerCase().includes(effectiveQuery) ||
        (lead.phone ?? '').toLowerCase().includes(effectiveQuery)

      const matchesStatus =
        status === 'all' || lead.status === status

      return matchesQuery && matchesStatus
    })

    return result.sort((a, b) => {
      if (sort === 'name') {
        return a.name.localeCompare(b.name)
      }

      const diff =
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()

      return sort === 'newest' ? -diff : diff
    })
  }, [leads, effectiveQuery, status, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageStart = (currentPage - 1) * PAGE_SIZE
  const pageLeads = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  const clear = () => {
    setQuery('')
    setStatus('all')
    setSort('newest')
    setPage(1)
    onClearGlobalSearch()
  }

  return (
    <div className="space-y-6 animate-fade-slide-in">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            All Leads
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            {leads.length} total{' '}
            {leads.length === 1 ? 'lead' : 'leads'} in your workspace
          </p>
        </div>

        <Button onClick={onAddLead} icon={<Plus size={16} />}>
          Add Lead
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={globalSearch || query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)

              if (globalSearch) {
                onClearGlobalSearch()
              }
            }}
            placeholder="Search by name, email or phone..."
            aria-label="Search leads"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          />

          {(globalSearch || query) && (
            <button
              type="button"
              onClick={clear}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as 'all' | LeadStatus)
            setPage(1)
          }}
          aria-label="Filter by status"
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
        >
          <option value="all">All statuses</option>

          {LEAD_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {/* Sorting */}
        <div className="relative">
          <ArrowUpDown
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey)
              setPage(1)
            }}
            aria-label="Sort leads"
            className="h-9 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clear}
            icon={<X size={14} />}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Leads Table */}
      <LeadTable
        leads={pageLeads}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        emptyAction={
          hasFilters ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={clear}
            >
              Clear filters
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={onAddLead}
              icon={<Plus size={16} />}
            >
              Add Lead
            </Button>
          )
        }
      />

      {!loading && !error && filtered.length > PAGE_SIZE && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Showing{' '}
            <span className="font-medium text-slate-900">{pageStart + 1}</span>–
            <span className="font-medium text-slate-900">
              {Math.min(pageStart + PAGE_SIZE, filtered.length)}
            </span>{' '}
            of{' '}
            <span className="font-medium text-slate-900">{filtered.length}</span>{' '}
            leads
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              Previous
            </Button>

            <span className="text-sm text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
