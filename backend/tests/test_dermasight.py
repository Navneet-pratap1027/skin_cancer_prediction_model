"""DermaSight backend API tests - HAM10000 7-class classification via Gemini 3 Flash."""
import base64
import io
import os
import time
import pytest
import requests
from PIL import Image, ImageDraw, ImageFilter
import random

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://complexion-ai-8.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
CLASS_KEYS = {"akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"}


def _load_test_image_b64() -> str:
    """Prefer /tmp/test_lesion.jpg, else generate a synthetic mole-like image with real features."""
    path = "/tmp/test_lesion.jpg"
    if os.path.exists(path):
        with open(path, "rb") as f:
            return base64.b64encode(f.read()).decode()
    # Synthetic skin with mole
    random.seed(42)
    img = Image.new("RGB", (512, 512), (228, 195, 168))
    draw = ImageDraw.Draw(img)
    # add skin texture noise
    for _ in range(8000):
        x, y = random.randint(0, 511), random.randint(0, 511)
        c = random.randint(-15, 15)
        px = img.getpixel((x, y))
        draw.point((x, y), tuple(max(0, min(255, p + c)) for p in px))
    # mole
    cx, cy = 256, 256
    for r in range(120, 0, -1):
        shade = max(40, 90 - (120 - r))
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(shade, shade - 20, shade - 30))
    # irregular border
    for ang in range(0, 360, 12):
        import math
        rr = 110 + random.randint(-15, 15)
        x = cx + int(rr * math.cos(math.radians(ang)))
        y = cy + int(rr * math.sin(math.radians(ang)))
        draw.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(50, 30, 25))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=88)
    return base64.b64encode(buf.getvalue()).decode()


@pytest.fixture(scope="module")
def image_b64():
    return _load_test_image_b64()


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Metadata endpoints ----------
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
        assert "classes" in d
        keys = {c["key"] for c in d["classes"]}
        assert keys == CLASS_KEYS
        for c in d["classes"]:
            assert all(k in c for k in ("key", "code", "full_name", "risk_level", "description", "recommendations"))
            assert isinstance(c["recommendations"], list) and len(c["recommendations"]) >= 1


# ---------- Predict ----------
class TestPredict:
    def test_predict_real_image(self, client, image_b64, request):
        payload = {"image_base64": image_b64, "mime_type": "image/jpeg"}
        r = client.post(f"{API}/predict", json=payload, timeout=90)
        assert r.status_code == 200, f"Predict failed: {r.status_code} - {r.text[:300]}"
        d = r.json()
        assert d["predicted_key"] in CLASS_KEYS
        assert 0.0 <= d["confidence"] <= 1.0
        assert d["risk_level"] in {"low", "medium", "high"}
        assert isinstance(d["recommendations"], list) and len(d["recommendations"]) >= 1
        assert isinstance(d["visual_observations"], str)
        # 7 probabilities summing to ~1
        assert len(d["probabilities"]) == 7
        keys = {p["key"] for p in d["probabilities"]}
        assert keys == CLASS_KEYS
        total = sum(p["probability"] for p in d["probabilities"])
        assert abs(total - 1.0) < 1e-3, f"Probabilities don't sum to 1: {total}"
        assert "id" in d
        request.config.cache.set("pred_id", d["id"])
        request.config.cache.set("pred_key", d["predicted_key"])

    def test_predict_rejects_unsupported_mime(self, client, image_b64):
        r = client.post(f"{API}/predict", json={"image_base64": image_b64, "mime_type": "image/svg+xml"})
        assert r.status_code == 400
        assert "mime" in r.text.lower() or "unsupported" in r.text.lower()

    def test_predict_rejects_invalid_base64(self, client):
        r = client.post(f"{API}/predict", json={"image_base64": "###not-base64###", "mime_type": "image/jpeg"})
        assert r.status_code == 400

    def test_predict_rejects_empty(self, client):
        r = client.post(f"{API}/predict", json={"image_base64": "", "mime_type": "image/jpeg"})
        assert r.status_code in (400, 422)


# ---------- History & lookup ----------
class TestHistory:
    def test_history_contains_recent(self, client, request):
        # ensure prediction propagated
        time.sleep(1)
        r = client.get(f"{API}/history?limit=20")
        assert r.status_code == 200
        items = r.json()
        assert isinstance(items, list) and len(items) >= 1
        pred_id = request.config.cache.get("pred_id", None)
        if pred_id:
            assert any(i["id"] == pred_id for i in items)
        # sorted desc by created_at
        if len(items) >= 2:
            assert items[0]["created_at"] >= items[1]["created_at"]

    def test_get_prediction_by_id(self, client, request):
        pred_id = request.config.cache.get("pred_id", None)
        if not pred_id:
            pytest.skip("no prediction id from previous test")
        r = client.get(f"{API}/predictions/{pred_id}")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == pred_id
        assert len(d["probabilities"]) == 7

    def test_get_prediction_404(self, client):
        r = client.get(f"{API}/predictions/does-not-exist-xyz")
        assert r.status_code == 404
