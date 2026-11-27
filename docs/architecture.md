# NutriLens AI – System Architecture

## 1. High-Level Services

1. **Frontend (`client/`)**
   - Stack: React.js, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React.
   - Responsibilities: Responsive healthcare dashboard, auth screens, health profile & BMI view, NutriScan label upload/confirmation/comparison, lab report upload/marker confirmation, recommendations, AI chatbot UI, and tracking visualizations.
   - Security boundary: Stores no backend/AI secrets; communicates only with `server/` over `/api/*`.

2. **Main Backend (`server/`)**
   - Stack: Node.js, Express.js, TypeScript, MongoDB + Mongoose, JWT, bcrypt, Zod, Multer, Axios.
   - Responsibilities:
     - Authentication and user ownership enforcement.
     - Deterministic BMI calculation (`weight_kg / (height_m * height_m)`).
     - Deterministic nutrition scoring and allergy/dietary filtering.
     - Upload validation and private storage handling.
     - Internal HTTP integration with `ai-service/` (never exposed to browser).

3. **AI & Document Processing Service (`ai-service/`)**
   - Stack: Python 3, FastAPI, Tesseract OCR (`pytesseract`), PyMuPDF, Pillow/OpenCV, Pydantic, LLM API (structured outputs), simple RAG retrieval (WHO, USDA FoodData Central, FDA nutrition-label guidance).
   - Responsibilities:
     - Food-label OCR and structured field extraction (`null` for unavailable fields, never `0`).
     - Lab report extraction (PyMuPDF for selectable text PDFs, Tesseract for scanned PDFs/images).
     - Plain-language nutrition/marker explanations and RAG-grounded chatbot answers.
     - Guardrails: Never invents values, overrides allergy filters, diagnoses diseases, or prescribes treatment.

## 2. Example End-to-End Flow (NutriScan)

1. `client/` uploads a food-label image to `POST /api/nutriscan/scans`.
2. `server/` validates JWT, file type, and size, then forwards the image to `ai-service/` (`POST /extract/food-label`).
3. `ai-service/` preprocesses the image, runs Tesseract OCR, extracts structured fields (`null` when missing), and returns JSON with warnings/confidence.
4. `server/` validates and stores the draft `LabelScan` record and returns it to `client/`.
5. User reviews and confirms/corrects extracted fields in `client/` via `POST /api/nutriscan/scans/:id/confirm`.
6. `server/` calculates the deterministic nutrition score, saves the confirmed scan, and returns the final result.
