import { Bell, Menu, Search, UserCircle2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

interface TopBarProps {
  onOpenMenu: () => void
}

export function TopBar({ onOpenMenu }: TopBarProps) {
  const { user, isMockMode } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!query.trim()) return
    navigate('/nutriscan')
    setQuery('')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-card/90 shadow-[0_1px_8px_rgba(0,0,0,0.03)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-navy-900 hover:bg-surface-low lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <form onSubmit={handleSearch} className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food scans, barcodes, or lab reports..."
              aria-label="Search food scans or lab reports"
              className="w-full rounded-xl bg-surface-low py-2 pr-4 pl-9 text-xs text-ink placeholder:text-ink-muted/80 focus:ring-2 focus:ring-clinical-blue-light/25 focus:outline-none sm:text-sm"
            />
          </form>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-1.5 rounded-full bg-brand-green-soft/60 px-3 py-1 text-[11px] font-semibold text-brand-green-dark md:flex">
            <span className="h-2 w-2 rounded-full bg-brand-green" />
            <span>{isMockMode ? 'Demo AI & OCR' : 'Live AI & OCR'}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/reports')}
            aria-label="View lab reports"
            className="relative rounded-xl p-2 text-ink-muted transition-colors hover:bg-surface-high/60 hover:text-navy-950"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-600 ring-2 ring-card" />
          </button>

          <div className="hidden h-7 w-px bg-border sm:block" />

          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden flex-col text-right sm:flex">
                <span className="text-xs font-semibold text-navy-950">
                  {user.name}
                </span>
                <span className="text-[11px] text-ink-muted">{user.email}</span>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-low text-clinical-blue ring-2 ring-clinical-blue-light/20">
                <UserCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
