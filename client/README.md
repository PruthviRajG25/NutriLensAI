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

- `npm run dev` — Start Vite development server
- `npm run build` — Run TypeScript type check (`tsc -b`) and build production bundle
- `npm run lint` — Run Oxlint checks
- `npm run preview` — Preview production build locally

## Modular `src/` Folder Structure

- `assets/` — Static images, logos, and icons imported by components
- `components/` — Reusable UI primitives (cards, badges, alerts, form controls, state views)
- `layouts/` — Page shell layouts (authenticated sidebar/topbar layout, auth layout)
- `pages/` — Route-level screens (Dashboard, Auth, Profile & BMI, NutriScan, Lab Reports, Recommendations, Chatbot, Tracking)
- `routes/` — React Router route definitions and protected-route wrappers
- `services/` — Axios API client and domain service modules communicating only with `server/`
- `hooks/` — Custom React hooks for shared state and data fetching
- `context/` — React context providers (auth session, notifications)
- `types/` — Shared TypeScript interfaces matching `docs/api-contract.md`
- `utils/` — Pure formatting, validation, and UI helper functions

## UI Testing Checklist

- [ ] Desktop, tablet, and mobile responsive layouts render cleanly without overflow
- [ ] Forms show clear inline validation and accessible labels
- [ ] Loading, empty, error, and success states are handled on every data view
- [ ] Protected routes redirect unauthenticated users cleanly
