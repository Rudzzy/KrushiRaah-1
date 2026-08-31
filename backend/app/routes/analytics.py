"""Analytics routes — aggregated dashboard data and CSV export."""

import csv
import io
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import get_current_user
from app.models import (
    ConsultationQuery,
    CropCycle,
    DiseaseDetectionLog,
    HarvestLog,
    MarketplaceListing,
    User,
    VendorProfile,
)

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic response schemas
# ---------------------------------------------------------------------------

class FarmSummary(BaseModel):
    total_crops: int = 0
    active_crops: int = 0
    total_yield_kg: float = 0.0
    total_revenue: float = 0.0
    total_diseases_detected: int = 0
    total_consultations: int = 0
    total_listings: int = 0
    total_sold: int = 0


class TimelinePoint(BaseModel):
    month: str  # "2026-01"
    yield_kg: float = 0.0
    revenue: float = 0.0


class RevenueBreakdownItem(BaseModel):
    crop_name: str
    revenue: float = 0.0
    expenses: float = 0.0


class DiseaseStatsItem(BaseModel):
    disease_name: str
    count: int = 0


class CropDistributionItem(BaseModel):
    crop_name: str
    area_acres: float = 0.0
    percentage: float = 0.0


class ConsultationStatsItem(BaseModel):
    problem_type: str
    count: int = 0


class MarketplaceStatsOut(BaseModel):
    total_listings: int = 0
    active_listings: int = 0
    sold_listings: int = 0
    expired_listings: int = 0
    total_revenue: float = 0.0


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_date_range(months: int = 12) -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=months * 30)


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.get("/summary", response_model=FarmSummary)
def get_summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """At-a-glance KPI summary for the farmer."""
    user_id = user.id

    # Crop stats
    total_crops = db.query(func.count(CropCycle.id)).filter(CropCycle.user_id == user_id).scalar() or 0
    active_crops = db.query(func.count(CropCycle.id)).filter(
        CropCycle.user_id == user_id, CropCycle.status == "active"
    ).scalar() or 0

    # Yield & revenue from harvests
    harvest_data = (
        db.query(
            func.coalesce(func.sum(HarvestLog.quantity_kg), 0),
            func.coalesce(func.sum(HarvestLog.quantity_kg * HarvestLog.price_per_kg), 0),
        )
        .join(CropCycle, HarvestLog.crop_cycle_id == CropCycle.id)
        .filter(CropCycle.user_id == user_id)
        .first()
    )
    total_yield = float(harvest_data[0]) if harvest_data else 0.0
    total_revenue = float(harvest_data[1]) if harvest_data else 0.0

    # Disease stats
    total_diseases = db.query(func.count(DiseaseDetectionLog.id)).filter(DiseaseDetectionLog.user_id == user_id).scalar() or 0

    # Consultation stats
    total_consultations = db.query(func.count(ConsultationQuery.id)).filter(
        ConsultationQuery.farmer_id == user_id
    ).scalar() or 0

    # Marketplace stats
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user_id).first()
    total_listings = 0
    total_sold = 0
    if vp:
        total_listings = db.query(func.count(MarketplaceListing.id)).filter(
            MarketplaceListing.vendor_id == vp.id
        ).scalar() or 0
        total_sold = db.query(func.count(MarketplaceListing.id)).filter(
            MarketplaceListing.vendor_id == vp.id, MarketplaceListing.status == "sold"
        ).scalar() or 0

    return FarmSummary(
        total_crops=total_crops,
        active_crops=active_crops,
        total_yield_kg=round(total_yield, 2),
        total_revenue=round(total_revenue, 2),
        total_diseases_detected=total_diseases,
        total_consultations=total_consultations,
        total_listings=total_listings,
        total_sold=total_sold,
    )


