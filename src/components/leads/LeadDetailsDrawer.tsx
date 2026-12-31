import { useEffect } from 'react'
import { X, Mail, Phone, CalendarClock, Clock, Pencil, Trash2 } from 'lucide-react'
import type { Lead } from '../../types/lead'
import { formatDate, formatDateTime, getFollowUpState, cn } from '../../lib/format'
import { Button } from '../ui/Button'
import { LeadStatusBadge } from './LeadStatusBadge'

export function LeadDetailsDrawer({ lead, onClose, onEdit, onDelete }: {
  lead: Lead | null
  onClose: () => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
}) {
  useEffect(() => {
    if (!lead) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lead, onClose])

  if (!lead) return null
  const fu = getFollowUpState(lead.followUpDate)
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Details for ${lead.name}`}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl animate-slide-in-right">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-sm font-semibold text-brand-700">{lead.name.trim().slice(0, 2).toUpperCase()}</span>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">{lead.name}</h2>
              <p className="text-xs text-slate-500">Lead record</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close details"><X size={18} /></button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-sm font-medium text-slate-600">Status</span>
            <LeadStatusBadge status={lead.status} />
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact information</h3>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5">
              <Mail size={17} className="mt-0.5 shrink-0 text-slate-400" />
              <div><p className="text-xs text-slate-500">Email</p><p className="mt-0.5 text-sm font-medium text-slate-900">{lead.email || 'Not provided'}</p></div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5">
              <Phone size={17} className="mt-0.5 shrink-0 text-slate-400" />
              <div><p className="text-xs text-slate-500">Phone</p><p className="mt-0.5 text-sm font-medium text-slate-900">{lead.phone || 'Not provided'}</p></div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Follow-up & timeline</h3>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5">
              <CalendarClock size={17} className="mt-0.5 shrink-0 text-slate-400" />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Follow-up date</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-900">{formatDate(lead.followUpDate)}</p>
                  {fu !== 'none' && fu !== 'invalid' && (
                    <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase', fu === 'overdue' && 'bg-rose-50 text-rose-700', fu === 'today' && 'bg-amber-50 text-amber-700', fu === 'upcoming' && 'bg-brand-50 text-brand-700')}>{fu}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5">
              <Clock size={17} className="mt-0.5 shrink-0 text-slate-400" />
              <div className="space-y-2">
                <div><p className="text-xs text-slate-500">Created</p><p className="text-sm font-medium text-slate-900">{formatDateTime(lead.createdAt)}</p></div>
                <div><p className="text-xs text-slate-500">Last updated</p><p className="text-sm font-medium text-slate-900">{formatDateTime(lead.updatedAt)}</p></div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <Button variant="secondary" onClick={() => onDelete(lead)} icon={<Trash2 size={15} />} className="text-rose-600 hover:bg-rose-50">Delete</Button>
          <Button onClick={() => onEdit(lead)} icon={<Pencil size={15} />}>Edit lead</Button>
        </div>
      </div>
    </div>
  )
}
