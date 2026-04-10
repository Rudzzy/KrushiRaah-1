"""Consultation query management routes."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ConsultationQuery, Expert, User

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------
class QueryCreate(BaseModel):
    farmer_id: int
    expert_id: int
    problem_type: str = "General"
    description: str = ""
    image_url: str = ""


class QueryStatusUpdate(BaseModel):
    status: str  # "pending" or "resolved"


class QueryExpertInfo(BaseModel):
    id: int
    name: str
    phone: str

    class Config:
        from_attributes = True


class QueryFarmerInfo(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True


class QueryResponse(BaseModel):
    id: int
    farmer_id: int
    expert_id: int
    problem_type: str
    description: str
    image_url: str
    status: str
    created_at: str
    resolved_at: Optional[str] = None
    expert: Optional[QueryExpertInfo] = None
    farmer: Optional[QueryFarmerInfo] = None

    class Config:
        from_attributes = True


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _query_to_response(q: ConsultationQuery) -> QueryResponse:
    expert_info = None
    if q.expert:
        expert_info = QueryExpertInfo(id=q.expert.id, name=q.expert.name, phone=q.expert.phone)

    farmer_info = None
    if q.farmer:
        farmer_info = QueryFarmerInfo(id=q.farmer.id, email=q.farmer.email)

    return QueryResponse(
        id=q.id,
        farmer_id=q.farmer_id,
        expert_id=q.expert_id,
        problem_type=q.problem_type,
        description=q.description or "",
        image_url=q.image_url or "",
        status=q.status,
        created_at=q.created_at.isoformat() if q.created_at else "",
        resolved_at=q.resolved_at.isoformat() if q.resolved_at else None,
        expert=expert_info,
        farmer=farmer_info,
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@router.post("/", response_model=QueryResponse, status_code=status.HTTP_201_CREATED)
def create_query(data: QueryCreate, db: Session = Depends(get_db)):
    # Validate farmer exists
    farmer = db.query(User).filter(User.id == data.farmer_id).first()
    if not farmer:
        raise HTTPException(status_code=404, detail="Farmer not found")

    # Validate expert exists
    expert = db.query(Expert).filter(Expert.id == data.expert_id).first()
    if not expert:
        raise HTTPException(status_code=404, detail="Expert not found")

    query_obj = ConsultationQuery(
        farmer_id=data.farmer_id,
        expert_id=data.expert_id,
        problem_type=data.problem_type,
        description=data.description,
        image_url=data.image_url,
        status="pending",
    )
    db.add(query_obj)
    db.commit()
    db.refresh(query_obj)
    return _query_to_response(query_obj)


@router.get("/", response_model=list[QueryResponse])
def list_queries(
    query_status: Optional[str] = Query(None, alias="status"),
    expert_id: Optional[int] = Query(None),
    problem_type: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(ConsultationQuery)

    if query_status:
        q = q.filter(ConsultationQuery.status == query_status)
    if expert_id:
        q = q.filter(ConsultationQuery.expert_id == expert_id)
    if problem_type:
        q = q.filter(ConsultationQuery.problem_type == problem_type)

    # Most recent first
    q = q.order_by(ConsultationQuery.created_at.desc())
    results = q.all()
    return [_query_to_response(r) for r in results]


@router.get("/{query_id}", response_model=QueryResponse)
def get_query(query_id: int, db: Session = Depends(get_db)):
    q = db.query(ConsultationQuery).filter(ConsultationQuery.id == query_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Query not found")
    return _query_to_response(q)


@router.patch("/{query_id}/status", response_model=QueryResponse)
def update_query_status(query_id: int, data: QueryStatusUpdate, db: Session = Depends(get_db)):
    if data.status not in ("pending", "resolved"):
        raise HTTPException(status_code=400, detail="Status must be 'pending' or 'resolved'")

    q = db.query(ConsultationQuery).filter(ConsultationQuery.id == query_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Query not found")

    q.status = data.status
    if data.status == "resolved":
        q.resolved_at = datetime.now(timezone.utc)
    else:
        q.resolved_at = None

    db.commit()
    db.refresh(q)
    return _query_to_response(q)
