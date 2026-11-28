import { LogOut, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import nutrilensLogo from '../../assets/nutrilens-logo.jpg'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/cn'
import { PRIMARY_NAV_ITEMS } from './navItems'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { isMockMode, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    onNavigate?.()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col justify-between border-r border-border/70 bg-card text-navy-950 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col">
        <div className="flex h-16 items-center px-4">
          <Link
            to="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-xl py-1"
          >
            <img
              src={nutrilensLogo}
              alt="NutriLens AI"
              className="h-9 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="px-4 py-2">
          <div className="flex items-center justify-between rounded-xl bg-surface-low px-3 py-1.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-green" />
              <span className="text-[11px] font-semibold text-brand-green">
                {isMockMode ? 'Demo AI & OCR Active' : 'Live AI & DB Active'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-ink-muted">v2.0</span>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="mt-1 flex-1 space-y-1 overflow-y-auto px-3 py-2"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all',
                    isActive
                      ? 'bg-clinical-blue-light font-semibold text-white shadow-xs'
                      : 'text-ink-muted hover:bg-surface-high/60 hover:text-navy-950',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <div className="space-y-2 p-4">
        <div className="rounded-xl bg-surface-low p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-ink-muted">
              System Status
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-brand-green">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green" />
              Connected
            </span>
          </div>
          <p className="mt-1 truncate text-[11px] text-ink-muted">
            {isMockMode
              ? 'Backend: Preview Mock Mode'
              : 'Backend: Express + MongoDB + FastAPI'}
          </p>
        </div>
        <div className="flex items-center justify-between px-1 text-[11px] text-ink-muted">
          <span>Mini Project Part 2</span>
          <span>•</span>
          <span>5th Sem CS/IT</span>
        </div>
      </div>
    </div>
  )
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-72">
        <SidebarContent />
      </aside>

      {isOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-navy-950/40 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-xl">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 z-20 rounded-lg p-1.5 text-ink-muted hover:bg-surface-low hover:text-navy-950"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      ) : null}
    </>
  )
}
