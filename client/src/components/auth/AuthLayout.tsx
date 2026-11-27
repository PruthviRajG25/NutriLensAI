import { CheckCircle2, HeartPulse, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge } from '../ui/StatusBadge'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

const HIGHLIGHTS = [
  'Track BMI, health profile, allergies, and fitness goals in one place',
  'Scan packaged food labels with editable OCR verification',
  'Review laboratory report markers and allergy-safe food picks',
]

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-12">
      <aside className="hidden bg-navy-900 px-10 py-12 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green text-white shadow-xs">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight">
                NutriLens AI
              </p>
              <p className="text-xs text-slate-300">
                Personalized Nutrition &amp; Health Intelligence
              </p>
            </div>
          </div>

          <h2 className="mt-12 text-2xl font-semibold leading-snug text-white">
            Clarity on every food label, lab marker, and daily nutrition choice.
          </h2>

          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-slate-200"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand-green"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-white/10 pt-5 text-xs leading-relaxed text-slate-400">
          Educational &amp; screening support only. NutriLens AI does not replace
          clinical diagnosis or medical advice.
        </p>
      </aside>

      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green text-white">
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-navy-900">
                NutriLens AI
              </span>
            </div>
            <StatusBadge tone="info">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mock Auth</span>
            </StatusBadge>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-navy-900">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
