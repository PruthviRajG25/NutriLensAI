import {
  Activity,
  ArrowRight,
  HeartPulse,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCircle2,
} from 'lucide-react'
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

      {/* Floating mint leaves */}
      <FloatingLeaf className="float-slow pointer-events-none absolute top-28 left-[18%] hidden h-11 w-11 rotate-12 opacity-80 lg:block" />
      <FloatingLeaf className="float-delayed pointer-events-none absolute top-32 right-[18%] hidden h-10 w-10 -rotate-45 opacity-80 lg:block" />
      <FloatingLeaf className="float-delayed pointer-events-none absolute bottom-24 left-[22%] hidden h-9 w-9 -rotate-12 opacity-75 lg:block" />
      <FloatingLeaf className="float-slow pointer-events-none absolute right-[21%] bottom-28 hidden h-11 w-11 rotate-45 opacity-80 lg:block" />

      {/* 4 Floating Dish Plates on Desktop/Laptop */}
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
      <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-10">
        <Link
          to="/"
          className="flex items-center transition-transform duration-200 hover:scale-[1.02]"
        >
          <BrandLogo
            desktopClassName="h-14 w-auto object-contain sm:h-16"
            mobileClassName="h-14 w-auto object-contain"
          />
        </Link>

        <nav
          aria-label="Landing navigation"
          className="flex items-center gap-3 text-xs font-medium sm:gap-6 sm:text-sm"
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
            className="hidden transition-colors hover:text-[#10b981] sm:inline"
          >
            Lab Reports
          </Link>
          <Link
            to="/chat"
            className="hidden transition-colors hover:text-[#10b981] md:inline"
          >
            AI Coach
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
            aria-label={isAuthenticated ? 'Open Dashboard' : 'Sign In'}
            className="btn-glossy inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#0f2942] shadow-xs backdrop-blur-md hover:bg-white"
          >
            <UserCircle2
              className="h-4 w-4 text-[#10b981]"
              aria-hidden="true"
            />
            <span>{isAuthenticated ? 'Dashboard' : 'Sign In'}</span>
          </Link>
        </nav>
      </header>

      {/* Center Hero Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-8">
        {/* Compact dish showcase strip on mobile/tablet only */}
        <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
          {[dishChole, dishIdli, dishSalad, dishDosa].map((src, idx) => (
            <div
              key={idx}
              className="h-14 w-14 overflow-hidden rounded-full border-2 border-white/80 bg-white/60 p-0.5 shadow-md sm:h-16 sm:w-16"
            >
              <img
                src={src}
                alt=""
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          ))}
        </div>

        <div
          className={
            isDark
              ? 'mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-emerald-200 shadow-xs backdrop-blur-md'
              : 'mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-white/80 px-4 py-1.5 text-xs font-medium text-[#0f5132] shadow-xs backdrop-blur-md'
          }
        >
          <Activity className="h-3.5 w-3.5 text-[#10b981]" aria-hidden="true" />
          <span>Personalized Nutrition &amp; Health Intelligence</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
          Smart Nutrition
        </h1>
        <p className="mt-1.5 text-3xl font-bold tracking-tight sm:text-5xl">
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
              ? 'mx-auto mt-6 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base'
              : 'mx-auto mt-6 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base'
          }
        >
          Decode packaged food labels with OCR and barcode scanning, review
          laboratory report markers, and get allergy-safe meal recommendations
          grounded in trusted nutrition science.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="btn-glossy inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#22c55e] to-[#0f7648] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(16,185,129,0.6)] hover:shadow-[0_16px_34px_-8px_rgba(16,185,129,0.75)]"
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
                ? 'btn-glossy inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20'
                : 'btn-glossy inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-white/85 px-6 py-3.5 text-sm font-semibold text-[#0f2942] shadow-xs backdrop-blur-md hover:bg-white'
            }
          >
            <span>{isAuthenticated ? 'Try NutriScan AI' : 'Sign In'}</span>
          </Link>
        </div>

        {/* 3-Pillar Feature Trust Strip */}
        <div className="mt-10 grid w-full max-w-xl grid-cols-1 gap-4 border-t border-emerald-500/15 pt-6 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-2.5 text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs leading-tight font-medium">
              Scan &amp; Analyze
              <span className="block opacity-75">Food Labels</span>
            </span>
          </div>

          <div className="flex items-center justify-center gap-2.5 text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs leading-tight font-medium">
              Track Your
              <span className="block opacity-75">Health &amp; Labs</span>
            </span>
          </div>

          <div className="flex items-center justify-center gap-2.5 text-left">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-[#16a34a]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs leading-tight font-medium">
              Personalized
              <span className="block opacity-75">Recommendations</span>
            </span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-5 text-center text-xs font-medium opacity-70">
        Screening &amp; wellness guidance · Built for everyday clarity
      </footer>
    </div>
  )
}
