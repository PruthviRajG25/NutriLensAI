import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '../components/navigation/Sidebar'
import { TopBar } from '../components/navigation/TopBar'

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-surface text-ink">
      {/* Subtle glossy ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 right-10 h-96 w-96 rounded-full bg-brand-green/10 blur-3xl" />
        <div className="absolute bottom-0 left-72 h-96 w-96 rounded-full bg-sky-accent/10 blur-3xl" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#0f2942] focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-64">
        <TopBar onOpenMenu={() => setMobileMenuOpen(true)} />

        <main
          id="main-content"
          className="page-enter mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>

        <footer className="border-t border-border/70 bg-card/60 px-4 py-3 text-center text-xs text-ink-muted backdrop-blur-sm sm:px-6 lg:px-8">
          NutriLens AI provides nutrition insights and screening tools only.
          Always consult a qualified clinician for medical advice.
        </footer>
      </div>
    </div>
  )
}
