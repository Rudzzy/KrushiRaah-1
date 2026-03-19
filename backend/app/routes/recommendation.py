from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class CropInput(BaseModel):
    nitrogen: float
    phosphorus: float
    potassium: float
    ph: float
    temperature: float
    humidity: float
    rainfall: float


class CropResponse(BaseModel):
    recommended_crop: str
    score: float


# Simple rule-based recommendation
CROP_RULES = [
    {"name": "Rice", "n": (60, 120), "p": (30, 60), "k": (30, 60), "ph": (5.0, 7.0), "temp": (20, 35), "hum": (70, 100), "rain": (150, 300)},
    {"name": "Wheat", "n": (80, 140), "p": (40, 70), "k": (20, 50), "ph": (6.0, 7.5), "temp": (10, 25), "hum": (40, 70), "rain": (50, 120)},
    {"name": "Maize", "n": (60, 120), "p": (35, 65), "k": (25, 55), "ph": (5.5, 7.5), "temp": (18, 32), "hum": (50, 80), "rain": (60, 200)},
    {"name": "Cotton", "n": (80, 140), "p": (40, 80), "k": (15, 45), "ph": (6.0, 8.0), "temp": (22, 35), "hum": (40, 70), "rain": (50, 150)},
    {"name": "Sugarcane", "n": (70, 130), "p": (30, 60), "k": (30, 60), "ph": (5.0, 8.0), "temp": (25, 38), "hum": (60, 90), "rain": (100, 250)},
]


def in_range(val, rng):
    lo, hi = rng
    if lo <= val <= hi:
        return 1.0
    dist = min(abs(val - lo), abs(val - hi))
    span = hi - lo if hi - lo > 0 else 1
    return max(0, 1 - dist / span)


@router.post("/predict", response_model=CropResponse)
def predict_crop(data: CropInput):
    best_crop = "Rice"
    best_score = 0.0

    for rule in CROP_RULES:
        score = (
            in_range(data.nitrogen, rule["n"])
            + in_range(data.phosphorus, rule["p"])
            + in_range(data.potassium, rule["k"])
            + in_range(data.ph, rule["ph"])
            + in_range(data.temperature, rule["temp"])
            + in_range(data.humidity, rule["hum"])
            + in_range(data.rainfall, rule["rain"])
        ) / 7.0

        if score > best_score:
            best_score = score
            best_crop = rule["name"]

    return CropResponse(
        recommended_crop=best_crop,
        score=round(best_score, 2),
    )
