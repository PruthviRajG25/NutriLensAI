import { Menu, Moon, ShieldCheck, Sun, UserCircle2 } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import { StatusBadge } from '../ui/StatusBadge'
import { PRIMARY_NAV_ITEMS } from './navItems'

interface TopBarProps {
  onOpenMenu: () => void
}

export function TopBar({ onOpenMenu }: TopBarProps) {
  const { pathname } = useLocation()
  const { user, isMockMode } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const activeItem =
    PRIMARY_NAV_ITEMS.find((item) => pathname.startsWith(item.to)) ??
    PRIMARY_NAV_ITEMS[0]

  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-ink hover:bg-surface-low lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-ink sm:text-lg">
              {activeItem.label}
            </h1>
            <p className="hidden truncate text-xs text-ink-muted sm:block">
              {activeItem.description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium text-ink shadow-xs transition-colors hover:bg-surface-low"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon
                  className="h-3.5 w-3.5 text-sky-accent"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          {isMockMode ? (
            <StatusBadge tone="info" className="hidden sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mock Mode</span>
            </StatusBadge>
          ) : null}

          {user ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs font-medium text-ink shadow-xs">
              <UserCircle2
                className="h-4 w-4 text-brand-green"
                aria-hidden="true"
              />
              <span className="max-w-[120px] truncate">{user.name}</span>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
