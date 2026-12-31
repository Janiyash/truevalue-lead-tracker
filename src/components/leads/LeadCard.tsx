import { CalendarClock, Mail, Pencil, Phone, Trash2 } from 'lucide-react'
import type { Lead } from '../../types/lead'
import { formatDate } from '../../lib/format'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { LeadStatusBadge } from './LeadStatusBadge'

interface LeadCardProps {
  lead: Lead
  onEdit?: (lead: Lead) => void
  onDelete?: (lead: Lead) => void
}

export function LeadCard({ lead, onEdit, onDelete }: LeadCardProps) {
  return (
    <Card className="flex flex-col gap-4 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold text-slate-900">{lead.name}</p>
          <p className="mt-1 text-xs text-slate-500">Added {formatDate(lead.createdAt)}</p>
        </div>
        <LeadStatusBadge status={lead.status} />
      </div>

      <div className="space-y-2 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <Mail size={14} className="shrink-0 text-slate-400" />
          <span className="truncate">{lead.email || 'No email'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={14} className="shrink-0 text-slate-400" />
          <span className="truncate">{lead.phone || 'No phone'}</span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarClock size={13} />
          Follow-up: {formatDate(lead.followUpDate)}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-slate-600"
            onClick={() => onEdit?.(lead)}
            aria-label={`Edit ${lead.name}`}
          >
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            onClick={() => onDelete?.(lead)}
            aria-label={`Delete ${lead.name}`}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </Card>
  )
}
