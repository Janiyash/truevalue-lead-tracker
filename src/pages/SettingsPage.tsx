import { Info, Database, ShieldCheck } from 'lucide-react'
import { Card } from '../components/ui/Card'

export function SettingsPage() {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-slide-in">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-600">Application information and current workspace configuration.</p>
      </div>

      <Card padding="md">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Info size={18} /></span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Application</h3>
            <p className="text-xs text-slate-500">Current build details</p>
          </div>
        </div>
        <dl className="mt-5 divide-y divide-slate-100 text-sm">
          <div className="flex justify-between py-3"><dt className="text-slate-600">Product</dt><dd className="font-medium text-slate-900">TRUEVALUE LeadFlow</dd></div>
          <div className="flex justify-between py-3"><dt className="text-slate-600">Category</dt><dd className="font-medium text-slate-900">Lead Management & Follow-Up CRM</dd></div>
          <div className="flex justify-between py-3"><dt className="text-slate-600">Theme</dt><dd className="font-medium text-slate-900">Indigo · Clean Light</dd></div>
        </dl>
      </Card>

      <Card padding="md">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Database size={18} /></span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Data & Integration</h3>
            <p className="text-xs text-slate-500">Single source of truth</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          All lead records are stored in PostgreSQL and accessed through the Express REST API. LocalStorage is not used for lead storage.
        </p>
      </Card>

      <Card padding="md">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><ShieldCheck size={18} /></span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Access</h3>
            <p className="text-xs text-slate-500">Authentication status</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600">Authentication is not configured in this build. Profile and account settings are intentionally not displayed.</p>
      </Card>
    </div>
  )
}
