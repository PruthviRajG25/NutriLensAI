# NutriLens AI – API Contract

All public endpoints are served by `server/` under `/api`. Protected endpoints require `Authorization: Bearer <jwt>` and enforce per-user ownership on the server.

## 1. Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": []
  }
}
```

## 2. Frontend <-> Backend (`server/`) Endpoints

### Authentication
- `POST /api/auth/register` — Public. Body: `{ name, email, password }`. Returns `{ token, user: { id, name, email } }`.
- `POST /api/auth/login` — Public. Body: `{ email, password }`. Returns `{ token, user: { id, name, email } }`.

### Health Profile & BMI
- `GET /api/profile` — Auth required. Returns the logged-in user's `HealthProfile`.
- `PUT /api/profile` — Auth required. Body: `{ age, heightCm, weightKg, activityLevel, dietaryPreferences[], allergies[], healthGoals[] }`. Updates profile and returns saved record.
- `POST /api/health/bmi` — Auth required. Body: `{ heightCm, weightKg }`. Returns `{ bmi, category, disclaimer, recordedAt }` and appends a `TrackingEntry`.

### NutriScan AI (Food-Label Scanning & Comparison)
- `POST /api/nutriscan/scans` — Auth required (`multipart/form-data`, field `image`). Validates image, calls `ai-service` `/extract/food-label`, stores draft `LabelScan`, returns `{ scan }`.
- `GET /api/nutriscan/scans/:id` — Auth required (owner only). Returns `{ scan }`.
- `POST /api/nutriscan/scans/:id/confirm` — Auth required (owner only). Body: `{ productName, servingSize, nutritionFields }` (user-verified values; missing fields remain `null`). Computes deterministic nutrition score and saves confirmed scan.
- `POST /api/nutriscan/compare` — Auth required (owner only). Body: `{ scanIds: string[] }` (2–4 scans). Returns side-by-side comparison and deterministic ranking.

### Food Recommendations
- `POST /api/recommendations/generate` — Auth required. Filters foods deterministically by user allergies and dietary preferences, scores suitability, saves `Recommendation` record, and optionally enriches explanations via `ai-service`.

### Laboratory Report Analyzer
- `POST /api/reports` — Auth required (`multipart/form-data`, field `file` PDF/image). Validates upload, calls `ai-service` `/extract/lab-report`, saves draft `LabReport` + `LabMarker` items.
- `GET /api/reports/:id` — Auth required (owner only). Returns `{ report, markers }`.

### AI Nutrition Chatbot
- `POST /api/chat` — Auth required. Body: `{ sessionId?, message }`. Server scopes user context, calls `ai-service` `/chat`, stores turn in `ChatSession`, returns `{ sessionId, reply, sources[] }`.

### Tracking & Trends
- `GET /api/tracking/trends` — Auth required. Query: `?range=30d|90d|all`. Returns `{ bmiHistory, weightHistory, recentScans, recentReports }`.

---

## 3. Backend <-> AI Service (`ai-service/`) Internal Endpoints

Internal only (never exposed directly to the browser):

- `GET /health` — Service health & Tesseract availability status.
- `POST /extract/food-label` — Accepts image file; returns `{ productName, servingSize, calories, protein, carbohydrates, totalFat, saturatedFat, transFat, totalSugar, addedSugar, sodium, ingredients, allergens, confidence, warnings }`. Unavailable numeric values are `null`, never `0`.
- `POST /extract/lab-report` — Accepts PDF/image file; returns `{ reportDate, extractionMethod, markers: [{ name, value, unit, referenceRange, uncertain }], warnings }`.
- `POST /explain/nutrition` — Accepts structured nutrition/recommendation/marker context; returns `{ summary, keyPoints[], disclaimer }`.
- `POST /chat` — Accepts `{ message, userContext, history[] }`; returns `{ answer, sources: [{ title, organization, snippet }], disclaimer }`.
