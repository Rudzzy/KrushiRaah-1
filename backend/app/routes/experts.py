"""Expert management routes (CRUD)."""

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Expert

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------
class ExpertCreate(BaseModel):
    name: str
    phone: str
    languages: list[str] = []
    specialization: list[str] = []
    rating: float = 0.0


class ExpertUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    languages: Optional[list[str]] = None
    specialization: Optional[list[str]] = None
    rating: Optional[float] = None
    is_active: Optional[bool] = None


class ExpertResponse(BaseModel):
    id: int
    name: str
    phone: str
    languages: list[str]
    specialization: list[str]
    rating: float
    is_active: bool
    created_at: str

    class Config:
        from_attributes = True


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _expert_to_response(expert: Expert) -> ExpertResponse:
    return ExpertResponse(
        id=expert.id,
        name=expert.name,
        phone=expert.phone,
        languages=expert.get_languages(),
        specialization=expert.get_specialization(),
        rating=expert.rating or 0.0,
        is_active=expert.is_active,
        created_at=expert.created_at.isoformat() if expert.created_at else "",
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@router.post("/", response_model=ExpertResponse, status_code=status.HTTP_201_CREATED)
def create_expert(data: ExpertCreate, db: Session = Depends(get_db)):
    expert = Expert(
        name=data.name.strip(),
        phone=data.phone.strip(),
        languages=json.dumps(data.languages),
        specialization=json.dumps(data.specialization),
        rating=data.rating,
    )
    db.add(expert)
    db.commit()
    db.refresh(expert)
    return _expert_to_response(expert)


@router.get("/", response_model=list[ExpertResponse])
def list_experts(
    problem_type: Optional[str] = Query(None),
    language: Optional[str] = Query(None),
    active_only: bool = Query(True),
    db: Session = Depends(get_db),
):
    query = db.query(Expert)

    if active_only:
        query = query.filter(Expert.is_active == True)  # noqa: E712

    experts = query.all()
    results = []

    for expert in experts:
        # Filter by specialization if requested
        if problem_type:
            specs = expert.get_specialization()
            # Case-insensitive match
            if not any(s.lower() == problem_type.lower() for s in specs):
                continue

        # Filter by language if requested
        if language:
            langs = expert.get_languages()
            if not any(l.lower() == language.lower() for l in langs):
                continue

        results.append(_expert_to_response(expert))

    return results


@router.get("/{expert_id}", response_model=ExpertResponse)
def get_expert(expert_id: int, db: Session = Depends(get_db)):
    expert = db.query(Expert).filter(Expert.id == expert_id).first()
    if not expert:
        raise HTTPException(status_code=404, detail="Expert not found")
    return _expert_to_response(expert)


@router.put("/{expert_id}", response_model=ExpertResponse)
def update_expert(expert_id: int, data: ExpertUpdate, db: Session = Depends(get_db)):
    expert = db.query(Expert).filter(Expert.id == expert_id).first()
    if not expert:
        raise HTTPException(status_code=404, detail="Expert not found")

    if data.name is not None:
        expert.name = data.name.strip()
    if data.phone is not None:
        expert.phone = data.phone.strip()
    if data.languages is not None:
        expert.languages = json.dumps(data.languages)
    if data.specialization is not None:
        expert.specialization = json.dumps(data.specialization)
    if data.rating is not None:
        expert.rating = data.rating
    if data.is_active is not None:
        expert.is_active = data.is_active

    db.commit()
    db.refresh(expert)
    return _expert_to_response(expert)


@router.delete("/{expert_id}", status_code=status.HTTP_200_OK)
def delete_expert(expert_id: int, db: Session = Depends(get_db)):
    """Soft-delete: sets is_active = False."""
    expert = db.query(Expert).filter(Expert.id == expert_id).first()
    if not expert:
        raise HTTPException(status_code=404, detail="Expert not found")

    expert.is_active = False
    db.commit()
    return {"message": "Expert deactivated", "id": expert_id}
