# NutriLens AI — Frontend (`client/`)

React + TypeScript + Vite web application for **NutriLens AI**.

## Prerequisites & Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start Vite development server (`http://localhost:5173`, proxies `/api` to `http://localhost:5000`)
- `npm run build` — Run TypeScript type check (`tsc -b`) and build production bundle
- `npm run lint` — Run Oxlint checks
- `npm run test` — Run frontend utility tests using Node test runner
- `npm run preview` — Preview production build locally

## Modular `src/` Folder Structure

- `assets/` — Static images, logos, and icons imported by components
- `components/` — Reusable UI primitives (`ui/`), navigation (`navigation/`), and auth shell (`auth/`)
- `layouts/` — Main authenticated `DashboardLayout` shell
- `pages/` — Screens for Login, Register, Dashboard, Health Profile & BMI, NutriScan AI, Lab Reports, Recommendations, AI Chatbot, and Tracking
- `routes/` — React Router configuration (`AppRouter.tsx`) and `ProtectedRoute` / `PublicOnlyRoute`
- `services/` — Axios API client (`apiClient.ts`), `authService.ts`, and `nutriDataService.ts`
- `hooks/` — `useAuth` hook
- `context/` — `AuthContext` provider and context definition
- `types/` — Shared TypeScript interfaces matching `docs/api-contract.md`
- `utils/` — Pure helpers (`cn.ts`, `healthCalculations.ts`)
