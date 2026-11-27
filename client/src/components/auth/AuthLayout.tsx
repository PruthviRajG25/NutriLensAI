import { CheckCircle2, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import nutrilensLogo from '../../assets/nutrilens-logo.jpg'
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
          <Link
            to="/"
            className="inline-flex items-center rounded-2xl bg-white px-3.5 py-2 shadow-xs"
          >
            <img
              src={nutrilensLogo}
              alt="NutriLens AI — Smart Nutrition System"
              className="h-10 w-auto object-contain"
            />
          </Link>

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
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-white px-2.5 py-1 shadow-xs"
            >
              <img
                src={nutrilensLogo}
                alt="NutriLens AI — Smart Nutrition System"
                className="h-8 w-auto object-contain"
              />
            </Link>
            <StatusBadge tone="info">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auth</span>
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
