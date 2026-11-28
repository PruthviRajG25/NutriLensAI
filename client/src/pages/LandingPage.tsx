import { Activity, ArrowRight, Moon, Sun, UserCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import leftBowlImg from '../assets/bowl-left.jpg'
import rightBowlImg from '../assets/bowl-right.jpg'
import nutrilensLogo from '../assets/nutrilens-logo.jpg'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'

function BotanicalLeaf({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M60 132C60 92 64 52 84 16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M62 96C42 92 28 78 24 60C42 62 56 76 62 96Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M66 68C84 62 98 48 102 32C84 36 72 50 66 68Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M68 48C50 42 40 28 38 14C54 18 64 32 68 48Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div
      className={
        theme === 'dark'
          ? 'relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#071422] text-slate-100'
          : 'relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#f9fcfa] text-navy-900'
      }
    >
      {/* Organic corner shapes */}
      <div
        aria-hidden="true"
        className={
          theme === 'dark'
            ? 'pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#10382e]/50'
            : 'pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#d4ebdd]/85'
        }
      />
      <div
        aria-hidden="true"
        className={
          theme === 'dark'
            ? 'pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-[#0f2942]/80'
            : 'pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-[#cce6d6]/80'
        }
      />
      <div
        aria-hidden="true"
        className={
          theme === 'dark'
            ? 'pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-[#10382e]/45'
            : 'pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-[#d4ebdd]/80'
        }
      />
      <div
        aria-hidden="true"
        className={
          theme === 'dark'
            ? 'pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-[#0f2942]/75'
            : 'pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 rounded-full bg-[#c5e2d1]/80'
        }
      />

      {/* Botanical line accents */}
      <BotanicalLeaf className="pointer-events-none absolute bottom-6 left-28 hidden h-32 w-28 text-[#8cb89f]/70 md:block" />
      <BotanicalLeaf className="pointer-events-none absolute right-28 bottom-6 hidden h-32 w-28 -scale-x-100 text-[#8cb89f]/70 md:block" />

      {/* Left & Right Bowl Visuals */}
      <div className="pointer-events-none absolute top-1/2 -left-28 hidden h-72 w-72 -translate-y-1/2 overflow-hidden rounded-full border-8 border-white/80 bg-[#f9fcfa] shadow-xl lg:block xl:-left-16 xl:h-80 xl:w-80">
        <img
          src={leftBowlImg}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>
      <div className="pointer-events-none absolute top-1/2 -right-28 hidden h-72 w-72 -translate-y-1/2 overflow-hidden rounded-full border-8 border-white/80 bg-[#f9fcfa] shadow-xl lg:block xl:-right-16 xl:h-80 xl:w-80">
        <img
          src={rightBowlImg}
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-10">
        <Link
          to="/"
          className="flex items-center rounded-2xl bg-white/95 px-2.5 py-1 shadow-xs backdrop-blur-xs"
        >
          <img
            src={nutrilensLogo}
            alt="NutriLens AI — Smart Nutrition System"
            className="h-9 w-auto object-contain sm:h-11"
          />
        </Link>

        <nav
          aria-label="Landing navigation"
          className="flex items-center gap-4 text-xs font-medium sm:gap-7 sm:text-sm"
        >
          <Link
            to="/"
            className="border-b-2 border-[#4f8b6d] pb-0.5 font-semibold"
          >
            Home
          </Link>
          <Link to="/nutriscan" className="hover:text-[#4f8b6d]">
            NutriScan
          </Link>
          <Link
            to="/reports"
            className="hidden hover:text-[#4f8b6d] sm:inline"
          >
            Lab Reports
          </Link>
          <Link
            to="/chat"
            className="hidden hover:text-[#4f8b6d] md:inline"
          >
            AI Coach
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4f8b6d]/30 bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-[#3f7559] backdrop-blur-xs hover:bg-[#e8f5ee]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            aria-label={isAuthenticated ? 'Open Dashboard' : 'Sign In'}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#4f8b6d]/30 bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#3f7559] backdrop-blur-xs hover:bg-[#e8f5ee]"
          >
            <UserCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{isAuthenticated ? 'Dashboard' : 'Sign In'}</span>
          </Link>
        </nav>
      </header>

      {/* Center Hero Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#8cc5a6]/60 bg-white/85 px-3.5 py-1 text-xs font-medium text-[#3f7559] backdrop-blur-xs">
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Personalized Nutrition &amp; Health Intelligence</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#78c59e] sm:text-6xl">
          Smart Nutrition
        </h1>
        <p className="mt-1.5 text-2xl font-bold tracking-tight sm:text-4xl">
          For Healthier Choices
        </p>

        <p className="mt-5 text-sm font-semibold text-[#3fa472] sm:text-base">
          Scan Labels, Track Labs &amp; Eat Smarter
        </p>

        <p
          className={
            theme === 'dark'
              ? 'mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-300'
              : 'mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted'
          }
        >
          Decode packaged food labels with OCR and barcode scanning, review
          laboratory report markers, and get allergy-safe meal recommendations
          grounded in trusted nutrition science.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-full bg-[#4f8b6d] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3f7559]"
          >
            <span>
              {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {!isAuthenticated ? (
            <Link
              to="/login"
              className="inline-flex items-center rounded-full border border-[#4f8b6d]/35 bg-white/90 px-6 py-3 text-sm font-semibold text-[#0f2942] backdrop-blur-xs transition-colors hover:bg-[#e8f5ee]"
            >
              Sign In
            </Link>
          ) : null}
        </div>
      </main>

      {/* Bottom Footer Note */}
      <footer className="relative z-10 px-6 pb-6 text-center text-xs font-medium opacity-75">
        Screening &amp; wellness guidance · Built for everyday clarity
      </footer>
    </div>
  )
}
