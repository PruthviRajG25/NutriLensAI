import {
  Activity,
  ArrowRight,
  HeartPulse,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import dishChole from '../assets/dish-chole.jpg'
import dishDosa from '../assets/dish-dosa.jpg'
import dishIdli from '../assets/dish-idli.jpg'
import dishSalad from '../assets/dish-salad.jpg'
import { BrandLogo } from '../components/ui/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'

function FloatingLeaf({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 52C14 26 30 12 54 10C52 34 38 50 12 52Z"
        fill="url(#leafGrad)"
      />
      <path
        d="M14 50C26 36 38 24 52 12"
        stroke="#0f5132"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="leafGrad" x1="12" y1="52" x2="54" y2="10">
          <stop stopColor="#22c55e" />
          <stop offset="1" stopColor="#86efac" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isDark = theme === 'dark'

  return (
    <div
      className={
        isDark
          ? 'page-enter relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-linear-to-br from-[#071422] via-[#0c2235] to-[#08241d] text-slate-100'
          : 'page-enter relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-linear-to-br from-[#eefaf3] via-[#f8fcfa] to-[#e4f7ec] text-[#0f2942]'
      }
    >
      {/* Glossy ambient wave glows */}
      <div
        aria-hidden="true"
        className={
          isDark
            ? 'pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl'
            : 'pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-emerald-300/40 blur-3xl'
        }
      />
      <div
        aria-hidden="true"
        className={
          isDark
            ? 'pointer-events-none absolute -right-24 -bottom-24 h-[28rem] w-[28rem] rounded-full bg-emerald-400/12 blur-3xl'
            : 'pointer-events-none absolute -right-24 -bottom-24 h-[28rem] w-[28rem] rounded-full bg-emerald-300/35 blur-3xl'
        }
      />
      <div
        aria-hidden="true"
        className={
          isDark
            ? 'pointer-events-none absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl'
            : 'pointer-events-none absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-white/80 blur-2xl'
        }
      />

      {/* Floating mint leaves (desktop) */}
      <FloatingLeaf className="float-slow pointer-events-none absolute top-28 left-[18%] hidden h-11 w-11 rotate-12 opacity-80 lg:block" />
      <FloatingLeaf className="float-delayed pointer-events-none absolute top-32 right-[18%] hidden h-10 w-10 -rotate-45 opacity-80 lg:block" />
      <FloatingLeaf className="float-delayed pointer-events-none absolute bottom-24 left-[22%] hidden h-9 w-9 -rotate-12 opacity-75 lg:block" />
      <FloatingLeaf className="float-slow pointer-events-none absolute right-[21%] bottom-28 hidden h-11 w-11 rotate-45 opacity-80 lg:block" />

      {/* 4 Floating Dish Plates on Laptop/Desktop */}
      <div className="float-slow pointer-events-none absolute top-24 -left-10 hidden h-52 w-52 overflow-hidden rounded-full border-4 border-white/75 bg-white/50 p-1.5 shadow-[0_20px_45px_-12px_rgba(16,185,129,0.28)] backdrop-blur-md lg:block xl:left-4 xl:h-56 xl:w-56">
        <img
          src={dishChole}
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      <div className="float-delayed pointer-events-none absolute bottom-12 -left-12 hidden h-56 w-56 overflow-hidden rounded-full border-4 border-white/75 bg-white/50 p-1.5 shadow-[0_20px_45px_-12px_rgba(16,185,129,0.28)] backdrop-blur-md lg:block xl:left-2 xl:h-60 xl:w-60">
        <img
          src={dishIdli}
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      <div className="float-delayed pointer-events-none absolute top-24 -right-10 hidden h-52 w-52 overflow-hidden rounded-full border-4 border-white/75 bg-white/50 p-1.5 shadow-[0_20px_45px_-12px_rgba(16,185,129,0.28)] backdrop-blur-md lg:block xl:right-4 xl:h-56 xl:w-56">
        <img
          src={dishSalad}
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      <div className="float-slow pointer-events-none absolute -right-12 bottom-12 hidden h-56 w-56 overflow-hidden rounded-full border-4 border-white/75 bg-white/50 p-1.5 shadow-[0_20px_45px_-12px_rgba(16,185,129,0.28)] backdrop-blur-md lg:block xl:right-2 xl:h-60 xl:w-60">
        <img
          src={dishDosa}
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 pt-4 sm:px-10 sm:pt-5">
        <Link
          to="/"
          className="flex items-center transition-transform duration-200 hover:scale-[1.02]"
        >
          <BrandLogo
            desktopClassName="h-16 w-auto object-contain sm:h-20"
            mobileClassName="h-16 w-auto object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-6 text-sm font-medium md:flex"
        >
          <Link
            to="/"
            className="border-b-2 border-[#10b981] pb-0.5 font-semibold"
          >
            Home
          </Link>
          <Link
            to="/nutriscan"
            className="transition-colors hover:text-[#10b981]"
          >
            NutriScan
          </Link>
          <Link
            to="/reports"
            className="transition-colors hover:text-[#10b981]"
          >
            Lab Reports
          </Link>
          <Link to="/chat" className="transition-colors hover:text-[#10b981]">
            AI Nutritionist
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            className="btn-glossy inline-flex items-center justify-center rounded-full border border-emerald-500/30 bg-white/80 p-2 text-[#0f5132] shadow-xs backdrop-blur-md hover:bg-white"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-500" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="btn-glossy inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-white/85 px-4 py-2 text-xs font-semibold text-[#0f2942] shadow-xs backdrop-blur-md hover:bg-white"
          >
            <UserCircle2
              className="h-4 w-4 text-[#10b981]"
              aria-hidden="true"
            />
            <span>{isAuthenticated ? 'Dashboard' : 'Sign In'}</span>
          </Link>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            className="btn-glossy inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/30 bg-white/85 text-[#0f5132] shadow-xs backdrop-blur-md"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-500" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="btn-glossy inline-flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/30 bg-white/85 text-[#0f2942] shadow-xs backdrop-blur-md"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen ? (
        <div
          className={
            isDark
              ? 'auth-form-enter relative z-20 mx-4 mt-3 rounded-2xl border border-white/15 bg-[#0c1d30]/95 p-4 shadow-xl backdrop-blur-xl md:hidden'
              : 'auth-form-enter relative z-20 mx-4 mt-3 rounded-2xl border border-white bg-white/95 p-4 shadow-xl backdrop-blur-xl md:hidden'
          }
        >
          <nav className="flex flex-col gap-2 text-sm font-medium">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-emerald-500/15 px-3.5 py-2.5 font-semibold text-[#16a34a]"
            >
              Home
            </Link>
            <Link
              to="/nutriscan"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 hover:bg-emerald-500/10"
            >
              NutriScan AI
            </Link>
            <Link
              to="/reports"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 hover:bg-emerald-500/10"
            >
              Lab Reports
            </Link>
            <Link
              to="/chat"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 hover:bg-emerald-500/10"
            >
              AI Nutritionist
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#22c55e] to-[#0f7648] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <UserCircle2 className="h-4 w-4" />
              <span>{isAuthenticated ? 'Open Dashboard' : 'Sign In'}</span>
            </Link>
          </nav>
        </div>
      ) : null}

      {/* Center Hero Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-6 text-center sm:px-8 sm:py-8">
        <div
          className={
            isDark
              ? 'mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-emerald-200 shadow-xs backdrop-blur-md'
              : 'mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-white/80 px-4 py-1.5 text-xs font-medium text-[#0f5132] shadow-xs backdrop-blur-md'
          }
        >
          <Activity className="h-3.5 w-3.5 text-[#10b981]" aria-hidden="true" />
          <span>Personalized Nutrition &amp; Health Intelligence</span>
        </div>

        <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-6xl">
          Smart Nutrition
        </h1>
        <p className="mt-1.5 text-2xl font-bold tracking-tight sm:text-5xl">
          For{' '}
          <span className="relative inline-block text-[#16a34a]">
            Healthier
            <svg
              viewBox="0 0 180 14"
              fill="none"
              aria-hidden="true"
              className="absolute -bottom-2 left-0 w-full"
            >
              <path
                d="M3 10C48 3 128 2 177 8"
                stroke="#22c55e"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>{' '}
          Choices
        </p>

        <p
          className={
            isDark
              ? 'mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base'
              : 'mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base'
          }
        >
          Decode packaged food labels with OCR and barcode scanning, review
          laboratory report markers, and get allergy-safe meal recommendations
          grounded in trusted nutrition science.
        </p>

        {/* Action Buttons */}
        <div className="mt-6 flex w-full max-w-sm flex-col gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="btn-glossy inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#22c55e] to-[#0f7648] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(16,185,129,0.6)] hover:shadow-[0_16px_34px_-8px_rgba(16,185,129,0.75)]"
          >
            <span>
              {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            to={isAuthenticated ? '/nutriscan' : '/login'}
            className={
              isDark
                ? 'btn-glossy inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20'
                : 'btn-glossy inline-flex items-center justify-center gap-2 rounded-full border border-emerald-600/30 bg-white/85 px-6 py-3.5 text-sm font-semibold text-[#0f2942] shadow-xs backdrop-blur-md hover:bg-white'
            }
          >
            <span>{isAuthenticated ? 'Try NutriScan AI' : 'Sign In'}</span>
          </Link>
        </div>

        {/* Premium Mobile/Tablet Dish Spotlight Showcase */}
        <div className="mt-7 flex items-center justify-center lg:hidden">
          <div className="relative flex items-center justify-center">
            <div className="float-delayed -mr-5 h-24 w-24 overflow-hidden rounded-full border-2 border-white/80 bg-white/60 p-1 shadow-lg backdrop-blur-md sm:h-28 sm:w-28">
              <img
                src={dishIdli}
                alt="Idli breakfast"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <div className="float-slow relative z-10 h-32 w-32 overflow-hidden rounded-full border-4 border-white/90 bg-white/70 p-1.5 shadow-[0_18px_40px_-10px_rgba(16,185,129,0.4)] backdrop-blur-md sm:h-36 sm:w-36">
              <img
                src={dishSalad}
                alt="Fresh nutrition bowl"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
            <div className="float-delayed -ml-5 h-24 w-24 overflow-hidden rounded-full border-2 border-white/80 bg-white/60 p-1 shadow-lg backdrop-blur-md sm:h-28 sm:w-28">
              <img
                src={dishDosa}
                alt="Masala dosa"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 3-Pillar Feature Trust Strip (clean 3-col cards on mobile, sleek inline row on desktop) */}
        <div className="mt-7 grid w-full max-w-xl grid-cols-3 gap-2 border-t border-emerald-500/15 pt-5 sm:mt-9 sm:gap-4 sm:pt-6">
          <div className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] leading-tight font-medium sm:text-xs">
              Scan &amp; Analyze
              <span className="block opacity-75">Food Labels</span>
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] leading-tight font-medium sm:text-xs">
              Track Your
              <span className="block opacity-75">Health &amp; Labs</span>
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] leading-tight font-medium sm:text-xs">
              Personalized
              <span className="block opacity-75">Meal Picks</span>
            </span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-4 text-center text-[11px] font-medium opacity-70 sm:pb-5 sm:text-xs">
        Screening &amp; wellness guidance · Built for everyday clarity
      </footer>
    </div>
  )
}
