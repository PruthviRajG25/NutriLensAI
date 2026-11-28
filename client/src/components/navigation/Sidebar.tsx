import { Home, LogOut, X } from 'lucide-react'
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
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    onNavigate?.()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col bg-[#0f2942] text-white shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <Link
          to="/"
          onClick={onNavigate}
          title="Back to Landing Page"
          className="flex w-full items-center justify-center rounded-xl bg-white/95 px-2.5 py-2 shadow-sm transition-transform hover:scale-[1.01] focus-visible:outline-white"
        >
          <img
            src={nutrilensLogo}
            alt="NutriLens AI — Smart Nutrition System"
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>

      <nav
        aria-label="Primary navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-[#163a5c] hover:text-white"
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Landing Page</span>
        </Link>

        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-brand-green text-white shadow-sm'
                    : 'text-slate-200 hover:bg-[#163a5c] hover:text-white',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        {user ? (
          <div className="mb-3 rounded-xl border border-white/10 bg-[#163a5c]/80 px-3 py-2.5 backdrop-blur-xs">
            <p className="truncate text-xs font-medium text-white">
              {user.name}
            </p>
            <p className="truncate text-[11px] text-slate-300">{user.email}</p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#163a5c] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-[#1e4d78]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
          Screening &amp; nutrition guidance only — not medical diagnosis.
        </p>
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
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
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
            className="fixed inset-0 bg-[#071422]/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-xl">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 z-20 rounded-lg p-1.5 text-slate-300 hover:bg-[#163a5c] hover:text-white"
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
