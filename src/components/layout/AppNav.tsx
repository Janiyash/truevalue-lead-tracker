import { useState } from 'react'
import {
  LayoutDashboard, Users, CalendarClock, Calendar, BarChart3, Settings,
  PanelLeftClose, PanelLeftOpen, ChevronRight, X, Plus, Bell, Search,
  Menu, LogOut, UserRound,
} from 'lucide-react'
import { cn } from '../../lib/format'
import { Button } from '../ui/Button'

export type PageId = 'overview' | 'leads' | 'follow-ups' | 'calendar' | 'analytics' | 'settings'

interface NavItem { id: PageId; label: string; icon: React.ReactNode; available: boolean }
const workspaceNav: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} />, available: true },
  { id: 'leads', label: 'All Leads', icon: <Users size={18} />, available: true },
  { id: 'follow-ups', label: 'Follow-Ups', icon: <CalendarClock size={18} />, available: true },
  { id: 'calendar', label: 'Calendar', icon: <Calendar size={18} />, available: false },
]
const managementNav: NavItem[] = [
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} />, available: false },
  { id: 'settings', label: 'Settings', icon: <Settings size={18} />, available: true },
]

function NavGroup({ title, items, active, collapsed, onSelect, onCloseMobile }: {
  title: string
  items: NavItem[]
  active: PageId
  collapsed: boolean
  onSelect: (id: PageId) => void
  onCloseMobile: () => void
}) {
  return (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">{title}</p>
      )}
      {items.map((item) => {
        const isActive = active === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => { if (item.available) { onSelect(item.id); onCloseMobile() } }}
            disabled={!item.available}
            title={collapsed ? item.label : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              collapsed && 'justify-center px-0',
              isActive ? 'bg-brand-600/15 text-brand-100' : item.available ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100' : 'cursor-not-allowed text-slate-600',
            )}
          >
            {isActive && <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r bg-brand-500" aria-hidden="true" />}
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
            {!collapsed && !item.available && <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">Soon</span>}
            {collapsed && item.available && (
              <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 shadow-lg group-hover:block">
                {item.label}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function AppSidebar({ active, onSelect, collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: {
  active: PageId
  onSelect: (id: PageId) => void
  collapsed: boolean
  onToggleCollapsed: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}) {
  const sidebarContent = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed
    return (
      <div className="flex h-full flex-col bg-sidebar text-slate-200">
        <div className={cn('flex h-16 items-center border-b border-slate-800/80', isCollapsed ? 'justify-center px-2' : 'justify-between px-4')}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
              <span className="text-sm font-bold tracking-tight">TV</span>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-white">TRUEVALUE</p>
                <p className="text-[11px] font-medium text-slate-400">LeadFlow · CRM</p>
              </div>
            )}
          </div>
          {isMobile ? (
            <button onClick={onCloseMobile} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Close menu">
              <X size={18} />
            </button>
          ) : null}
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Primary navigation">
          <NavGroup title="Workspace" items={workspaceNav} active={active} collapsed={isCollapsed} onSelect={onSelect} onCloseMobile={onCloseMobile} />
          <NavGroup title="Management" items={managementNav} active={active} collapsed={isCollapsed} onSelect={onSelect} onCloseMobile={onCloseMobile} />
        </nav>

        {!isCollapsed && (
          <div className="border-t border-slate-800/80 p-4">
            <div className="rounded-xl bg-slate-800/70 p-3">
              <p className="text-xs font-semibold text-slate-200">LeadFlow Workspace</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Connected to PostgreSQL · Live data</p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Data synced
              </div>
            </div>
          </div>
        )}
        {!isMobile && (
          <div className={cn('border-t border-slate-800/80 py-3', isCollapsed ? 'flex justify-center' : 'flex justify-end px-4')}>
            <button
              type="button"
              onClick={onToggleCollapsed}
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <aside className={cn('hidden shrink-0 border-r border-slate-800/80 transition-[width] duration-200 lg:block', collapsed ? 'w-[72px]' : 'w-64')}>
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-slate-900/50" onClick={onCloseMobile} aria-hidden="true" />
          <div className="relative h-full w-72 max-w-[85vw] animate-slide-in-right shadow-2xl">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  )
}

export function AppHeader({
  title, breadcrumb, onOpenMobileNav, globalSearch, onGlobalSearchChange, onAddLead,
  notificationCount, notificationsOpen, onToggleNotifications, onCloseNotifications, notifications,
  profileOpen, onToggleProfile, onCloseProfile,
}: {
  title: string
  breadcrumb: string
  onOpenMobileNav: () => void
  globalSearch: string
  onGlobalSearchChange: (v: string) => void
  onAddLead: () => void
  notificationCount: number
  notificationsOpen: boolean
  onToggleNotifications: () => void
  onCloseNotifications: () => void
  notifications: { id: string; label: string; date: string; tone: 'overdue' | 'today' | 'upcoming' }[]
  profileOpen: boolean
  onToggleProfile: () => void
  onCloseProfile: () => void
}) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-full items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onOpenMobileNav} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation menu">
          <Menu size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="hidden text-[11px] font-medium text-slate-500 sm:block">Workspace <ChevronRight size={11} className="inline" /> {breadcrumb}</p>
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">{title}</h1>
        </div>

        <div className="relative hidden w-64 md:block xl:w-80">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search leads..."
            aria-label="Search leads globally"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15"
          />
        </div>

        <div className="relative">
          <button type="button" onClick={onToggleNotifications} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Notifications" aria-expanded={notificationsOpen}>
            <Bell size={18} />
            {notificationCount > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">{notificationCount > 9 ? '9+' : notificationCount}</span>}
          </button>
          {notificationsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={onCloseNotifications} aria-hidden="true" />
              <div className="absolute right-0 top-11 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-xl animate-fade-slide-in" role="dialog" aria-label="Follow-up notifications">
                <div className="border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-900">Follow-up reminders</p>
                  <p className="mt-0.5 text-xs text-slate-500">Based on actual lead follow-up dates</p>
                </div>
                <div className="max-h-72 overflow-y-auto p-2">
                  {notifications.length === 0 ? (
                    <p className="px-3 py-6 text-center text-sm text-slate-500">No upcoming or overdue follow-ups.</p>
                  ) : notifications.map((n) => (
                    <div key={n.id} className="rounded-lg px-3 py-2.5 hover:bg-slate-50">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-slate-900">{n.label}</p>
                        <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase', n.tone === 'overdue' && 'bg-rose-50 text-rose-700', n.tone === 'today' && 'bg-amber-50 text-amber-700', n.tone === 'upcoming' && 'bg-brand-50 text-brand-700')}>{n.tone}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{n.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button type="button" onClick={onToggleProfile} className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100" aria-label="Profile menu" aria-expanded={profileOpen}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700"><UserRound size={16} /></span>
            <ChevronRight size={14} className="hidden rotate-90 text-slate-400 sm:block" />
          </button>
          {profileOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={onCloseProfile} aria-hidden="true" />
              <div className="absolute right-0 top-11 z-40 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl animate-fade-slide-in" role="dialog" aria-label="Profile menu">
                <div className="border-b border-slate-100 px-3 py-2.5">
                  <p className="text-sm font-semibold text-slate-900">TRUEVALUE LeadFlow</p>
                  <p className="text-xs text-slate-500">Workspace user</p>
                </div>
                <div className="pt-1">
                  <p className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500"><LogOut size={14} /> No authentication configured</p>
                </div>
              </div>
            </>
          )}
        </div>

        <Button onClick={onAddLead} size="sm" icon={<Plus size={16} />} className="hidden sm:inline-flex">Add Lead</Button>
      </div>
    </header>
  )
}
