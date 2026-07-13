"""Marketplace routes — CRUD for listings, tags, vendor profiles."""

import json
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import get_current_user
from app.models import (
    ListingTag,
    MarketplaceListing,
    Tag,
    User,
    VendorProfile,
)

router = APIRouter()

# ---------------------------------------------------------------------------
# Indian states — used for validation and as a reference list
# ---------------------------------------------------------------------------
INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
    "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir",
    "Ladakh", "Lakshadweep", "Puducherry",
]

# Default tags seeded on startup
DEFAULT_TAGS = [
    "seeds", "fertilizer", "tools", "pesticide",
    "organic", "irrigation", "machinery",
]

# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------


class VendorProfileCreate(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=100)
    phone: str = Field(..., min_length=5, max_length=20)
    whatsapp: str = Field("", max_length=20)
    state: str = Field(..., min_length=1)
    district: str = Field("", max_length=100)


class VendorProfileOut(BaseModel):
    id: int
    user_id: int
    display_name: str
    phone: str
    whatsapp: str
    state: str
    district: str

    class Config:
        from_attributes = True


class ListingCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field("", max_length=2000)
    price: float = Field(..., gt=0)
    condition: str = Field("New")  # New | Used | Refurbished
    state: str = Field(...)
    district: str = Field("")
    images: list[str] = Field(default_factory=list)  # Cloudinary URLs
    tag_names: list[str] = Field(default_factory=list)  # tag names (will be created if new)


class ListingUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    price: float | None = None
    condition: str | None = None
    state: str | None = None
    district: str | None = None
    images: list[str] | None = None
    tag_names: list[str] | None = None


class ListingStatusUpdate(BaseModel):
    status: str  # active | sold


class TagOut(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class VendorBrief(BaseModel):
    id: int
    display_name: str
    phone: str
    whatsapp: str
    state: str
    district: str


class ListingOut(BaseModel):
    id: int
    vendor_id: int
    title: str
    description: str
    price: float
    condition: str
    state: str
    district: str
    status: str
    images: list[str]
    tags: list[TagOut]
    vendor: VendorBrief
    created_at: str
    expires_at: str


class PaginatedListings(BaseModel):
    items: list[ListingOut]
    total: int
    page: int
    limit: int
    pages: int


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _serialize_listing(listing: MarketplaceListing) -> dict:
    """Convert a MarketplaceListing ORM object to a dict matching ListingOut."""
    images = listing.get_images()
    return {
        "id": listing.id,
        "vendor_id": listing.vendor_id,
        "title": listing.title,
        "description": listing.description or "",
        "price": listing.price,
        "condition": listing.condition,
        "state": listing.state,
        "district": listing.district or "",
        "status": listing.status,
        "images": images,
        "tags": [{"id": t.id, "name": t.name} for t in listing.tags],
        "vendor": {
            "id": listing.vendor.id,
            "display_name": listing.vendor.display_name,
            "phone": listing.vendor.phone,
            "whatsapp": listing.vendor.whatsapp or "",
            "state": listing.vendor.state,
            "district": listing.vendor.district or "",
        },
        "created_at": listing.created_at.isoformat() if listing.created_at else "",
        "expires_at": listing.expires_at.isoformat() if listing.expires_at else "",
    }


def _get_or_create_tags(db: Session, tag_names: list[str]) -> list[Tag]:
    """Resolve tag names to Tag objects, creating any that don't exist."""
    tags: list[Tag] = []
    for raw_name in tag_names:
        name = raw_name.strip().lower()
        if not name:
            continue
        tag = db.query(Tag).filter(Tag.name == name).first()
        if not tag:
            tag = Tag(name=name)
            db.add(tag)
            db.flush()  # so tag.id is available
        tags.append(tag)
    return tags


def _require_vendor(db: Session, user: User) -> VendorProfile:
    """Return the vendor profile for the given user or raise 400."""
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user.id).first()
    if not vp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You must create a vendor profile before listing items.",
        )
    return vp


# ---------------------------------------------------------------------------
# Tag endpoints
# ---------------------------------------------------------------------------


@router.get("/tags", response_model=list[TagOut])
def list_tags(db: Session = Depends(get_db)):
    """Return all tags, ordered by name."""
    return db.query(Tag).order_by(Tag.name).all()


# ---------------------------------------------------------------------------
# Vendor Profile endpoints
# ---------------------------------------------------------------------------


@router.get("/vendor-profile", response_model=VendorProfileOut | None)
def get_vendor_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current user's vendor profile (or null if none)."""
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user.id).first()
    return vp


