import { ClipboardList, Plus } from 'lucide-react'
import { Button } from '../ui/Button'

interface HeaderProps {
  title: string
  subtitle?: string
  onPrimaryAction?: () => void
  primaryActionLabel?: string
}

export function Header({
  title,
  subtitle,
  onPrimaryAction,
  primaryActionLabel = 'Add lead',
}: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
            <ClipboardList size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
              Truevalue
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
          </div>
        </div>

        {onPrimaryAction ? (
          <div className="flex items-center gap-2">
            <Button onClick={onPrimaryAction} icon={<Plus size={16} />}>
              {primaryActionLabel}
            </Button>
          </div>
        ) : null}
      </div>
    </header>
  )
}
