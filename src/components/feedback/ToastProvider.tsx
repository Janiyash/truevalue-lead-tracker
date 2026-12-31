import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from "../../lib/format";
type ToastTone = 'success' | 'error' | 'info'
type Toast = { id: string; tone: ToastTone; message: string }

type ToastContextValue = { notify: (tone: ToastTone, message: string) => void }

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify = useCallback((tone: ToastTone, message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    setToasts((prev) => [...prev, { id, tone, message }])
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200)
  }, [])

  const value = useMemo(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg animate-slide-in-right',
              t.tone === 'success' && 'border-emerald-200 bg-white text-emerald-800',
              t.tone === 'error' && 'border-rose-200 bg-white text-rose-800',
              t.tone === 'info' && 'border-slate-200 bg-white text-slate-800',
            )}
            role="status"
            aria-live="polite"
          >
            <span className={cn('mt-0.5', t.tone === 'success' && 'text-emerald-600', t.tone === 'error' && 'text-rose-600', t.tone === 'info' && 'text-brand-600')}>
              {t.tone === 'success' ? <CheckCircle2 size={18} /> : t.tone === 'error' ? <AlertCircle size={18} /> : <Info size={18} />}
            </span>
            <p className="flex-1 text-sm font-medium">{t.message}</p>
            <button onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