@router.post("/vendor-profile", response_model=VendorProfileOut)
def create_or_update_vendor_profile(
    data: VendorProfileCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create or update the current user's vendor profile."""
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user.id).first()
    if vp:
        vp.display_name = data.display_name
        vp.phone = data.phone
        vp.whatsapp = data.whatsapp
        vp.state = data.state
        vp.district = data.district
    else:
        vp = VendorProfile(
            user_id=user.id,
            display_name=data.display_name,
            phone=data.phone,
            whatsapp=data.whatsapp,
            state=data.state,
            district=data.district,
        )
        db.add(vp)
    db.commit()
    db.refresh(vp)
    return vp


# ---------------------------------------------------------------------------
# Listing CRUD
# ---------------------------------------------------------------------------


@router.get("/listings", response_model=PaginatedListings)
def list_listings(
    q: str = Query("", description="Free-text search"),
    tags: str = Query("", description="Comma-separated tag names"),
    state: str = Query("", description="Filter by state"),
    min_price: float | None = Query(None, description="Minimum price"),
    max_price: float | None = Query(None, description="Maximum price"),
    condition: str = Query("", description="New, Used, or Refurbished"),
    sort: str = Query("newest", description="newest | price_asc | price_desc"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Browse / search marketplace listings with filters."""
    query = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.status == "active")
    )

    # Auto-expire old listings
    now = datetime.now(timezone.utc)
    db.query(MarketplaceListing).filter(
        MarketplaceListing.status == "active",
        MarketplaceListing.expires_at < now,
    ).update({"status": "expired"}, synchronize_session="fetch")
    db.commit()

    # Text search
    if q.strip():
        search_term = f"%{q.strip()}%"
        query = query.filter(
            or_(
                MarketplaceListing.title.ilike(search_term),
                MarketplaceListing.description.ilike(search_term),
            )
        )

    # Tag filter (AND logic — listing must have ALL specified tags)
    if tags.strip():
        tag_names = [t.strip().lower() for t in tags.split(",") if t.strip()]
        for tn in tag_names:
            query = query.filter(
                MarketplaceListing.tags.any(Tag.name == tn)
            )

    # State filter
    if state.strip():
        query = query.filter(MarketplaceListing.state == state.strip())

    # Price range
    if min_price is not None:
        query = query.filter(MarketplaceListing.price >= min_price)
    if max_price is not None:
        query = query.filter(MarketplaceListing.price <= max_price)

    # Condition filter
    if condition.strip() and condition.strip() in ("New", "Used", "Refurbished"):
        query = query.filter(MarketplaceListing.condition == condition.strip())

    # Count total before pagination
    total = query.count()

    # Sorting
    if sort == "price_asc":
        query = query.order_by(MarketplaceListing.price.asc())
    elif sort == "price_desc":
        query = query.order_by(MarketplaceListing.price.desc())
    else:
        query = query.order_by(MarketplaceListing.created_at.desc())

    # Pagination
    offset = (page - 1) * limit
    listings = query.offset(offset).limit(limit).all()

    # De-dupe from joinedload
    seen_ids: set[int] = set()
    unique_listings = []
    for listing in listings:
        if listing.id not in seen_ids:
            seen_ids.add(listing.id)
            unique_listings.append(listing)

    pages = max(1, (total + limit - 1) // limit)

    return {
        "items": [_serialize_listing(l) for l in unique_listings],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


@router.get("/listings/{listing_id}", response_model=ListingOut)
def get_listing(listing_id: int, db: Session = Depends(get_db)):
    """Get a single listing by ID."""
    listing = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.id == listing_id)
        .first()
    )
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    return _serialize_listing(listing)


@router.post("/listings", response_model=ListingOut, status_code=201)
def create_listing(
    data: ListingCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new marketplace listing."""
    vp = _require_vendor(db, user)

    if data.condition not in ("New", "Used", "Refurbished"):
        raise HTTPException(status_code=400, detail="Condition must be New, Used, or Refurbished.")
    if len(data.images) > 3:
        raise HTTPException(status_code=400, detail="Maximum 3 images allowed.")

    tags = _get_or_create_tags(db, data.tag_names)

    listing = MarketplaceListing(
        vendor_id=vp.id,
        title=data.title,
        description=data.description,
        price=data.price,
        condition=data.condition,
        state=data.state or vp.state,
        district=data.district or vp.district or "",
        images=json.dumps(data.images),
        tags=tags,
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)

    # Reload with relationships
    listing = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.id == listing.id)
        .first()
    )
    return _serialize_listing(listing)