@router.get("/yield-timeline", response_model=list[TimelinePoint])
def get_yield_timeline(
    months: int = Query(12, ge=1, le=60),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Monthly yield and revenue data for line/area chart."""
    since = _get_date_range(months)

    harvests = (
        db.query(HarvestLog)
        .join(CropCycle, HarvestLog.crop_cycle_id == CropCycle.id)
        .filter(CropCycle.user_id == user.id, HarvestLog.harvest_date >= since)
        .all()
    )

    monthly: dict[str, dict[str, float]] = defaultdict(lambda: {"yield_kg": 0.0, "revenue": 0.0})
    for h in harvests:
        key = h.harvest_date.strftime("%Y-%m") if h.harvest_date else "unknown"
        monthly[key]["yield_kg"] += h.quantity_kg or 0
        monthly[key]["revenue"] += (h.quantity_kg or 0) * (h.price_per_kg or 0)

    # Build complete timeline with zero-fill for missing months
    result = []
    now = datetime.now(timezone.utc)
    for i in range(months - 1, -1, -1):
        dt = now - timedelta(days=i * 30)
        key = dt.strftime("%Y-%m")
        entry = monthly.get(key, {"yield_kg": 0.0, "revenue": 0.0})
        result.append(TimelinePoint(
            month=key,
            yield_kg=round(entry["yield_kg"], 2),
            revenue=round(entry["revenue"], 2),
        ))

    # De-duplicate months (the 30-day approximation can repeat)
    seen: set[str] = set()
    unique = []
    for pt in result:
        if pt.month not in seen:
            seen.add(pt.month)
            unique.append(pt)

    return unique


@router.get("/revenue-breakdown", response_model=list[RevenueBreakdownItem])
def get_revenue_breakdown(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Revenue by crop name for bar chart."""
    crops = (
        db.query(CropCycle)
        .options(joinedload(CropCycle.harvests))
        .filter(CropCycle.user_id == user.id)
        .all()
    )

    breakdown: dict[str, dict[str, float]] = defaultdict(lambda: {"revenue": 0.0, "expenses": 0.0})

    seen_ids: set[int] = set()
    for crop in crops:
        if crop.id in seen_ids:
            continue
        seen_ids.add(crop.id)
        name = crop.crop_name
        for h in crop.harvests:
            breakdown[name]["revenue"] += (h.quantity_kg or 0) * (h.price_per_kg or 0)

    return [
        RevenueBreakdownItem(crop_name=name, revenue=round(d["revenue"], 2), expenses=round(d["expenses"], 2))
        for name, d in sorted(breakdown.items(), key=lambda x: x[1]["revenue"], reverse=True)
    ]


@router.get("/disease-stats", response_model=list[DiseaseStatsItem])
def get_disease_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Disease frequency by type."""
    rows = (
        db.query(DiseaseDetectionLog.disease_name, func.count(DiseaseDetectionLog.id).label("cnt"))
        .filter(DiseaseDetectionLog.user_id == user.id)
        .group_by(DiseaseDetectionLog.disease_name)
        .order_by(func.count(DiseaseDetectionLog.id).desc())
        .all()
    )
    return [DiseaseStatsItem(disease_name=r[0], count=r[1]) for r in rows]


@router.get("/crop-distribution", response_model=list[CropDistributionItem])
def get_crop_distribution(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Crop area distribution for pie/donut chart."""
    rows = (
        db.query(CropCycle.crop_name, func.sum(CropCycle.field_area_acres).label("total_area"))
        .filter(CropCycle.user_id == user.id)
        .group_by(CropCycle.crop_name)
        .all()
    )

    total_area = sum(float(r[1] or 0) for r in rows) or 1.0

    return [
        CropDistributionItem(
            crop_name=r[0],
            area_acres=round(float(r[1] or 0), 2),
            percentage=round(float(r[1] or 0) / total_area * 100, 1),
        )
        for r in sorted(rows, key=lambda x: float(x[1] or 0), reverse=True)
    ]


@router.get("/marketplace-stats", response_model=MarketplaceStatsOut)
def get_marketplace_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Marketplace activity summary."""
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user.id).first()
    if not vp:
        return MarketplaceStatsOut()

    listings = db.query(MarketplaceListing).filter(MarketplaceListing.vendor_id == vp.id).all()

    total = len(listings)
    active = sum(1 for l in listings if l.status == "active")
    sold = sum(1 for l in listings if l.status == "sold")
    expired = sum(1 for l in listings if l.status == "expired")
    revenue = sum(l.price for l in listings if l.status == "sold")

    return MarketplaceStatsOut(
        total_listings=total,
        active_listings=active,
        sold_listings=sold,
        expired_listings=expired,
        total_revenue=round(revenue, 2),
    )


@router.get("/consultation-stats", response_model=list[ConsultationStatsItem])
def get_consultation_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Consultation queries by problem type."""
    rows = (
        db.query(ConsultationQuery.problem_type, func.count(ConsultationQuery.id).label("cnt"))
        .filter(ConsultationQuery.farmer_id == user.id)
        .group_by(ConsultationQuery.problem_type)
        .order_by(func.count(ConsultationQuery.id).desc())
        .all()
    )
    return [ConsultationStatsItem(problem_type=r[0], count=r[1]) for r in rows]


# ---------------------------------------------------------------------------
# CSV Export
# ---------------------------------------------------------------------------

@router.get("/export/csv")
def export_csv(
    export_type: str = Query("all", description="crops | harvests | diseases | all"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Export farm data as CSV."""
    output = io.StringIO()
    writer = csv.writer(output)
    user_id = user.id

    if export_type in ("crops", "all"):
        writer.writerow(["--- CROP CYCLES ---"])
        writer.writerow(["ID", "Crop", "Area (acres)", "Season", "Sowing Date", "Expected Harvest",
                          "Actual Harvest", "Status", "State", "District", "Notes", "Created"])
        crops = db.query(CropCycle).filter(CropCycle.user_id == user_id).order_by(CropCycle.created_at.desc()).all()
        for c in crops:
            writer.writerow([
                c.id, c.crop_name, c.field_area_acres, c.season,
                c.sowing_date.isoformat() if c.sowing_date else "",
                c.expected_harvest_date.isoformat() if c.expected_harvest_date else "",
                c.actual_harvest_date.isoformat() if c.actual_harvest_date else "",
                c.status, c.state or "", c.district or "", c.notes or "",
                c.created_at.isoformat() if c.created_at else "",
            ])
        writer.writerow([])

    if export_type in ("harvests", "all"):
        writer.writerow(["--- HARVEST LOGS ---"])
        writer.writerow(["ID", "Crop Cycle ID", "Harvest Date", "Quantity (kg)", "Quality Grade",
                          "Price/kg", "Buyer", "Notes", "Created"])
        harvests = (
            db.query(HarvestLog)
            .join(CropCycle, HarvestLog.crop_cycle_id == CropCycle.id)
            .filter(CropCycle.user_id == user_id)
            .order_by(HarvestLog.harvest_date.desc())
            .all()
        )
        for h in harvests:
            writer.writerow([
                h.id, h.crop_cycle_id,
                h.harvest_date.isoformat() if h.harvest_date else "",
                h.quantity_kg, h.quality_grade or "", h.price_per_kg or 0,
                h.buyer_name or "", h.notes or "",
                h.created_at.isoformat() if h.created_at else "",
            ])
        writer.writerow([])

    if export_type in ("diseases", "all"):
        writer.writerow(["--- DISEASE LOGS ---"])
        writer.writerow(["ID", "Crop", "Disease", "Confidence Band", "Treatment", "Image URL", "Detected At"])
        diseases = db.query(DiseaseDetectionLog).filter(DiseaseDetectionLog.user_id == user_id).order_by(DiseaseDetectionLog.detected_at.desc()).all()
        for d in diseases:
            writer.writerow([
                d.id, d.crop_name or "", d.disease_name, d.confidence_band,
                d.treatment or "", d.image_url or "",
                d.detected_at.isoformat() if d.detected_at else "",
            ])

    output.seek(0)
    filename = f"krushiraah_farm_data_{datetime.now(timezone.utc).strftime('%Y%m%d')}.csv"

    return StreamingResponse(
        output,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
