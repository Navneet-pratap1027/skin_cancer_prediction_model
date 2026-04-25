from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import re
import base64
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone

from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------- HAM10000 7-class metadata ----------
CLASS_INFO: Dict[str, Dict] = {
    "akiec": {
        "code": "AKIEC",
        "full_name": "Actinic Keratoses / Intraepithelial Carcinoma",
        "risk_level": "high",
        "description": "Actinic keratoses are precancerous rough, scaly patches on sun-exposed skin. Bowen's disease (intraepithelial carcinoma) is an early form of squamous cell carcinoma confined to the outermost skin layer.",
        "recommendations": [
            "Consult a dermatologist promptly for clinical evaluation.",
            "Strict sun protection (broad-spectrum SPF 50+, protective clothing).",
            "Treatment options may include cryotherapy, topical 5-FU/imiquimod, or photodynamic therapy.",
        ],
    },
    "bcc": {
        "code": "BCC",
        "full_name": "Basal Cell Carcinoma",
        "risk_level": "high",
        "description": "The most common form of skin cancer. Locally invasive but rarely metastasizes. Often presents as a pearly, translucent bump or non-healing sore.",
        "recommendations": [
            "Schedule a dermatology appointment for biopsy and treatment planning.",
            "Treatment is typically excision, Mohs surgery, or topical agents.",
            "Continue regular full-body skin checks; daily sun protection is essential.",
        ],
    },
    "bkl": {
        "code": "BKL",
        "full_name": "Benign Keratosis-like Lesion",
        "risk_level": "low",
        "description": "A benign group including seborrheic keratoses, solar lentigines, and lichen-planus-like keratoses. Generally harmless, often appears with age.",
        "recommendations": [
            "Usually no treatment required if asymptomatic.",
            "Monitor for any changes in size, color, or texture.",
            "Cosmetic removal (cryo, curettage, laser) is optional if desired.",
        ],
    },
    "df": {
        "code": "DF",
        "full_name": "Dermatofibroma",
        "risk_level": "low",
        "description": "A benign fibrous skin nodule, often on the legs. Typically firm, brownish, and dimples inward when pinched.",
        "recommendations": [
            "Generally no treatment needed; reassurance is sufficient.",
            "Excision only if symptomatic, irritated, or for cosmetic reasons.",
            "See a dermatologist if it changes appearance or grows rapidly.",
        ],
    },
    "mel": {
        "code": "MEL",
        "full_name": "Melanoma",
        "risk_level": "high",
        "description": "A serious form of skin cancer arising from melanocytes. Early detection dramatically improves prognosis. Watch for asymmetry, irregular borders, color variation, large diameter, and evolution.",
        "recommendations": [
            "Seek urgent dermatology evaluation — biopsy is required for diagnosis.",
            "Avoid further sun exposure to the area.",
            "Inform a clinician of any rapid change, bleeding, or itching.",
        ],
    },
    "nv": {
        "code": "NV",
        "full_name": "Melanocytic Nevus (Mole)",
        "risk_level": "low",
        "description": "A common benign mole formed by clusters of melanocytes. Most adults have several. Usually stable in shape and color.",
        "recommendations": [
            "Routine self-monitoring using the ABCDE rule.",
            "Annual skin check is recommended, especially for people with many moles.",
            "Consult a dermatologist if you notice any changes.",
        ],
    },
    "vasc": {
        "code": "VASC",
        "full_name": "Vascular Lesion",
        "risk_level": "low",
        "description": "Benign vascular skin lesions including cherry angiomas, hemangiomas, and pyogenic granulomas. Caused by abnormal blood vessel growth.",
        "recommendations": [
            "Generally benign and require no treatment.",
            "Laser or electrocautery is available for cosmetic removal.",
            "Seek care if a lesion bleeds repeatedly or grows quickly.",
        ],
    },
}

CLASS_KEYS = ["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"]

# ---------- Pydantic Models ----------
class PredictRequest(BaseModel):
    image_base64: str = Field(..., description="Base64-encoded image (data URL or raw)")
    mime_type: Optional[str] = Field(default="image/jpeg")

class ClassProbability(BaseModel):
    key: str
    code: str
    full_name: str
    probability: float

class Prediction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    predicted_key: str
    predicted_code: str
    predicted_full_name: str
    confidence: float
    risk_level: str
    description: str
    recommendations: List[str]
    visual_observations: str
    probabilities: List[ClassProbability]
    image_thumbnail: Optional[str] = None  # data URL of resized image
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ---------- Helpers ----------
def _strip_data_url(b64: str) -> (str, str):
    """Return (raw_base64, detected_mime)."""
    m = re.match(r"^data:([^;]+);base64,(.+)$", b64.strip(), re.DOTALL)
    if m:
        return m.group(2), m.group(1)
    return b64.strip(), "image/jpeg"

def _normalize_probabilities(raw: Dict[str, float]) -> Dict[str, float]:
    """Ensure all 7 classes present, non-negative, sum to 1."""
    cleaned = {k: max(0.0, float(raw.get(k, 0.0))) for k in CLASS_KEYS}
    total = sum(cleaned.values())
    if total <= 0:
        # fallback uniform
        return {k: 1.0 / len(CLASS_KEYS) for k in CLASS_KEYS}
    return {k: v / total for k, v in cleaned.items()}

