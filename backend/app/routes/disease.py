import random

from fastapi import APIRouter, Depends, Query, UploadFile, File
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session as DBSession

from app.database import get_db
from app.models import DiseaseLog
from app.models import Session as SessionModel, User

router = APIRouter()

_bearer = HTTPBearer(auto_error=False)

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


def _resolve_user(creds, db: DBSession):
    """Optionally resolve bearer token to User. Returns None if not authenticated."""
    if creds is None:
        return None
    sess = db.query(SessionModel).filter(SessionModel.token == creds.credentials).first()
    if sess is None:
        return None
    return db.query(User).filter(User.id == sess.user_id).first()


@router.post("/predict", response_model=DiseaseResponse)
async def predict_disease(
    file: UploadFile = File(...),
    crop_name: str = Query("", description="Optional crop name to tag this scan"),
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: DBSession = Depends(get_db),
):
    # Read file to validate it's a real upload
    await file.read()

    # Dummy prediction — replace with ML model later
    pick = random.choice(DISEASES)
    confidence = round(random.uniform(0.70, 0.99), 2)

    # Persist to DiseaseLog if the user is authenticated
    user = _resolve_user(creds, db)
    if user is not None:
        log = DiseaseLog(
            user_id=user.id,
            crop_name=crop_name.strip(),
            disease_name=pick["disease"],
            confidence=confidence,
            treatment=pick["treatment"],
        )
        db.add(log)
        db.commit()

    return DiseaseResponse(
        disease=pick["disease"],
        confidence=confidence,
        treatment=pick["treatment"],
    )
