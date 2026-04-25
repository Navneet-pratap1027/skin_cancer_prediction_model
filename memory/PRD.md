# DermaSight — Product Requirements (PRD)

## Original Problem Statement
> "https://github.com/ChetanGautam090/project_one/blob/main/skin (1).ipynb connect this repo file code too my this frontend application"
> Then: "ok make it professional and accurate"
>   → User selected upgrades: (b) ABCDE checklist prompt, (d) image quality gate, (e) clinical-style ResultPanel, (i) camera capture, (h) Medical Limitations + HAM10000 citation. Keep Gemini 3 Flash.

## Approach
Repo notebook ships no trained weights. We preserve the **exact 7-class HAM10000 taxonomy** and use **Gemini 3 Flash** (`gemini-3-flash-preview`) via Emergent LLM key as the inference engine, wrapped in a 4-stage clinical pipeline.

### 4-Stage Pipeline
1. **Quality gate** — `is_skin_lesion`, `sharpness`, `lighting`, `framing` (each 0–1). Threshold 0.45. Failure → HTTP 422 with structured retake guidance.
2. **ABCDE checklist** — Asymmetry / Border / Color / Diameter / Evolution, each scored 0–1 with a one-line clinical note. Aggregate = mean.
3. **7-point dermoscopic checklist (Argenziano)** — 3 major × 2 + 4 minor × 1, total 0–14. ≥3 = melanoma suspicion.
4. **HAM10000 7-class probabilities** + argmax → final prediction.

## Tech Stack
- Backend: FastAPI · Python · `emergentintegrations` (Gemini) · MongoDB (motor)
- Frontend: React 19 · Tailwind · framer-motion · lucide-react · axios
- Design: Organic & Earthy theme (`/app/design_guidelines.json`)

## User Personas
1. **Curious patient** — quick screen of a lesion with strong "consult clinician" guidance.
2. **Medical / dermatology student** — interactive HAM10000 + ABCDE + 7-point training tool.
3. **Notebook author** — sees their CNN taxonomy reflected in a real product.

## Implemented (Jan 2026)
**Iteration 1 — MVP**
- Backend: `/api/`, `/api/classes`, `/api/predict`, `/api/history`, `/api/predictions/{id}`
- Gemini 3 Flash multimodal call with structured-JSON system prompt
- MongoDB persistence (no `_id`, ISO timestamps)
- Frontend: drag-and-drop upload, image preview, validation
- Result panel: confidence ring, predicted class, risk badge, animated probability bars, recommendations
- History list with thumbnails
- Educational disclaimer; classes reference footer
- 100% test pass (iteration_1.json)

**Iteration 2 — Clinical pipeline**
- ✅ ABCDE chain-of-thought prompt + per-criterion score & note
- ✅ 7-point dermoscopic checklist
- ✅ Server-side quality gate with 422 + structured retake reasons
- ✅ Camera capture modal (`getUserMedia`, front/back facing, center-crop guide, retake)
- ✅ Clinical Result UI: ABCDECard + SevenPointCard with animated severity bars
- ✅ QualityWarning component (sharpness/lighting/framing meters + tips + retry)
- ✅ MedicalLimitations section with HAM10000 citation (DOI 10.1038/sdata.2018.161) + ABCDE & 7-point references
- ✅ 100% test pass (iteration_2.json — 10/10 backend, all frontend)

## Endpoints
| Method | Path | Purpose |
| ------ | ---- | ------- |
| GET    | /api/                | API metadata + class list |
| GET    | /api/classes         | All 7 classes with description / risk |
| POST   | /api/predict         | Quality-gated 4-stage analysis. 200 → full report. 422 → quality issues. |
| GET    | /api/history?limit=N | Recent predictions (now includes abcde/seven_point/quality) |
| GET    | /api/predictions/{id} | Single prediction by id |

## Backlog
- **P1**: Server-side image downscale before storing thumbnail (avoid MongoDB bloat).
- **P1**: Optional `.h5`/`.keras` weights upload → swap to TF inference for users with trained models.
- **P2**: Shared quality-threshold constant (currently duplicated server + UI).
- **P2**: PDF / printable report export.
- **P2**: User auth + private history; multi-language (Hindi, Spanish).
- **P3**: Side-by-side compare-mode for evolution tracking (would unlock the E in ABCDE).

## Key Files
- `/app/backend/server.py` — all routes + 4-stage Gemini pipeline + helper builders
- `/app/frontend/src/pages/HomePage.jsx` — main flow + camera/quality state
- `/app/frontend/src/components/{Header,Hero,UploadZone,CameraCapture,ResultPanel,ABCDECard,SevenPointCard,HistoryList,QualityWarning,Disclaimer,MedicalLimitations,Footer}.jsx`
- `/app/design_guidelines.json` — design tokens (Organic & Earthy)
- `/app/backend/tests/test_dermasight.py` — backend regression tests (10/10 passing)

## Citations
- Tschandl P., Rosendahl C., Kittler H. *The HAM10000 dataset…* Sci. Data 5, 180161 (2018). DOI: 10.1038/sdata.2018.161
- Friedman R.J. *et al.* (1985) — ABCDE rule.
- Argenziano G. *et al.* (1998) — 7-point dermoscopic checklist.
