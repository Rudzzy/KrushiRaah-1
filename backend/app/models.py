# ORM models.
# Add new tables here (or in separate files) — just inherit from Base.

import json
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String, unique=True, nullable=False, index=True)
    salt = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)

    # Relationship to consultation queries
    queries = relationship("ConsultationQuery", back_populates="farmer")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email!r})>"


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