def _extract_json(text: str) -> Optional[dict]:
    if not text:
        return None
    # try direct
    try:
        return json.loads(text)
    except Exception:
        pass
    # try fenced
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if m:
        try:
            return json.loads(m.group(1))
        except Exception:
            pass
    # try first {...}
    m = re.search(r"(\{.*\})", text, re.DOTALL)
    if m:
        try:
            return json.loads(m.group(1))
        except Exception:
            return None
    return None

SYSTEM_PROMPT = (
    "You are an AI dermatology assistant trained on the HAM10000 dataset taxonomy. "
    "You analyze dermoscopic / clinical images of skin lesions and classify them into "
    "exactly one of these 7 categories: "
    "akiec (Actinic Keratoses / Bowen's), bcc (Basal Cell Carcinoma), "
    "bkl (Benign Keratosis-like lesions), df (Dermatofibroma), "
    "mel (Melanoma), nv (Melanocytic Nevus), vasc (Vascular lesions). "
    "You ALWAYS respond with valid JSON only — no prose, no markdown fences. "
    "Schema: { \"predicted\": <one of the 7 keys>, "
    "\"probabilities\": { \"akiec\": float, \"bcc\": float, \"bkl\": float, "
    "\"df\": float, \"mel\": float, \"nv\": float, \"vasc\": float }, "
    "\"visual_observations\": <short paragraph describing color, border, asymmetry, texture, vascularity> }. "
    "Probabilities must sum to ~1.0. If the image is clearly NOT a skin lesion, still return the "
    "schema with very low confidence and note in visual_observations that the input is not a skin lesion."
)

USER_PROMPT = (
    "Analyze this skin lesion image. Apply the ABCDE rule (Asymmetry, Border, Color, Diameter, Evolution) "
    "and dermoscopic features (pigment network, dots/globules, streaks, vascular patterns). "
    "Return ONLY the JSON object as specified."
)

async def classify_with_gemini(image_b64: str, mime_type: str) -> dict:
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="EMERGENT_LLM_KEY not configured")

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"skin-{uuid.uuid4()}",
        system_message=SYSTEM_PROMPT,
    ).with_model("gemini", "gemini-3-flash-preview")

    image = ImageContent(image_base64=image_b64)
    msg = UserMessage(text=USER_PROMPT, file_contents=[image])

    response = await chat.send_message(msg)
    parsed = _extract_json(response if isinstance(response, str) else str(response))
    if not parsed:
        raise HTTPException(status_code=502, detail=f"Could not parse model response: {response[:200] if response else 'empty'}")

    # Normalize keys to lowercase
    if "probabilities" in parsed and isinstance(parsed["probabilities"], dict):
        parsed["probabilities"] = {k.lower(): v for k, v in parsed["probabilities"].items()}
    if "predicted" in parsed:
        parsed["predicted"] = str(parsed["predicted"]).lower().strip()

    return parsed

# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "DermaSight API", "model": "gemini-3-flash-preview", "classes": CLASS_KEYS}

@api_router.get("/classes")
async def get_classes():
    return {"classes": [{"key": k, **v} for k, v in CLASS_INFO.items()]}

@api_router.post("/predict", response_model=Prediction)
async def predict(req: PredictRequest):
    if not req.image_base64:
        raise HTTPException(status_code=400, detail="image_base64 is required")

    raw_b64, detected_mime = _strip_data_url(req.image_base64)
    mime = req.mime_type or detected_mime or "image/jpeg"

    # Validate mime
    if mime not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail=f"Unsupported mime type: {mime}. Use JPEG, PNG, or WEBP.")

    # Quick sanity check on base64
    try:
        decoded = base64.b64decode(raw_b64, validate=True)
        if len(decoded) < 100:
            raise HTTPException(status_code=400, detail="Image data appears empty or too small")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image: {e}")

    parsed = await classify_with_gemini(raw_b64, mime)

    probs_raw = parsed.get("probabilities", {}) or {}
    probs = _normalize_probabilities(probs_raw)

    predicted_key = parsed.get("predicted")
    if predicted_key not in CLASS_KEYS:
        # fallback to argmax
        predicted_key = max(probs, key=probs.get)

    info = CLASS_INFO[predicted_key]
    confidence = probs[predicted_key]

    probabilities_list = [
        ClassProbability(
            key=k,
            code=CLASS_INFO[k]["code"],
            full_name=CLASS_INFO[k]["full_name"],
            probability=probs[k],
        )
        for k in CLASS_KEYS
    ]

    # store thumbnail data URL (truncated raw image to keep db small)
    thumb = f"data:{mime};base64,{raw_b64}" if len(raw_b64) < 1_500_000 else None

    pred = Prediction(
        predicted_key=predicted_key,
        predicted_code=info["code"],
        predicted_full_name=info["full_name"],
        confidence=confidence,
        risk_level=info["risk_level"],
        description=info["description"],
        recommendations=info["recommendations"],
        visual_observations=str(parsed.get("visual_observations", "")).strip(),
        probabilities=probabilities_list,
        image_thumbnail=thumb,
    )

    # persist
    doc = pred.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.predictions.insert_one(doc)

    return pred

@api_router.get("/history", response_model=List[Prediction])
async def history(limit: int = 20):
    docs = await db.predictions.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return docs

@api_router.get("/predictions/{pred_id}", response_model=Prediction)
async def get_prediction(pred_id: str):
    doc = await db.predictions.find_one({"id": pred_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Prediction not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
