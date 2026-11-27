import { Activity } from 'lucide-react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

function SetupPlaceholder() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-brand-green-soft px-3 py-1 text-sm font-medium text-brand-green-dark">
          <Activity className="h-4 w-4" aria-hidden="true" />
          <span>NutriLens AI · Frontend Design System Ready</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900">
          Personalized Nutrition &amp; Health Intelligence
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Milestone 2 configured Tailwind CSS, healthcare color tokens, React
          Router, Axios, Recharts, Lucide icons, and the modular{' '}
          <code className="rounded bg-sky-soft px-1.5 py-0.5 text-xs text-navy-800">
            src/
          </code>{' '}
          architecture.
        </p>
      </section>
    </main>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SetupPlaceholder />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
