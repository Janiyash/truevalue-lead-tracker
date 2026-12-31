import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '../ui/Button'

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle size={22} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">Something went wrong</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{message}</p>
      {onRetry ? (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" onClick={onRetry} icon={<RefreshCw size={15} />}>Try again</Button>
        </div>
      ) : null}
    </div>
  )
}
