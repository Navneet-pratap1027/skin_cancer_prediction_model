"""DermaSight backend API tests - HAM10000 7-class classification via Gemini 3 Flash.
Iteration 2: adds quality-gate, ABCDE checklist, and 7-point checklist verification.
"""
import base64
import io
import os
import time
import pytest
import requests
from PIL import Image, ImageDraw, ImageFilter
import random
import math

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://complexion-ai-8.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
CLASS_KEYS = {"akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"}


def _load_test_image_b64() -> str:
    """Prefer /tmp/real_lesion.jpg (real photo), else /tmp/test_lesion.jpg, else synthetic."""
    for path in ("/tmp/real_lesion.jpg", "/tmp/test_lesion.jpg"):
        if os.path.exists(path):
            with open(path, "rb") as f:
                return base64.b64encode(f.read()).decode()
    random.seed(42)
    img = Image.new("RGB", (512, 512), (228, 195, 168))
    draw = ImageDraw.Draw(img)
    for _ in range(8000):
        x, y = random.randint(0, 511), random.randint(0, 511)
        c = random.randint(-15, 15)
        px = img.getpixel((x, y))
        draw.point((x, y), tuple(max(0, min(255, p + c)) for p in px))
    cx, cy = 256, 256
    for r in range(120, 0, -1):
        shade = max(40, 90 - (120 - r))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(shade, shade - 20, shade - 30))
    for ang in range(0, 360, 12):
        rr = 110 + random.randint(-15, 15)
        x = cx + int(rr * math.cos(math.radians(ang)))
        y = cy + int(rr * math.sin(math.radians(ang)))
        draw.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(50, 30, 25))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


def _solid_gray_image_b64() -> str:
    """Plain gray 200x200 jpeg — should fail quality gate."""
    img = Image.new("RGB", (200, 200), (180, 180, 180))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


@pytest.fixture(scope="module")
def image_b64():
    return _load_test_image_b64()


@pytest.fixture(scope="module")
def gray_b64():
    return _solid_gray_image_b64()


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Metadata ----------
class TestMetadata:
    def test_root(self, client):
        r = client.get(f"{API}/")
        assert r.status_code == 200
        d = r.json()
        assert d.get("model") == "gemini-3-flash-preview"
        assert set(d.get("classes", [])) == CLASS_KEYS

    def test_classes(self, client):
        r = client.get(f"{API}/classes")
        assert r.status_code == 200
        d = r.json()
        keys = {c["key"] for c in d["classes"]}
        assert keys == CLASS_KEYS


# ---------- Predict success path with new clinical fields ----------
class TestPredictSuccess:
    def test_predict_real_image_includes_clinical_fields(self, client, image_b64, request):
        payload = {"image_base64": image_b64, "mime_type": "image/jpeg"}
        r = client.post(f"{API}/predict", json=payload, timeout=120)
        assert r.status_code == 200, f"Predict failed: {r.status_code} - {r.text[:400]}"
        d = r.json()

        # Core fields
        assert d["predicted_key"] in CLASS_KEYS
        assert 0.0 <= d["confidence"] <= 1.0
        assert d["risk_level"] in {"low", "medium", "high"}
        assert len(d["probabilities"]) == 7
        total = sum(p["probability"] for p in d["probabilities"])
        assert abs(total - 1.0) < 1e-3

        # Quality block
        q = d.get("quality")
        assert q is not None, "quality block missing"
        assert isinstance(q["is_skin_lesion"], bool)
        for k in ("sharpness", "lighting", "framing"):
            assert 0.0 <= q[k] <= 1.0
        assert q["passed"] is True
        assert isinstance(q["issues"], list)

        # ABCDE
        abcde = d.get("abcde")
        assert abcde is not None, "abcde block missing"
        sub = ["asymmetry", "border", "color", "diameter", "evolution"]
        for k in sub:
            assert k in abcde
            assert 0.0 <= abcde[k]["score"] <= 1.0
            assert isinstance(abcde[k]["note"], str)
        # total_score = mean of five sub-scores
        mean = sum(abcde[k]["score"] for k in sub) / 5.0
        assert abs(abcde["total_score"] - mean) < 1e-3, (
            f"abcde total_score {abcde['total_score']} != mean {mean}"
        )
        assert 0.0 <= abcde["total_score"] <= 1.0

        # Seven-point
        sp = d.get("seven_point")
        assert sp is not None, "seven_point block missing"
        sp_keys = [
            "atypical_pigment_network", "blue_white_veil", "atypical_vascular_pattern",
            "irregular_streaks", "irregular_pigmentation", "irregular_dots_globules",
            "regression_structures",
        ]
        for k in sp_keys:
            assert k in sp
            assert 0 <= sp[k] <= 2, f"{k}={sp[k]} out of [0,2]"
        assert 0 <= sp["total"] <= 14
        assert sp["total"] == sum(sp[k] for k in sp_keys)

        request.config.cache.set("pred_id", d["id"])


# ---------- Quality gate failure path ----------
class TestQualityGate:
    def test_gray_image_returns_422(self, client, gray_b64):
        r = client.post(
            f"{API}/predict",
            json={"image_base64": gray_b64, "mime_type": "image/jpeg"},
            timeout=120,
        )
        assert r.status_code == 422, f"Expected 422 for gray image, got {r.status_code}: {r.text[:300]}"
        body = r.json()
        # FastAPI wraps HTTPException(detail=dict) as {"detail": {...}}
        detail = body.get("detail")
        assert isinstance(detail, dict), f"detail should be dict, got: {detail}"
        assert detail.get("code") == "image_quality_insufficient"
        q = detail.get("quality")
        assert q is not None
        assert q["passed"] is False
        assert isinstance(q["issues"], list) and len(q["issues"]) >= 1


# ---------- Validation regressions ----------
class TestValidation:
    def test_unsupported_mime(self, client, image_b64):
        r = client.post(f"{API}/predict", json={"image_base64": image_b64, "mime_type": "image/svg+xml"})
        assert r.status_code == 400

    def test_invalid_base64(self, client):
        r = client.post(f"{API}/predict", json={"image_base64": "###not-base64###", "mime_type": "image/jpeg"})
        assert r.status_code == 400

    def test_empty_image(self, client):
        r = client.post(f"{API}/predict", json={"image_base64": "", "mime_type": "image/jpeg"})
        assert r.status_code in (400, 422)


# ---------- History & lookup with new fields ----------
class TestHistory:
    def test_history_contains_clinical_fields(self, client, request):
        time.sleep(1)
        r = client.get(f"{API}/history?limit=20")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1
        pred_id = request.config.cache.get("pred_id", None)
        target = None
        if pred_id:
            target = next((i for i in items if i["id"] == pred_id), None)
        if target is None:
            target = items[0]
        assert target.get("quality") is not None
        assert target.get("abcde") is not None
        assert target.get("seven_point") is not None

    def test_get_prediction_by_id(self, client, request):
        pred_id = request.config.cache.get("pred_id", None)
        if not pred_id:
            pytest.skip("no prediction id")
        r = client.get(f"{API}/predictions/{pred_id}")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == pred_id
        assert d.get("abcde") is not None
        assert d.get("seven_point") is not None
        assert d.get("quality") is not None

    def test_get_prediction_404(self, client):
        r = client.get(f"{API}/predictions/does-not-exist-xyz")
        assert r.status_code == 404
