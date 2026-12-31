export function formatDate(value: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

export type FollowUpState = 'overdue' | 'today' | 'upcoming' | 'none' | 'invalid'

export function getFollowUpState(value: string | null): FollowUpState {
  if (!value) return 'none'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'invalid'
  const today = startOfDay(new Date()).getTime()
  const target = startOfDay(d).getTime()
  if (target < today) return 'overdue'
  if (target === today) return 'today'
  return 'upcoming'
}

export function followUpLabel(value: string | null): string {
  const state = getFollowUpState(value)
  if (state === 'none') return 'No follow-up'
  if (state === 'invalid') return 'Invalid date'
  const base = formatDate(value)
  if (state === 'overdue') return `${base} (Overdue)`
  if (state === 'today') return `${base} (Today)`
  return `${base} (Upcoming)`
}

export function relativeDayLabel(value: string | null): string {
  const state = getFollowUpState(value)
  if (state === 'overdue') return 'Overdue'
  if (state === 'today') return 'Today'
  if (state === 'upcoming') return 'Upcoming'
  return 'No date'
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function formatLongDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
