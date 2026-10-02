# ORM models.
# Add new tables here (or in separate files) — just inherit from Base.

import json
from datetime import datetime, timedelta, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _utcnow():
    return datetime.now(timezone.utc)


def _expires_default():
    return datetime.now(timezone.utc) + timedelta(days=30)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String, unique=True, nullable=False, index=True)
    salt = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    name = Column(String, nullable=True)
    mobile_number = Column(String, nullable=True)
    location = Column(String, nullable=True)
    profile_picture = Column(String, nullable=True)

    # Relationship to consultation queries
    queries = relationship("ConsultationQuery", back_populates="farmer")
    # Marketplace relationships
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    vendor_profile = relationship("VendorProfile", back_populates="user", uselist=False)
    # Farm analytics relationships
    crop_cycles = relationship("CropCycle", back_populates="user", cascade="all, delete-orphan")
    disease_detection_logs = relationship("DiseaseDetectionLog", back_populates="user", cascade="all, delete-orphan")
    farm_summary = relationship("FarmSummaryCache", back_populates="user", uselist=False)

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email!r})>"


class Session(Base):
    """Maps bearer tokens to users for auth."""
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    user = relationship("User", back_populates="sessions")





class DiseaseDetectionLog(Base):
    __tablename__ = "disease_detection_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    crop_name = Column(String, nullable=True)
    disease_name = Column(String, nullable=False)
    confidence_band = Column(String, nullable=True)
    treatment = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    detected_at = Column(DateTime, nullable=False, default=_utcnow)

    # Relationships
    user = relationship("User", back_populates="disease_detection_logs")


class Expert(Base):
    __tablename__ = "experts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    # Stored as JSON strings: '["Hindi","Gujarati"]'
    languages = Column(Text, nullable=False, default="[]")
    specialization = Column(Text, nullable=False, default="[]")
    rating = Column(Float, nullable=True, default=0.0)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    # Relationship
    queries = relationship("ConsultationQuery", back_populates="expert")

    # Convenience helpers for JSON list columns
    def get_languages(self) -> list[str]:
        try:
            return json.loads(self.languages)
        except (json.JSONDecodeError, TypeError):
            return []

    def get_specialization(self) -> list[str]:
        try:
            return json.loads(self.specialization)
        except (json.JSONDecodeError, TypeError):
            return []

    def __repr__(self) -> str:
        return f"<Expert(id={self.id}, name={self.name!r})>"


class ConsultationQuery(Base):
    __tablename__ = "consultation_queries"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    expert_id = Column(Integer, ForeignKey("experts.id"), nullable=False)
    problem_type = Column(String, nullable=False, default="General")
    description = Column(Text, nullable=True, default="")
    image_url = Column(String, nullable=True, default="")
    status = Column(String, nullable=False, default="pending")  # pending | resolved
    created_at = Column(DateTime, nullable=False, default=_utcnow)
    resolved_at = Column(DateTime, nullable=True)

    # Relationships
    farmer = relationship("User", back_populates="queries")
    expert = relationship("Expert", back_populates="queries")

    def __repr__(self) -> str:
        return f"<ConsultationQuery(id={self.id}, status={self.status!r})>"


# ---------------------------------------------------------------------------
# Marketplace models
# ---------------------------------------------------------------------------

class Tag(Base):
    __tablename__ = "tags"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    # M2M via junction
    listings = relationship(
        "MarketplaceListing",
        secondary="listing_tags",
        back_populates="tags",
    )

    def __repr__(self) -> str:
        return f"<Tag(id={self.id}, name={self.name!r})>"


