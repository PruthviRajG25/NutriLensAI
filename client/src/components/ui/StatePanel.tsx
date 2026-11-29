import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Loader2,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type StateVariant = 'loading' | 'empty' | 'error' | 'success'

interface VariantConfig {
  icon: LucideIcon
  iconWrap: string
  defaultTitle: string
}

const VARIANT_MAP: Record<StateVariant, VariantConfig> = {
  loading: {
    icon: Loader2,
    iconWrap: 'bg-sky-soft text-sky-accent dark:bg-sky-500/15 dark:text-sky-300',
    defaultTitle: 'Loading data...',
  },
  empty: {
    icon: Inbox,
    iconWrap:
      'bg-slate-100 text-ink-muted dark:bg-slate-700/50 dark:text-slate-300',
    defaultTitle: 'Nothing here yet',
  },
  error: {
    icon: AlertCircle,
    iconWrap: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    defaultTitle: 'Something went wrong',
  },
  success: {
    icon: CheckCircle2,
    iconWrap:
      'bg-brand-green-soft text-brand-green-dark dark:bg-emerald-500/15 dark:text-emerald-300',
    defaultTitle: 'Completed',
  },
}

interface StatePanelProps {
  variant: StateVariant
  title?: string
  description: string
  action?: ReactNode
  className?: string
}

export function StatePanel({
  variant,
  title,
  description,
  action,
  className,
}: StatePanelProps) {
  const cfg = VARIANT_MAP[variant]
  const Icon = cfg.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center',
        className,
      )}
    >
      <div
        className={cn(
          'mb-3 flex h-11 w-11 items-center justify-center rounded-full',
          cfg.iconWrap,
        )}
      >
        <Icon
          className={cn('h-5 w-5', variant === 'loading' && 'animate-spin')}
          aria-hidden="true"
        />
      </div>
      <h3 className="text-sm font-semibold text-navy-900">
        {title ?? cfg.defaultTitle}
      </h3>
      <p className="mt-1 max-w-md text-sm text-ink-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
