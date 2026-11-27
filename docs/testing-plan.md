# NutriLens AI – Testing & Validation Plan

Results recorded during development must reflect real observed test runs—never fabricated percentages.

## 1. Frontend (`client/`)
- TypeScript strict type checking (`tsc --noEmit`) and production Vite build (`npm run build`).
- Responsive layout verification across desktop, tablet, and mobile viewports.
- Form validation, loading/error/empty states, protected route redirects, and user-flow tests.

## 2. Backend (`server/`)
- Authentication, JWT expiry/verification, and bcrypt hashing tests.
- Ownership isolation tests (User A cannot read/modify/delete User B's scans, reports, profile, or chat sessions).
- Deterministic BMI, nutrition scoring, missing (`null`) nutrition values, and allergy-exclusion tests.
- Upload validation (oversized files, invalid MIME types, SVG/HTML rejection) and AI service failure handling.

## 3. AI & Document Processing (`ai-service/`)
- Clear, blurry, and rotated food-label images; missing fields returning `null` (not `0`).
- Text-based PDFs (PyMuPDF) vs scanned PDFs/images (Tesseract OCR).
- RAG source relevance checks and guardrails against prompt injection or medical diagnosis claims.
