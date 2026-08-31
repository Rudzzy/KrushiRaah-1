"""Farm routes — CRUD for crop cycles and harvest logs."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import get_current_user
from app.models import CropCycle, HarvestLog, User

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class CropCycleCreate(BaseModel):
    crop_name: str = Field(..., min_length=1, max_length=100)
    field_area_acres: float = Field(0.0, ge=0)
    sowing_date: Optional[str] = None  # ISO date string
    expected_harvest_date: Optional[str] = None
    season: str = Field("Kharif")  # Kharif | Rabi | Zaid
    state: str = Field("")
    district: str = Field("")
    notes: str = Field("")


class CropCycleUpdate(BaseModel):
    crop_name: Optional[str] = None
    field_area_acres: Optional[float] = None
    sowing_date: Optional[str] = None
    expected_harvest_date: Optional[str] = None
    actual_harvest_date: Optional[str] = None
    season: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    status: Optional[str] = None  # active | harvested | failed
    notes: Optional[str] = None


class HarvestCreate(BaseModel):
    harvest_date: Optional[str] = None  # ISO date string
    quantity_kg: float = Field(..., ge=0)
    quality_grade: str = Field("B")  # A | B | C
    price_per_kg: float = Field(0.0, ge=0)
    buyer_name: str = Field("")
    notes: str = Field("")


class HarvestOut(BaseModel):
    id: int
    crop_cycle_id: int
    harvest_date: str
    quantity_kg: float
    quality_grade: str
    price_per_kg: float
    buyer_name: str
    notes: str
    created_at: str

    class Config:
        from_attributes = True


class CropCycleOut(BaseModel):
    id: int
    user_id: int
    crop_name: str
    field_area_acres: float
    sowing_date: Optional[str] = None
    expected_harvest_date: Optional[str] = None
    actual_harvest_date: Optional[str] = None
    season: str
    state: str
    district: str
    status: str
    notes: str
    created_at: str
    harvests: list[HarvestOut] = []
    total_yield_kg: float = 0.0
    total_revenue: float = 0.0

    class Config:
        from_attributes = True


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _parse_date(date_str: Optional[str]) -> Optional[datetime]:
    if not date_str:
        return None
    try:
        return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
    except ValueError:
        return None


def _dt_to_str(dt: Optional[datetime]) -> Optional[str]:
    return dt.isoformat() if dt else None


def _serialize_harvest(h: HarvestLog) -> dict:
    return {
        "id": h.id,
        "crop_cycle_id": h.crop_cycle_id,
        "harvest_date": _dt_to_str(h.harvest_date) or "",
        "quantity_kg": h.quantity_kg or 0.0,
        "quality_grade": h.quality_grade or "B",
        "price_per_kg": h.price_per_kg or 0.0,
        "buyer_name": h.buyer_name or "",
        "notes": h.notes or "",
        "created_at": _dt_to_str(h.created_at) or "",
    }


def _serialize_crop(c: CropCycle) -> dict:
    harvests = [_serialize_harvest(h) for h in c.harvests] if c.harvests else []
    return {
        "id": c.id,
        "user_id": c.user_id,
        "crop_name": c.crop_name,
        "field_area_acres": c.field_area_acres or 0.0,
        "sowing_date": _dt_to_str(c.sowing_date),
        "expected_harvest_date": _dt_to_str(c.expected_harvest_date),
        "actual_harvest_date": _dt_to_str(c.actual_harvest_date),
        "season": c.season,
        "state": c.state or "",
        "district": c.district or "",
        "status": c.status,
        "notes": c.notes or "",
        "created_at": _dt_to_str(c.created_at) or "",
        "harvests": harvests,
        "total_yield_kg": c.total_yield_kg(),
        "total_revenue": c.total_revenue(),
    }


# ---------------------------------------------------------------------------
# Crop Cycle CRUD
# ---------------------------------------------------------------------------

@router.post("/crops", response_model=CropCycleOut, status_code=status.HTTP_201_CREATED)
def create_crop(data: CropCycleCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.season not in ("Kharif", "Rabi", "Zaid"):
        raise HTTPException(status_code=400, detail="Season must be Kharif, Rabi, or Zaid.")

    crop = CropCycle(
        user_id=user.id,
        crop_name=data.crop_name.strip(),
        field_area_acres=data.field_area_acres,
        sowing_date=_parse_date(data.sowing_date),
        expected_harvest_date=_parse_date(data.expected_harvest_date),
        season=data.season,
        state=data.state.strip(),
        district=data.district.strip(),
        notes=data.notes.strip(),
    )
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return _serialize_crop(crop)


@router.get("/crops", response_model=list[CropCycleOut])
def list_crops(
    crop_status: Optional[str] = Query(None, alias="status"),
    season: Optional[str] = Query(None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = (
        db.query(CropCycle)
        .options(joinedload(CropCycle.harvests))
        .filter(CropCycle.user_id == user.id)
    )
    if crop_status:
        q = q.filter(CropCycle.status == crop_status)
    if season:
        q = q.filter(CropCycle.season == season)

    q = q.order_by(CropCycle.created_at.desc())
    crops = q.all()

    # De-dupe from joinedload
    seen: set[int] = set()
    unique = []
    for c in crops:
        if c.id not in seen:
            seen.add(c.id)
            unique.append(c)

    return [_serialize_crop(c) for c in unique]


@router.get("/crops/{crop_id}", response_model=CropCycleOut)
def get_crop(crop_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    crop = (
        db.query(CropCycle)
        .options(joinedload(CropCycle.harvests))
        .filter(CropCycle.id == crop_id, CropCycle.user_id == user.id)
        .first()
    )
    if not crop:
        raise HTTPException(status_code=404, detail="Crop cycle not found.")
    return _serialize_crop(crop)


@router.put("/crops/{crop_id}", response_model=CropCycleOut)
def update_crop(crop_id: int, data: CropCycleUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    crop = db.query(CropCycle).filter(CropCycle.id == crop_id, CropCycle.user_id == user.id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop cycle not found.")

    if data.crop_name is not None:
        crop.crop_name = data.crop_name.strip()
    if data.field_area_acres is not None:
        crop.field_area_acres = data.field_area_acres
    if data.sowing_date is not None:
        crop.sowing_date = _parse_date(data.sowing_date)
    if data.expected_harvest_date is not None:
        crop.expected_harvest_date = _parse_date(data.expected_harvest_date)
    if data.actual_harvest_date is not None:
        crop.actual_harvest_date = _parse_date(data.actual_harvest_date)
    if data.season is not None:
        if data.season not in ("Kharif", "Rabi", "Zaid"):
            raise HTTPException(status_code=400, detail="Season must be Kharif, Rabi, or Zaid.")
        crop.season = data.season
    if data.state is not None:
        crop.state = data.state.strip()
    if data.district is not None:
        crop.district = data.district.strip()
    if data.status is not None:
        if data.status not in ("active", "harvested", "failed"):
            raise HTTPException(status_code=400, detail="Status must be active, harvested, or failed.")
        crop.status = data.status
    if data.notes is not None:
        crop.notes = data.notes.strip()

    db.commit()
    db.refresh(crop)

    crop = (
        db.query(CropCycle)
        .options(joinedload(CropCycle.harvests))
        .filter(CropCycle.id == crop.id)
        .first()
    )
    return _serialize_crop(crop)


@router.delete("/crops/{crop_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_crop(crop_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    crop = db.query(CropCycle).filter(CropCycle.id == crop_id, CropCycle.user_id == user.id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop cycle not found.")
    db.delete(crop)
    db.commit()


# ---------------------------------------------------------------------------
# Harvest Log CRUD
# ---------------------------------------------------------------------------

@router.post("/crops/{crop_id}/harvests", response_model=HarvestOut, status_code=status.HTTP_201_CREATED)
def create_harvest(crop_id: int, data: HarvestCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    crop = db.query(CropCycle).filter(CropCycle.id == crop_id, CropCycle.user_id == user.id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop cycle not found.")

    if data.quality_grade not in ("A", "B", "C"):
        raise HTTPException(status_code=400, detail="Quality grade must be A, B, or C.")

    harvest = HarvestLog(
        crop_cycle_id=crop_id,
        harvest_date=_parse_date(data.harvest_date) or datetime.now(timezone.utc),
        quantity_kg=data.quantity_kg,
        quality_grade=data.quality_grade,
        price_per_kg=data.price_per_kg,
        buyer_name=data.buyer_name.strip(),
        notes=data.notes.strip(),
    )
    db.add(harvest)
    db.commit()
    db.refresh(harvest)
    return _serialize_harvest(harvest)


@router.get("/crops/{crop_id}/harvests", response_model=list[HarvestOut])
def list_harvests(crop_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    crop = db.query(CropCycle).filter(CropCycle.id == crop_id, CropCycle.user_id == user.id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop cycle not found.")

    harvests = (
        db.query(HarvestLog)
        .filter(HarvestLog.crop_cycle_id == crop_id)
        .order_by(HarvestLog.harvest_date.desc())
        .all()
    )
    return [_serialize_harvest(h) for h in harvests]


@router.delete("/harvests/{harvest_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_harvest(harvest_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    harvest = db.query(HarvestLog).filter(HarvestLog.id == harvest_id).first()
    if not harvest:
        raise HTTPException(status_code=404, detail="Harvest not found.")

    # Verify ownership via crop cycle
    crop = db.query(CropCycle).filter(CropCycle.id == harvest.crop_cycle_id, CropCycle.user_id == user.id).first()
    if not crop:
        raise HTTPException(status_code=403, detail="Not your harvest.")

    db.delete(harvest)
    db.commit()
