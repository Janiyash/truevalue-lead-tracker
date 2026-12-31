import type { Lead } from '../../types/lead'
import { LeadCard } from './LeadCard'

interface LeadListProps {
  leads: Lead[]
  onEditLead?: (lead: Lead) => void
  onDeleteLead?: (lead: Lead) => void
}

export function LeadList({ leads, onEditLead, onDeleteLead }: LeadListProps) {
  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">No leads found</h3>
        <p className="mt-2 text-sm text-slate-600">
          Add a new lead or adjust your filters to see results.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {leads.map((lead) => (
        <LeadCard key={lead.id} lead={lead} onEdit={onEditLead} onDelete={onDeleteLead} />
      ))}
    </div>
  )
}
