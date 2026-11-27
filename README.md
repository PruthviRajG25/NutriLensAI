# NutriLens AI

**AI-Powered Personalized Nutrition and Health Intelligence Platform** (5th Semester Mini Project).

## Repository Structure

```text
NutriLens-AI/
├── client/        # React + TypeScript + Vite + Tailwind CSS frontend
├── server/        # Node.js + Express + TypeScript + MongoDB backend
├── ai-service/    # Python + FastAPI + Tesseract + PyMuPDF + LLM/RAG service
├── docs/          # Shared architecture, API contract, DB design, and testing docs
├── .gitignore
└── README.md
```

## Architecture Overview

- **`client/`** communicates exclusively with `server/` via REST APIs (`/api/*`). It never calls `ai-service/` directly from the browser.
- **`server/`** owns authentication (JWT + bcrypt), user health profiles, deterministic BMI calculation, deterministic nutrition scoring, allergy-safe food recommendations, MongoDB persistence, and file upload handling.
- **`ai-service/`** handles food-label OCR (Tesseract), laboratory report text/OCR extraction (PyMuPDF + Tesseract), structured LLM explanations, and RAG-grounded nutrition Q&A.

## Git Branch Strategy

- `main`: Stable project releases
- `develop`: Combined integration branch
- `feature/frontend`: Frontend development (`client/`)
- `feature/backend`: Backend development (`server/`)
- `feature/ai-service`: AI & document processing (`ai-service/`)

## Documentation

- [Architecture](docs/architecture.md)
- [API Contract](docs/api-contract.md)
- [Database Design](docs/database-design.md)
- [Testing Plan](docs/testing-plan.md)
