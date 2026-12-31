import { useMemo } from 'react'
import { AlertCircle, Clock, CalendarDays, CalendarClock, Users } from 'lucide-react'
import type { Lead } from '../types/lead'
import { getFollowUpState, formatDate, cn } from '../lib/format'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { LeadStatusBadge } from '../components/leads/LeadStatusBadge'
import { EmptyState } from '../components/feedback/EmptyState'
import { ErrorState } from '../components/feedback/ErrorState'
import { Skeleton } from '../components/feedback/Skeleton'

export function FollowUpsPage({ leads, loading, error, onRetry, onView, onEdit }: {
  leads: Lead[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onView: (lead: Lead) => void
  onEdit: (lead: Lead) => void
}) {
  const groups = useMemo(() => {
    const dated = leads.filter((l) => l.followUpDate && !Number.isNaN(new Date(l.followUpDate).getTime()))
    const sort = (a: Lead, b: Lead) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime()
    return {
      overdue: dated.filter((l) => getFollowUpState(l.followUpDate) === 'overdue').sort(sort),
      today: dated.filter((l) => getFollowUpState(l.followUpDate) === 'today').sort(sort),
      upcoming: dated.filter((l) => getFollowUpState(l.followUpDate) === 'upcoming').sort(sort),
    }
  }, [leads])

  const section = (title: string, icon: React.ReactNode, tone: string, items: Lead[]) => (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
        <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', tone)}>{icon}</span>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">No {title.toLowerCase()} follow-ups.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((lead) => (
            <div key={lead.id} className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <button type="button" onClick={() => onView(lead)} className="text-sm font-semibold text-slate-900 hover:text-brand-700">{lead.name}</button>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {lead.email || "No email"}
                {lead.phone ? ` | ${lead.phone}` : ""}
              </p>              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-slate-600">{formatDate(lead.followUpDate)}</span>
                <LeadStatusBadge status={lead.status} />
                <Button variant="secondary" size="sm" onClick={() => onEdit(lead)}>Edit</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )

  return (
    <div className="space-y-6 animate-fade-slide-in">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Follow-Ups</h2>
        <p className="mt-1 text-sm text-slate-600">Stay on top of scheduled follow-ups using actual database records.</p>
      </div>
      {loading ? [1, 2, 3].map((n) => <Card key={n} padding="md"><Skeleton className="h-5 w-40" /><Skeleton className="mt-4 h-10 w-full" /></Card>) : error ? <ErrorState message={error} onRetry={onRetry} /> : (
        <>
          {section('Overdue', <AlertCircle size={17} />, 'bg-rose-50 text-rose-600', groups.overdue)}
          {section('Due Today', <Clock size={17} />, 'bg-amber-50 text-amber-600', groups.today)}
          {section('Upcoming', <CalendarDays size={17} />, 'bg-brand-50 text-brand-600', groups.upcoming)}
          {groups.overdue.length + groups.today.length + groups.upcoming.length === 0 && (
            <EmptyState icon={<CalendarClock size={22} />} title="No follow-ups scheduled" description="Add a follow-up date to any lead to see it organized here." />
          )}
        </>
      )}
    </div>
  )
}