class VendorProfile(Base):
    __tablename__ = "vendor_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    display_name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    whatsapp = Column(String, nullable=True, default="")
    state = Column(String, nullable=False)
    district = Column(String, nullable=True, default="")
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    user = relationship("User", back_populates="vendor_profile")
    listings = relationship("MarketplaceListing", back_populates="vendor", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<VendorProfile(id={self.id}, name={self.display_name!r})>"


class MarketplaceListing(Base):
    __tablename__ = "marketplace_listings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    vendor_id = Column(Integer, ForeignKey("vendor_profiles.id"), nullable=False)
    title = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True, default="")
    price = Column(Float, nullable=False)
    condition = Column(String, nullable=False, default="New")  # New | Used | Refurbished
    state = Column(String, nullable=False, index=True)
    district = Column(String, nullable=True, default="")
    status = Column(String, nullable=False, default="active", index=True)  # active | sold | expired
    images = Column(Text, nullable=False, default="[]")  # JSON array of URLs
    created_at = Column(DateTime, nullable=False, default=_utcnow)
    expires_at = Column(DateTime, nullable=False, default=_expires_default)

    vendor = relationship("VendorProfile", back_populates="listings")
    tags = relationship(
        "Tag",
        secondary="listing_tags",
        back_populates="listings",
    )

    # Convenience helpers
    def get_images(self) -> list[str]:
        try:
            return json.loads(self.images)
        except (json.JSONDecodeError, TypeError):
            return []

    def __repr__(self) -> str:
        return f"<MarketplaceListing(id={self.id}, title={self.title!r})>"


class ListingTag(Base):
    __tablename__ = "listing_tags"

    listing_id = Column(Integer, ForeignKey("marketplace_listings.id", ondelete="CASCADE"), primary_key=True)
    tag_id = Column(Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True)


# ---------------------------------------------------------------------------
# Farm Analytics models
# ---------------------------------------------------------------------------

class CropCycle(Base):
    """Tracks a farmer's crop from sowing to harvest."""
    __tablename__ = "crop_cycles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    crop_name = Column(String, nullable=False, index=True)
    field_area_acres = Column(Float, nullable=False, default=0.0)
    sowing_date = Column(DateTime, nullable=True)
    expected_harvest_date = Column(DateTime, nullable=True)
    actual_harvest_date = Column(DateTime, nullable=True)
    season = Column(String, nullable=False, default="Kharif")  # Kharif | Rabi | Zaid
    state = Column(String, nullable=True, default="")
    district = Column(String, nullable=True, default="")
    status = Column(String, nullable=False, default="active", index=True)  # active | harvested | failed
    notes = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    user = relationship("User", back_populates="crop_cycles")
    harvests = relationship("HarvestLog", back_populates="crop_cycle", cascade="all, delete-orphan")

    def total_yield_kg(self) -> float:
        return sum(h.quantity_kg for h in self.harvests if h.quantity_kg)

    def total_revenue(self) -> float:
        return sum((h.quantity_kg or 0) * (h.price_per_kg or 0) for h in self.harvests)

    def __repr__(self) -> str:
        return f"<CropCycle(id={self.id}, crop={self.crop_name!r}, status={self.status!r})>"


class HarvestLog(Base):
    """Individual harvest entry — one crop cycle can have multiple harvests."""
    __tablename__ = "harvest_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    crop_cycle_id = Column(Integer, ForeignKey("crop_cycles.id", ondelete="CASCADE"), nullable=False, index=True)
    harvest_date = Column(DateTime, nullable=False, default=_utcnow)
    quantity_kg = Column(Float, nullable=False, default=0.0)
    quality_grade = Column(String, nullable=True, default="B")  # A | B | C
    price_per_kg = Column(Float, nullable=True, default=0.0)
    buyer_name = Column(String, nullable=True, default="")
    notes = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, nullable=False, default=_utcnow)

    crop_cycle = relationship("CropCycle", back_populates="harvests")

    def revenue(self) -> float:
        return (self.quantity_kg or 0) * (self.price_per_kg or 0)

    def __repr__(self) -> str:
        return f"<HarvestLog(id={self.id}, qty={self.quantity_kg}kg)>"





class FarmSummaryCache(Base):
    """Precomputed per-user analytics summary for fast dashboard loads."""
    __tablename__ = "farm_summary_cache"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    total_crops = Column(Integer, nullable=False, default=0)
    active_crops = Column(Integer, nullable=False, default=0)
    total_yield_kg = Column(Float, nullable=False, default=0.0)
    total_revenue_inr = Column(Float, nullable=False, default=0.0)
    total_diseases_detected = Column(Integer, nullable=False, default=0)
    total_consultations = Column(Integer, nullable=False, default=0)
    total_listings = Column(Integer, nullable=False, default=0)
    total_sold = Column(Integer, nullable=False, default=0)
    last_updated = Column(DateTime, nullable=False, default=_utcnow)

    user = relationship("User", back_populates="farm_summary")

    def __repr__(self) -> str:
        return f"<FarmSummaryCache(user_id={self.user_id})>"

