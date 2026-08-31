"""
Crop Recommendation — ML-based (Random Forest Classifier).

Replaces the previous rule-based scoring with a pre-trained Random Forest
that returns ranked top-3 recommendations via `predict_proba()`.

Model: PAIshanMadusha Crop Recommendation (22 crop classes, 7 features).
"""

import os
import logging
from pathlib import Path
from typing import Optional

import warnings

import joblib
import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, field_validator

router = APIRouter()
logger = logging.getLogger(__name__)

# Suppress sklearn warnings about inconsistent versions if they occur
warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")

# ---------------------------------------------------------------------------
# Model loading — once at import / startup
# ---------------------------------------------------------------------------

MODEL_PATH = Path(__file__).resolve().parent.parent.parent / "models" / "crop_model_complete.pkl"

_model = None


def _load_model():
    global _model
    if _model is not None:
        return _model
    if not MODEL_PATH.exists():
        raise RuntimeError(
            f"Crop recommendation model not found at {MODEL_PATH}. "
            "Place crop_model_complete.pkl in backend/models/."
        )
    try:
        loaded_dict = joblib.load(MODEL_PATH)
        _model = loaded_dict
        logger.info(
            "Crop recommendation model loaded: %s, num_crops=%s",
            loaded_dict.get("model_name", "RandomForest"),
            loaded_dict.get("num_crops", "Unknown"),
        )
    except Exception as exc:
        # Fallback to pickle if joblib fails
        import pickle
        with open(MODEL_PATH, "rb") as f:
            _model = pickle.load(f)
        logger.info("Crop model loaded via pickle fallback. Error with joblib: %s", exc)
    return _model


# Attempt eager load
try:
    _load_model()
except Exception as exc:
    logger.warning("Crop model could not be loaded at startup: %s", exc)


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

# Model-domain validation ranges (approximate training data bounds)
VALIDATION_RANGES = {
    "nitrogen": (0, 140),
    "phosphorus": (5, 145),
    "potassium": (5, 205),
    "temperature": (8, 44),   # °C after conversion
    "humidity": (14, 100),
    "ph": (3.5, 10),
    "rainfall": (20, 300),    # mm after conversion
}


class CropRecommendationRequest(BaseModel):
    nitrogen: float
    phosphorus: float
    potassium: float
    ph: float
    temperature: float
    humidity: float
    rainfall: float

    # Unit fields — optional, default to model-native units
    temperature_unit: Optional[str] = "C"   # "C" or "F"
    rainfall_unit: Optional[str] = "mm"     # "mm", "cm", or "inches"

    @field_validator("temperature_unit")
    @classmethod
    def validate_temp_unit(cls, v):
        if v is None:
            return "C"
        v = v.strip().upper()
        if v not in ("C", "F"):
            raise ValueError("temperature_unit must be 'C' or 'F'")
        return v

    @field_validator("rainfall_unit")
    @classmethod
    def validate_rain_unit(cls, v):
        if v is None:
            return "mm"
        v = v.strip().lower()
        if v not in ("mm", "cm", "inches"):
            raise ValueError("rainfall_unit must be 'mm', 'cm', or 'inches'")
        return v


class CropRecommendation(BaseModel):
    crop: str
    confidence: float


class CropRecommendationResponse(BaseModel):
    recommendations: list[CropRecommendation]


# ---------------------------------------------------------------------------
# Unit conversion helpers
# ---------------------------------------------------------------------------

def _convert_temperature(value: float, unit: str) -> float:
    """Convert to Celsius if needed."""
    if unit == "F":
        return (value - 32) * 5 / 9
    return value


def _convert_rainfall(value: float, unit: str) -> float:
    """Convert to mm if needed."""
    if unit == "cm":
        return value * 10
    elif unit == "inches":
        return value * 25.4
    return value


def _validate_range(name: str, value: float) -> None:
    """Validate that a value falls within the model's training domain."""
    lo, hi = VALIDATION_RANGES[name]
    if value < lo or value > hi:
        raise HTTPException(
            status_code=422,
            detail=f"{name} value {value:.2f} is outside the supported range "
                   f"[{lo}, {hi}]. Please enter a value within this range.",
        )


# ---------------------------------------------------------------------------
# Prediction endpoint
# ---------------------------------------------------------------------------

@router.post("/predict", response_model=CropRecommendationResponse)
def predict_crop(data: CropRecommendationRequest):
    """
    Predict the top-3 most suitable crops for the given soil & climate inputs.

    Feature vector order (critical — must match training):
    [N, P, K, temperature, humidity, ph, rainfall]
    """
    model = _load_model()

    # 1. Convert units to model-native representation
    temperature_c = _convert_temperature(data.temperature, data.temperature_unit)
    rainfall_mm = _convert_rainfall(data.rainfall, data.rainfall_unit)

    # 2. Validate all parameters against model-domain ranges
    _validate_range("nitrogen", data.nitrogen)
    _validate_range("phosphorus", data.phosphorus)
    _validate_range("potassium", data.potassium)
    _validate_range("ph", data.ph)
    _validate_range("temperature", temperature_c)
    _validate_range("humidity", data.humidity)
    _validate_range("rainfall", rainfall_mm)

    # 3. Construct feature vector (EXACT order matters)
    features = np.array([[
        data.nitrogen,
        data.phosphorus,
        data.potassium,
        temperature_c,
        data.humidity,
        data.ph,
        rainfall_mm,
    ]])

    # 4. Scale features and predict probabilities
    try:
        classifier = model["model"]
        scaler = model["scaler"]
        crop_dict = model["crop_dict_reverse"]

        scaled_features = scaler.transform(features)
        probabilities = classifier.predict_proba(scaled_features)[0]
    except Exception as exc:
        logger.error("Model prediction failed: %s", exc)
        raise HTTPException(
            status_code=500,
            detail="Crop recommendation is temporarily unavailable. Please try again.",
        )

    # 5. Pair with class labels, map to crop names, sort descending, take top 3
    class_labels = classifier.classes_
    ranked = sorted(
        zip(class_labels, probabilities),
        key=lambda x: x[1],
        reverse=True,
    )

    top_3 = []
    for label, prob in ranked[:3]:
        crop_name = crop_dict.get(label, str(label)).capitalize()
        top_3.append(
            CropRecommendation(
                crop=crop_name,
                confidence=round(float(prob) * 100, 2),
            )
        )

    return CropRecommendationResponse(recommendations=top_3)
