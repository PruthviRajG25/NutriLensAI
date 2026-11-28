import {
  Activity,
  ArrowRight,
  BotMessageSquare,
  FileText,
  Moon,
  ScanLine,
  Search,
  Sun,
  UserCircle2,
  Utensils,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import leftBowlImg from '../assets/bowl-left.jpg'
import rightBowlImg from '../assets/bowl-right.jpg'
import nutrilensLogo from '../assets/nutrilens-logo.jpg'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'

const FEATURES = [
  {
    title: 'NutriScan AI & Barcode',
    description:
      'Scan Indian or global barcodes via Open Food Facts, or upload nutrition label photos with OCR.',
    icon: ScanLine,
    to: '/nutriscan',
  },
  {
    title: 'Lab Report Analyzer',
    description:
      'Extract blood & metabolic markers from PDF or image reports and confirm values clearly.',
    icon: FileText,
    to: '/reports',
  },
  {
    title: 'Allergy-Safe Picks',
    description:
      'Deterministic meal recommendations that strictly exclude your allergies and match your goals.',
    icon: Utensils,
    to: '/recommendations',
  },
  {
    title: 'AI Nutrition Coach',
    description:
      'Ask nutrition and label questions grounded in WHO, FDA, and USDA FoodData Central sources.',
    icon: BotMessageSquare,
    to: '/chat',
  },
]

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
  const navigate = useNavigate()
  const [quickQuery, setQuickQuery] = useState('')

  function handleQuickSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isAuthenticated) {
      navigate('/nutriscan')
    } else {
      navigate('/login')
    }
  }

  return (
    <div
      className={
        theme === 'dark'
          ? 'min-h-screen bg-[#071422] px-3 py-6 text-slate-100 sm:px-6 lg:px-10 lg:py-10'
          : 'min-h-screen bg-[#b6d7c4] px-3 py-6 text-navy-900 sm:px-6 lg:px-10 lg:py-10'
      }
    >
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Main Hero Canvas */}
        <section
          className={
            theme === 'dark'
              ? 'relative overflow-hidden rounded-3xl border border-white/15 bg-[#0c1d30]/90 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)] backdrop-blur-xl'
              : 'relative overflow-hidden rounded-3xl border border-white/70 bg-[#f9fcfa]/92 shadow-[0_24px_60px_-15px_rgba(15,41,66,0.18)] backdrop-blur-xl'
          }
        >
          {/* Organic corner shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -left-20 h-72 w-72 rounded-full bg-[#d4ebdd]/80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full bg-[#cce6d6]/75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-80 w-80 rounded-full bg-[#d4ebdd]/75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-20 h-72 w-72 rounded-full bg-[#c5e2d1]/75"
          />

          {/* Botanical line accents */}
          <BotanicalLeaf className="pointer-events-none absolute bottom-4 left-24 hidden h-28 w-24 text-[#8cb89f]/70 md:block" />
          <BotanicalLeaf className="pointer-events-none absolute right-24 bottom-4 hidden h-28 w-24 -scale-x-100 text-[#8cb89f]/70 md:block" />

          {/* Left & Right Bowl Visuals */}
          <div className="pointer-events-none absolute top-1/2 -left-24 hidden h-64 w-64 -translate-y-1/2 overflow-hidden rounded-full border-8 border-white/80 bg-[#f9fcfa] shadow-lg lg:block xl:-left-16 xl:h-72 xl:w-72">
            <img
              src={leftBowlImg}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute top-1/2 -right-24 hidden h-64 w-64 -translate-y-1/2 overflow-hidden rounded-full border-8 border-white/80 bg-[#f9fcfa] shadow-lg lg:block xl:-right-16 xl:h-72 xl:w-72">
            <img
              src={rightBowlImg}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          {/* Top Navigation Bar */}
          <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 pt-5 sm:px-10">
            <Link
              to="/"
              className="flex items-center rounded-2xl bg-white/90 px-2.5 py-1 shadow-xs backdrop-blur-xs"
            >
              <img
                src={nutrilensLogo}
                alt="NutriLens AI — Smart Nutrition System"
                className="h-10 w-auto object-contain mix-blend-multiply sm:h-11"
              />
            </Link>

            <form
              onSubmit={handleQuickSearch}
              className="hidden items-center rounded-full bg-[#4f8b6d] px-3.5 py-1.5 text-white shadow-xs sm:flex"
            >
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Scan barcode or search..."
                aria-label="Quick barcode or food search"
                className="w-36 bg-transparent text-xs text-white placeholder:text-emerald-100 focus:outline-none md:w-44"
              />
              <button
                type="submit"
                aria-label="Go to NutriScan"
                className="ml-1 rounded-full p-0.5 text-white hover:bg-white/15"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>

            <nav
              aria-label="Landing navigation"
              className="flex items-center gap-5 text-xs font-medium text-navy-900 sm:gap-7 sm:text-sm"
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
              <Link to="/reports" className="hover:text-[#4f8b6d]">
                Lab Reports
              </Link>
              <Link to="/chat" className="hidden hover:text-[#4f8b6d] sm:inline">
                AI Coach
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === 'dark'
                    ? 'Switch to Light Mode'
                    : 'Switch to Dark Mode'
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4f8b6d]/30 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-[#3f7559] backdrop-blur-xs hover:bg-[#e8f5ee]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4f8b6d]/30 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#3f7559] backdrop-blur-xs hover:bg-[#e8f5ee]"
              >
                <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isAuthenticated ? 'Dashboard' : 'Sign In'}</span>
              </Link>
            </nav>
          </header>

          {/* Center Hero Content */}
          <div className="relative z-10 mx-auto max-w-2xl px-6 py-16 text-center sm:px-10 sm:py-24">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#8cc5a6]/60 bg-white/80 px-3 py-1 text-xs font-medium text-[#3f7559] backdrop-blur-xs">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Personalized Nutrition &amp; Health Intelligence</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#78c59e] sm:text-6xl">
              Smart Nutrition
            </h1>
            <p className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              For Healthier Choices
            </p>

            <p className="mt-5 text-sm font-semibold text-[#3fa472] sm:text-base">
              Scan Labels, Track Labs &amp; Eat Smarter
            </p>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
              Decode packaged food labels with OCR and barcode scanning, review
              laboratory report markers, and get allergy-safe meal
              recommendations grounded in trusted nutrition science.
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
                  className="inline-flex items-center rounded-full border border-[#4f8b6d]/35 bg-white/85 px-6 py-3 text-sm font-semibold text-navy-900 backdrop-blur-xs transition-colors hover:bg-[#e8f5ee]"
                >
                  Sign In
                </Link>
              ) : null}
            </div>

            <p className="mt-6 text-xs font-semibold tracking-wide text-navy-900/80">
              Screening &amp; wellness guidance · Built for everyday clarity
            </p>
          </div>
        </section>

        {/* Glossy Feature Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon
            return (
              <Link
                key={feat.title}
                to={feat.to}
                className="group rounded-2xl border border-white/70 bg-white/80 p-5 shadow-xs backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f5ee] text-[#3f7559] transition-colors group-hover:bg-[#4f8b6d] group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold text-navy-900">
                  {feat.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {feat.description}
                </p>
              </Link>
            )
          })}
        </section>
      </div>
    </div>
  )
}
