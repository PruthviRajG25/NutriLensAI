import {
  Activity,
  BotMessageSquare,
  FileText,
  LayoutDashboard,
  ScanLine,
  TrendingUp,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  description: string
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    description: 'Overview of health profile, BMI, scans, and reports',
  },
  {
    label: 'Health Profile & BMI',
    to: '/profile',
    icon: Activity,
    description: 'Manage personal metrics, allergies, goals, and BMI',
  },
  {
    label: 'NutriScan AI',
    to: '/nutriscan',
    icon: ScanLine,
    description: 'Scan packaged food labels, score, and compare products',
  },
  {
    label: 'Lab Reports',
    to: '/reports',
    icon: FileText,
    description: 'Upload PDF or image lab reports and confirm markers',
  },
  {
    label: 'Recommendations',
    to: '/recommendations',
    icon: Utensils,
    description: 'Allergy-safe personalized food recommendations',
  },
  {
    label: 'AI Nutritionist',
    to: '/chat',
    icon: BotMessageSquare,
    description: 'Source-grounded nutrition & wellness Q&A',
  },
  {
    label: 'Tracking & Trends',
    to: '/tracking',
    icon: TrendingUp,
    description: 'BMI, weight, scan, and lab report history charts',
  },
]