# ---------------------------------------------------------------------------
# Government Intelligence Module
# ---------------------------------------------------------------------------

class GovernmentSource(Base):
    __tablename__ = "government_sources"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False, unique=True)
    url = Column(String, nullable=False)
    source_type = Column(String, nullable=False) # e.g. API, RSS, HTML
    trust_level = Column(String, nullable=False, default="official")
    is_active = Column(Boolean, nullable=False, default=True)
    last_checked = Column(DateTime, nullable=True)
    last_successful_fetch = Column(DateTime, nullable=True)
    status = Column(String, nullable=False, default="healthy")
    
    news = relationship("GovernmentNews", back_populates="source")

class GovernmentNews(Base):
    __tablename__ = "government_news"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    source_id = Column(Integer, ForeignKey("government_sources.id"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=True)
    summary = Column(Text, nullable=True)
    department = Column(String, nullable=True)
    category = Column(String, nullable=True)
    state = Column(String, nullable=True)
    language = Column(String, nullable=False, default="en")
    published_at = Column(DateTime, nullable=True)
    document_url = Column(String, nullable=True)
    content_hash = Column(String, unique=True, nullable=False, index=True)
    created_at = Column(DateTime, nullable=False, default=_utcnow)
    
    source = relationship("GovernmentSource", back_populates="news")

class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    scheme_type = Column(String, nullable=True) # e.g., Financial Assistance, Insurance
    central_or_state = Column(String, nullable=True) # e.g., Central, State
    department = Column(String, nullable=True)
    state = Column(String, nullable=True)
    benefit = Column(Text, nullable=True)
    application_url = Column(String, nullable=True)
    official_source_url = Column(String, nullable=True)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    status = Column(String, nullable=False, default="active")
    verification_status = Column(String, nullable=False, default="NEEDS_REVIEW") # VERIFIED, NEEDS_REVIEW, OUTDATED
    last_verified = Column(DateTime, nullable=False, default=_utcnow)
    created_at = Column(DateTime, nullable=False, default=_utcnow)
    updated_at = Column(DateTime, nullable=False, default=_utcnow)
    
    eligibility = relationship("SchemeEligibility", back_populates="scheme", uselist=False, cascade="all, delete-orphan")
    versions = relationship("SchemeVersion", back_populates="scheme", cascade="all, delete-orphan")

class SchemeEligibility(Base):
    __tablename__ = "scheme_eligibility"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id"), nullable=False, unique=True)
    min_land_size = Column(Float, nullable=True)
    max_land_size = Column(Float, nullable=True)
    states = Column(String, nullable=True) # JSON list
    districts = Column(String, nullable=True) # JSON list
    applicable_crops = Column(String, nullable=True) # JSON list
    farmer_types = Column(String, nullable=True) # JSON list
    income_limit = Column(Float, nullable=True)
    age_min = Column(Integer, nullable=True)
    age_max = Column(Integer, nullable=True)
    other_conditions = Column(Text, nullable=True)
    is_verified = Column(Boolean, nullable=False, default=False)
    
    scheme = relationship("Scheme", back_populates="eligibility")
    
    def get_list(self, field_name: str) -> list[str]:
        val = getattr(self, field_name)
        if not val:
            return []
        try:
            return json.loads(val)
        except (json.JSONDecodeError, TypeError):
            return []

class SchemeVersion(Base):
    __tablename__ = "scheme_versions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scheme_id = Column(Integer, ForeignKey("schemes.id"), nullable=False)
    version_date = Column(DateTime, nullable=False, default=_utcnow)
    changed_field = Column(String, nullable=False)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    source_url = Column(String, nullable=True)
    
    scheme = relationship("Scheme", back_populates="versions")

class TranslationCache(Base):
    """Caches AI translations to avoid redundant Gemini API calls."""
    __tablename__ = "translation_cache"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    entity_type = Column(String, nullable=False, index=True) # "news" or "scheme"
    entity_id = Column(Integer, nullable=False, index=True)
    language = Column(String, nullable=False, index=True)
    translated_title = Column(String, nullable=True)
    translated_description = Column(Text, nullable=True)
    translated_at = Column(DateTime, nullable=False, default=_utcnow)
    
    # Composite unique index ensures we only have one translation per entity per language
    __table_args__ = (
        UniqueConstraint('entity_type', 'entity_id', 'language', name='uix_translation_cache'),
    )
