import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export type BadgeTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral'

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-brand-green-soft text-brand-green-dark border-emerald-200',
  info: 'bg-sky-soft text-sky-accent border-blue-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-slate-100 text-ink-muted border-slate-200',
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
