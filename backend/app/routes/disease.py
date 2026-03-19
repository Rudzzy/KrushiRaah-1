import random
from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel

router = APIRouter()

DISEASES = [
    {"disease": "Leaf Blight", "treatment": "Apply copper-based fungicide and remove infected leaves."},
    {"disease": "Powdery Mildew", "treatment": "Use sulfur-based spray. Ensure proper air circulation."},
    {"disease": "Bacterial Spot", "treatment": "Apply copper hydroxide. Avoid overhead irrigation."},
    {"disease": "Healthy", "treatment": "No treatment needed. Plant is healthy."},
    {"disease": "Rust", "treatment": "Apply fungicide containing mancozeb. Remove infected parts."},
]


class DiseaseResponse(BaseModel):
    disease: str
    confidence: float
    treatment: str


@router.post("/predict", response_model=DiseaseResponse)
async def predict_disease(file: UploadFile = File(...)):
    # Read file to validate it's a real upload
    await file.read()

    # Dummy prediction — replace with ML model later
    pick = random.choice(DISEASES)
    confidence = round(random.uniform(0.70, 0.99), 2)

    return DiseaseResponse(
        disease=pick["disease"],
        confidence=confidence,
        treatment=pick["treatment"],
    )
