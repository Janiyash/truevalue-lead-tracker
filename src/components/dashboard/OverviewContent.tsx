
import { useMemo, useState } from 'react'
import {
  Users,
  UserPlus,
  PhoneCall,
  Trophy,
  ArrowRight,
  CalendarClock,
  AlertCircle,
  Clock,
  CalendarDays,
} from 'lucide-react'

import type { Lead } from '../../types/lead'
import {
  cn,
  formatLongDate,
  getFollowUpState,
  getGreeting,
  formatDate,
} from '../../lib/format'

import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Skeleton } from '../feedback/Skeleton'
import { ErrorState } from '../feedback/ErrorState'
import { EmptyState } from '../feedback/EmptyState'
import { LeadStatusBadge } from '../leads/LeadStatusBadge'

export function StatCard({
  label,
  value,
  description,
  icon,
  tone,
}: {
  label: string
  value: number
  description: string
  icon: React.ReactNode
  tone: 'slate' | 'blue' | 'amber' | 'green'
}) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    green: 'bg-emerald-50 text-emerald-600',
  }

  return (
    <Card padding="md" className="transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>

        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            tones[tone]
          )}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{description}</p>
    </Card>
  )
}

export function PipelineOverview({ leads }: { leads: Lead[] }) {
  const stages = [
    { key: 'New', tone: 'bg-blue-500', light: 'bg-blue-50 text-blue-700' },
    { key: 'Contacted', tone: 'bg-amber-500', light: 'bg-amber-50 text-amber-700' },
    { key: 'Won', tone: 'bg-emerald-500', light: 'bg-emerald-50 text-emerald-700' },
    { key: 'Lost', tone: 'bg-rose-500', light: 'bg-rose-50 text-rose-700' },
  ] as const

  const total = leads.length

  return (
    <Card padding="md">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Lead pipeline
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution across stages based on current records
          </p>
        </div>

        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {total} total
        </span>
      </div>

      <div
        className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label="Lead pipeline distribution"
      >
        {stages.map((s) => {
          const count = leads.filter((l) => l.status === s.key).length
          const pct = total ? (count / total) * 100 : 0

          return pct > 0 ? (
            <div
              key={s.key}
              className={cn('h-full transition-all', s.tone)}
              style={{ width: `${pct}%` }}
              title={`${s.key}: ${pct.toFixed(1)}%`}
            />
          ) : null
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stages.map((s) => {
          const count = leads.filter((l) => l.status === s.key).length
          const pct = total ? Math.round((count / total) * 100) : 0

          return (
            <div
              key={s.key}
              className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5"
            >
              <div className="flex items-center gap-2">
                <span className={cn('h-2.5 w-2.5 rounded-full', s.tone)} />
                <span className="text-xs font-medium text-slate-700">
                  {s.key}
                </span>
              </div>

              <span className="text-xs font-semibold text-slate-900 tabular-nums">
                {count} · {pct}%
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}

export function FollowUpSummary({
  leads,
  onViewFollowUps,
}: {
  leads: Lead[]
  onViewFollowUps: () => void
}) {
  const dated = leads.filter(
    (l) => l.followUpDate && !Number.isNaN(new Date(l.followUpDate).getTime())
  )

  const overdue = dated.filter(
    (l) => getFollowUpState(l.followUpDate) === 'overdue'
  ).length

  const today = dated.filter(
    (l) => getFollowUpState(l.followUpDate) === 'today'
  ).length

  const upcoming = dated.filter(
    (l) => getFollowUpState(l.followUpDate) === 'upcoming'
  ).length

  const items = [
    {
      label: 'Overdue',
      value: overdue,
      icon: <AlertCircle size={18} />,
      tone: 'text-rose-600 bg-rose-50',
    },
    {
      label: 'Due today',
      value: today,
      icon: <Clock size={18} />,
      tone: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Upcoming',
      value: upcoming,
      icon: <CalendarDays size={18} />,
      tone: 'text-brand-600 bg-brand-50',
    },
  ]

  return (
    <Card padding="md" className="flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Follow-up overview
          </h2>
          <CalendarClock size={17} className="text-slate-400" />
        </div>

        <p className="mt-0.5 text-xs text-slate-500">
          Only records with valid follow-up dates
        </p>

        <div className="mt-4 space-y-2.5">
          {items.map((i) => (
            <div
              key={i.label}
              className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
            >
              <span
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-lg',
                  i.tone
                )}
              >
                {i.icon}
              </span>

              <span className="flex-1 text-sm font-medium text-slate-700">
                {i.label}
              </span>

              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {i.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Button
        variant="secondary"
        size="sm"
        className="mt-4 w-full"
        onClick={onViewFollowUps}
        icon={<ArrowRight size={14} />}
      >
        Manage follow-ups
      </Button>
    </Card>
  )
}

export function LeadTable({
  leads,
  loading,
  error,
  onRetry,
  onView,
  onEdit,
  onDelete,
  onViewAll,
  compact = false,
  emptyAction,
}: {
  leads: Lead[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onView: (lead: Lead) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
  onViewAll?: () => void
  compact?: boolean
  emptyAction?: React.ReactNode
}) {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {compact ? 'Recent leads' : 'All leads'}
          </h2>

          <p className="mt-0.5 text-xs text-slate-500">
            {loading ? 'Loading...' : `${leads.length} leads`}
          </p>
        </div>

        {onViewAll && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onViewAll}
            icon={<ArrowRight size={14} />}
          >
            View All Leads
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="flex items-center gap-4 rounded-lg border border-slate-100 p-3"
            >
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-6 w-16" />
              <Skeleton className="hidden h-3 w-24 sm:block" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-5">
          <ErrorState message={error} onRetry={onRetry} />
        </div>
      ) : leads.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Users size={22} />}
            title="No leads found"
            description="Add a new lead or adjust your search and filters to see results."
            action={emptyAction}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Lead</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Follow-Up</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => {
                const fu = getFollowUpState(lead.followUpDate)

                return (
                  <tr
                    key={lead.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onView(lead)}
                        className="flex items-center gap-3 text-left"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                          {lead.name.trim().slice(0, 2).toUpperCase()}
                        </span>

                        <span className="font-medium text-slate-900 hover:text-brand-700">
                          {lead.name}
                        </span>
                      </button>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">
                      {lead.email || (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">
                      {lead.phone || (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <LeadStatusBadge status={lead.status} />
                    </td>

                    <td className="px-4 py-3.5">
                      {fu === 'none' ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <div
                          className={cn(
                            'text-xs font-medium',
                            fu === 'overdue' && 'text-rose-600',
                            fu === 'today' && 'text-amber-700',
                            fu === 'upcoming' && 'text-slate-700'
                          )}
                        >
                          {formatDate(lead.followUpDate)}
                          <span className="block text-[10px] font-normal capitalize text-slate-400">
                            {fu}
                          </span>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDate(lead.createdAt)}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onView(lead)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-700"
                          aria-label="View lead"
                          title="View lead"
                        >
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => onEdit(lead)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-700"
                          aria-label="Edit lead"
                          title="Edit lead"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(lead)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete lead"
                          title="Delete lead"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

export function OverviewContent({
  leads,
  loading,
  error,
  onRetry,
  onAddLead,
  onViewAll,
  onViewFollowUps,
  onView,
  onEdit,
  onDelete,
}: {
  leads: Lead[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onAddLead: () => void
  onViewAll: () => void
  onViewFollowUps: () => void
  onView: (lead: Lead) => void
  onEdit: (lead: Lead) => void
  onDelete: (lead: Lead) => void
}) {
  const stats = useMemo(
    () => ({
      total: leads.length,
      new: leads.filter((l) => l.status === 'New').length,
      contacted: leads.filter((l) => l.status === 'Contacted').length,
      won: leads.filter((l) => l.status === 'Won').length,
    }),
    [leads]
  )

  const recent = [...leads]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 6)

  return (
    <div className="space-y-6 animate-fade-slide-in">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
            {formatLongDate()}
          </p>

          <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {getGreeting()}, welcome to LeadFlow
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Your lead pipeline at a glance, powered by live database records.
          </p>
        </div>

        <Button
          onClick={onAddLead}
          icon={<UserPlus size={16} />}
          className="shrink-0"
        >
          Add New Lead
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          [1, 2, 3, 4].map((n) => (
            <Card key={n} padding="md">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-8 w-14" />
              <Skeleton className="mt-3 h-3 w-36" />
            </Card>
          ))
        ) : (
          <>
            <StatCard
              label="Total Leads"
              value={stats.total}
              description="All leads in your pipeline"
              icon={<Users size={19} />}
              tone="slate"
            />

            <StatCard
              label="New Leads"
              value={stats.new}
              description="Awaiting first contact"
              icon={<UserPlus size={19} />}
              tone="blue"
            />

            <StatCard
              label="Contacted Leads"
              value={stats.contacted}
              description="Conversation in progress"
              icon={<PhoneCall size={19} />}
              tone="amber"
            />

            <StatCard
              label="Won Leads"
              value={stats.won}
              description="Successfully closed"
              icon={<Trophy size={19} />}
              tone="green"
            />
          </>
        )}
      </section>

      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <PipelineOverview leads={leads} />
            </div>

            <FollowUpSummary
              leads={leads}
              onViewFollowUps={onViewFollowUps}
            />
          </section>

          <LeadTable
            leads={recent}
            loading={loading}
            error={error}
            onRetry={onRetry}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onViewAll={onViewAll}
            compact
          />
        </>
      )}
    </div>
  )
}
