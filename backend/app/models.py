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

    # Relationship to consultation queries
    queries = relationship("ConsultationQuery", back_populates="farmer")
    # Marketplace relationships
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")
    vendor_profile = relationship("VendorProfile", back_populates="user", uselist=False)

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

