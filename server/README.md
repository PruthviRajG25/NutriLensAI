# NutriLens AI — Main Backend (`server/`)

Node.js + Express.js + TypeScript + MongoDB backend service.

## Setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start development server with `tsx watch`
- `npm run build` — Compile TypeScript into `dist/`
- `npm run start` — Run compiled production bundle
- `npm run test` — Run deterministic domain logic tests

## Security & Architecture Highlights

- Passwords hashed with `bcrypt` (12 rounds); `passwordHash` excluded from queries by default.
- JWT (`HS256`) enforced on all private endpoints with per-user `userId` ownership filtering.
- Zod schema validation on every request body; Multer memory storage restricts uploads to safe image/PDF MIME types and extensions (rejecting SVG/HTML).
- Internal `ai-service/` URL and secrets remain server-side only.
- BMI calculation, nutrition scoring, and allergy-safe food filtering execute deterministically in Node.js.
