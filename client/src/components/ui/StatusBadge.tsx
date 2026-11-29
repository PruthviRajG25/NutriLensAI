import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type BadgeTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral'

const TONE_CLASSES: Record<BadgeTone, string> = {
  success:
    'border-emerald-200 bg-brand-green-soft text-brand-green-dark dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  info: 'border-blue-200 bg-sky-soft text-sky-accent dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
  warning:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  danger:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300',
  neutral:
    'border-slate-200 bg-slate-100 text-ink-muted dark:border-slate-600/40 dark:bg-slate-700/40 dark:text-slate-300',
}

interface StatusBadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

export function StatusBadge({
  children,
  tone = 'neutral',
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
