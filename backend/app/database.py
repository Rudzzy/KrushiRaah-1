# SQLAlchemy engine, session factory, and declarative Base.
# All models import Base from here.  Adding new tables is just:
#   1. Define a model in models.py (or a new file) inheriting Base
#   2. Import it in main.py so create_all picks it up

from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Store app.db next to this file's parent (i.e. backend/app.db)
DB_PATH = Path(__file__).resolve().parents[1] / "app.db"
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # required for SQLite + FastAPI
    echo=False,  # set True for SQL debug logging
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""
    pass


def get_db():
    """FastAPI dependency — yields a DB session and auto-closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