@router.put("/listings/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: int,
    data: ListingUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update an existing listing (owner only)."""
    vp = _require_vendor(db, user)
    listing = db.query(MarketplaceListing).filter(MarketplaceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    if listing.vendor_id != vp.id:
        raise HTTPException(status_code=403, detail="You can only edit your own listings.")

    if data.title is not None:
        listing.title = data.title
    if data.description is not None:
        listing.description = data.description
    if data.price is not None:
        listing.price = data.price
    if data.condition is not None:
        if data.condition not in ("New", "Used", "Refurbished"):
            raise HTTPException(status_code=400, detail="Condition must be New, Used, or Refurbished.")
        listing.condition = data.condition
    if data.state is not None:
        listing.state = data.state
    if data.district is not None:
        listing.district = data.district
    if data.images is not None:
        if len(data.images) > 3:
            raise HTTPException(status_code=400, detail="Maximum 3 images allowed.")
        listing.images = json.dumps(data.images)
    if data.tag_names is not None:
        listing.tags = _get_or_create_tags(db, data.tag_names)

    db.commit()
    db.refresh(listing)

    listing = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.id == listing.id)
        .first()
    )
    return _serialize_listing(listing)


@router.delete("/listings/{listing_id}", status_code=204)
def delete_listing(
    listing_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a listing (owner only)."""
    vp = _require_vendor(db, user)
    listing = db.query(MarketplaceListing).filter(MarketplaceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    if listing.vendor_id != vp.id:
        raise HTTPException(status_code=403, detail="You can only delete your own listings.")

    db.delete(listing)
    db.commit()


@router.patch("/listings/{listing_id}/status", response_model=ListingOut)
def update_listing_status(
    listing_id: int,
    data: ListingStatusUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Mark a listing as sold or re-activate (owner only)."""
    if data.status not in ("active", "sold"):
        raise HTTPException(status_code=400, detail="Status must be 'active' or 'sold'.")

    vp = _require_vendor(db, user)
    listing = db.query(MarketplaceListing).filter(MarketplaceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    if listing.vendor_id != vp.id:
        raise HTTPException(status_code=403, detail="You can only update your own listings.")

    listing.status = data.status
    # If re-activating, reset the expiry
    if data.status == "active":
        listing.expires_at = datetime.now(timezone.utc) + timedelta(days=30)

    db.commit()
    db.refresh(listing)

    listing = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.id == listing.id)
        .first()
    )
    return _serialize_listing(listing)


# ---------------------------------------------------------------------------
# My Listings (for the seller dashboard)
# ---------------------------------------------------------------------------


@router.get("/my-listings", response_model=list[ListingOut])
def get_my_listings(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all listings owned by the current user."""
    vp = db.query(VendorProfile).filter(VendorProfile.user_id == user.id).first()
    if not vp:
        return []

    listings = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
        .filter(MarketplaceListing.vendor_id == vp.id)
        .order_by(MarketplaceListing.created_at.desc())
        .all()
    )

    seen_ids: set[int] = set()
    unique = []
    for l in listings:
        if l.id not in seen_ids:
            seen_ids.add(l.id)
            unique.append(l)

    return [_serialize_listing(l) for l in unique]


# ---------------------------------------------------------------------------
# Operator / Admin — list all (including non-active) for moderation
# ---------------------------------------------------------------------------


@router.get("/admin/listings", response_model=list[ListingOut])
def admin_list_all(
    status_filter: str = Query("", description="Filter by status"),
    db: Session = Depends(get_db),
):
    """List all listings for operator moderation (no auth — operator auth is session-based)."""
    query = (
        db.query(MarketplaceListing)
        .options(joinedload(MarketplaceListing.tags), joinedload(MarketplaceListing.vendor))
    )
    if status_filter.strip():
        query = query.filter(MarketplaceListing.status == status_filter.strip())

    query = query.order_by(MarketplaceListing.created_at.desc())
    listings = query.all()

    seen_ids: set[int] = set()
    unique = []
    for l in listings:
        if l.id not in seen_ids:
            seen_ids.add(l.id)
            unique.append(l)

    return [_serialize_listing(l) for l in unique]


@router.delete("/admin/listings/{listing_id}", status_code=204)
def admin_delete_listing(listing_id: int, db: Session = Depends(get_db)):
    """Delete a listing (operator moderation)."""
    listing = db.query(MarketplaceListing).filter(MarketplaceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    db.delete(listing)
    db.commit()


# ---------------------------------------------------------------------------
# Utility — reference data
# ---------------------------------------------------------------------------


@router.get("/states", response_model=list[str])
def get_states():
    """Return list of Indian states/UTs for dropdowns."""
    return INDIAN_STATES
