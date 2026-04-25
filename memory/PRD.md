# DermaSight — Product Requirements (PRD)

## Original Problem Statement
> "https://github.com/ChetanGautam090/project_one/blob/main/skin (1).ipynb connect this repo file code too my this frontend application"

The user wanted to connect a HAM10000 skin-lesion classification notebook (CNN, 7-class taxonomy) to a frontend web app.

## Approach
The repo contains a TF/Keras CNN trained on HAM10000 but **does not ship trained weights**. Training in this environment is infeasible (≈3 GB dataset). After clarifying with the user, we preserved the **exact 7-class taxonomy** from the notebook (`akiec, bcc, bkl, df, mel, nv, vasc`) and replaced the inference engine with **Gemini 3 Flash** (`gemini-3-flash-preview`) via the Emergent LLM key, returning the same kind of structured output the CNN would have produced.

## Tech Stack
- Backend: FastAPI (Python), `emergentintegrations` for Gemini, MongoDB (motor)
- Frontend: React 19, Tailwind, framer-motion, lucide-react, axios
- Design: Organic & Earthy theme (`/app/design_guidelines.json`)

## User Personas
1. **Curious patient** — uploads a personal lesion photo to learn what category it might fall under (educational only).
2. **Medical / dermatology student** — explores HAM10000 classes interactively.
3. **Notebook author** — wants their CNN architecture/labels reflected in a real product.

## Core Requirements (static)
- 7-class taxonomy from HAM10000 (exactly mirrors the notebook)
- Image input as base64 (JPEG / PNG / WEBP)
- Predicted class + confidence + per-class probabilities (sum ≈ 1)
- Risk level (low / medium / high), description, recommendations
- Persisted history of predictions

## Implemented (Jan 2026)
- ✅ FastAPI backend with `/api/`, `/api/classes`, `/api/predict`, `/api/history`, `/api/predictions/{id}`
- ✅ Gemini 3 Flash multimodal call with structured-JSON system prompt
- ✅ Probability normalization + argmax fallback
- ✅ MongoDB persistence with `_id` excluded, ISO timestamps
- ✅ Drag-and-drop upload, image preview, validation (mime + size)
- ✅ Result panel: confidence ring, predicted class, risk badge, animated probability bars, visual observations, recommendations
- ✅ History list with thumbnails
- ✅ Disclaimer (educational tool only) prominently displayed
- ✅ Footer "Reference" section listing all 7 classes
- ✅ data-testid coverage on every interactive element
- ✅ Backend + frontend tests at 100% (iteration_1.json)

## Backlog / Future
- **P1**: Optional upload of a user-trained `.h5`/`.keras` model file → swap inference engine to TF for users who do have weights.
- **P1**: Smaller pre-resized thumbnail stored in DB (avoid full-image base64 bloat).
- **P2**: Compare-mode (side-by-side two scans of the same lesion over time).
- **P2**: PDF report export of a single prediction.
- **P2**: User auth so each person has private history.
- **P2**: Localization (Hindi + Spanish for global health-tech reach).

## Endpoints
| Method | Path | Purpose |
| ------ | ---- | ------- |
| GET    | /api/                | API metadata + class list |
| GET    | /api/classes         | All 7 classes with description / risk |
| POST   | /api/predict         | Classify a base64 image |
| GET    | /api/history?limit=N | Recent predictions |
| GET    | /api/predictions/{id} | Single prediction by id |

## Key Files
- `/app/backend/server.py` — all routes + Gemini integration
- `/app/frontend/src/pages/HomePage.jsx` — main flow
- `/app/frontend/src/components/{Header,Hero,UploadZone,ResultPanel,HistoryList,Disclaimer,Footer}.jsx`
- `/app/design_guidelines.json` — design tokens
- `/app/backend/tests/test_dermasight.py` — backend regression tests
