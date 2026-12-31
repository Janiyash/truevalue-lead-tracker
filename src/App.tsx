import { useCallback, useEffect, useMemo, useState } from 'react'
import { ToastProvider, useToast } from './components/feedback/ToastProvider'
import { ConfirmDialog } from './components/feedback/ConfirmDialog'
import { AppSidebar, AppHeader, type PageId } from './components/layout/AppNav'
import { LeadFormModal } from './components/leads/LeadFormModal'
import { LeadDetailsDrawer } from './components/leads/LeadDetailsDrawer'
import { OverviewContent } from './components/dashboard/OverviewContent'
import { AllLeadsContent } from "./pages/AllLeadsPage";
import { FollowUpsPage } from './pages/FollowUpsPage'
import { SettingsPage } from './pages/SettingsPage'
import { useLeads } from './hooks/useLeads'
import { getFollowUpState, formatDate } from './lib/format'
import type { ApiError } from './lib/api'
import type { Lead, LeadInput } from './types/lead'

const PAGE_TITLES: Record<PageId, { title: string; breadcrumb: string }> = {
  overview: { title: 'Overview', breadcrumb: 'Overview' },
  leads: { title: 'All Leads', breadcrumb: 'All Leads' },
  'follow-ups': { title: 'Follow-Ups', breadcrumb: 'Follow-Ups' },
  calendar: { title: 'Calendar', breadcrumb: 'Calendar' },
  analytics: { title: 'Analytics', breadcrumb: 'Analytics' },
  settings: { title: 'Settings', breadcrumb: 'Settings' },
}

function LeadFlowApp() {
  const { leads, loading, error, refresh, addLead, updateLead, deleteLead } = useLeads()
  const { notify } = useToast()
  const [page, setPage] = useState<PageId>('overview')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [viewingLead, setViewingLead] = useState<Lead | null>(null)
  const [deletingLead, setDeletingLead] = useState<Lead | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (globalSearch.trim() && page !== 'leads') setPage('leads')
  }, [globalSearch, page])

  const notifications = useMemo(() => {
    return leads
      .filter((l) => {
        const s = getFollowUpState(l.followUpDate)
        return s === 'overdue' || s === 'today' || s === 'upcoming'
      })
      .sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime())
      .slice(0, 8)
      .map((l) => ({
        id: l.id,
        label: l.name,
        date: formatDate(l.followUpDate),
        tone: getFollowUpState(l.followUpDate) as 'overdue' | 'today' | 'upcoming',
      }))
  }, [leads])

  const openCreate = () => {
    setEditingLead(null)
    setFormError(null)
    setModalOpen(true)
  }

  const openEdit = (lead: Lead) => {
    setViewingLead(null)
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
    try {
      if (editingLead) {
        await updateLead(editingLead.id, values)
        notify('success', `Updated "${values.name}"`)
      } else {
        await addLead(values)
        notify('success', `Created lead "${values.name}"`)
      }
      setModalOpen(false)
      setEditingLead(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save lead'
      setFormError(message)
      notify('error', message)
      throw err
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deletingLead) return
    setDeleting(true)
    try {
      await deleteLead(deletingLead.id)
      if (viewingLead?.id === deletingLead.id) setViewingLead(null)
      notify('success', `Deleted lead "${deletingLead.name}"`)
      setDeletingLead(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete lead'
      notify('error', message)
    } finally {
      setDeleting(false)
    }
  }

  const commonTableProps = {
    leads,
    loading,
    error,
    onRetry: () => void refresh(),
    onView: setViewingLead,
    onEdit: openEdit,
    onDelete: setDeletingLead,
  }

  const pageTitles = PAGE_TITLES[page]

  return (
    <div className="flex min-h-screen bg-[#f6f7fb] text-slate-900">
      <AppSidebar
        active={page}
        onSelect={setPage}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          title={pageTitles.title}
          breadcrumb={pageTitles.breadcrumb}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onAddLead={openCreate}
          notificationCount={notifications.filter((n) => n.tone !== 'upcoming').length}
          notificationsOpen={notificationsOpen}
          onToggleNotifications={() => { setNotificationsOpen((v) => !v); setProfileOpen(false) }}
          onCloseNotifications={() => setNotificationsOpen(false)}
          notifications={notifications}
          profileOpen={profileOpen}
          onToggleProfile={() => { setProfileOpen((v) => !v); setNotificationsOpen(false) }}
          onCloseProfile={() => setProfileOpen(false)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {page === 'overview' && (
            <OverviewContent
              {...commonTableProps}
              onAddLead={openCreate}
              onViewAll={() => setPage('leads')}
              onViewFollowUps={() => setPage('follow-ups')}
            />
          )}
          {page === 'leads' && (
            <AllLeadsContent
              {...commonTableProps}
              onAddLead={openCreate}
              globalSearch={globalSearch}
              onClearGlobalSearch={() => setGlobalSearch('')}
            />
          )}
          {page === 'follow-ups' && (
            <FollowUpsPage
              leads={leads}
              loading={loading}
              error={error}
              onRetry={() => void refresh()}
              onView={setViewingLead}
              onEdit={openEdit}
            />
          )}
          {page === 'settings' && <SettingsPage />}
          {(page === 'calendar' || page === 'analytics') && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <h2 className="text-lg font-semibold text-slate-900">{pageTitles.title}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Not available in this phase. This view requires backend capabilities that do not yet exist.
              </p>
            </div>
          )}
        </main>
      </div>

      <LeadFormModal
        open={modalOpen}
        initialLead={editingLead}
        saving={saving}
        serverError={formError}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
      <LeadDetailsDrawer
        lead={viewingLead}
        onClose={() => setViewingLead(null)}
        onEdit={openEdit}
        onDelete={setDeletingLead}
      />
      <ConfirmDialog
        open={!!deletingLead}
        title="Delete lead"
        message={`Are you sure you want to delete "${deletingLead?.name ?? ''}"? This action cannot be undone and will remove the record from PostgreSQL.`}
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingLead(null)}
      />
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <LeadFlowApp />
    </ToastProvider>
  )
}

export type { ApiError }
