import type { LeadStatus } from '../../types/lead'
import { Badge } from '../ui/Badge'

const statusConfig: Record<LeadStatus, { label: string; tone: 'blue' | 'amber' | 'green' | 'rose'; dot: string }> = {
  New: { label: 'New', tone: 'blue', dot: 'bg-blue-500' },
  Contacted: { label: 'Contacted', tone: 'amber', dot: 'bg-amber-500' },
  Won: { label: 'Won', tone: 'green', dot: 'bg-emerald-500' },
  Lost: { label: 'Lost', tone: 'rose', dot: 'bg-rose-500' },
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const config = statusConfig[status]
  return (
    <Badge tone={config.tone} className="gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
      {config.label}
    </Badge>
  )
}
