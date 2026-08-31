from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

from app.database import get_db
from app.models import GovernmentNews, GovernmentSource, Scheme

router = APIRouter()

# Response models
class NewsResponse(BaseModel):
    id: int
    title: str
    summary: Optional[str] = None
    department: Optional[str] = None
    published_at: Optional[datetime] = None
    document_url: Optional[str] = None
    source_name: str

    class Config:
        orm_mode = True

class SchemeResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    department: Optional[str] = None
    benefit: Optional[str] = None
    application_url: Optional[str] = None
    official_source_url: Optional[str] = None
    status: str

    class Config:
        orm_mode = True


@router.get("/news", response_model=List[NewsResponse])
def get_government_news(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Fetches the latest government news and announcements."""
    news_items = (
        db.query(GovernmentNews)
        .order_by(GovernmentNews.published_at.desc())
        .limit(limit)
        .all()
    )
    
    # We need to map the source name since the model expects it.
    # Alternatively we can use joinedload but we'll manually construct it for now.
    response = []
    for item in news_items:
        response.append({
            "id": item.id,
            "title": item.title,
            "summary": item.summary,
            "department": item.department,
            "published_at": item.published_at,
            "document_url": item.document_url,
            "source_name": item.source.name if item.source else "Unknown"
        })
        
    return response

@router.get("/schemes", response_model=List[SchemeResponse])
def get_schemes(
    status: str = "active",
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Fetches government schemes."""
    schemes = (
        db.query(Scheme)
        .filter(Scheme.status == status)
        .limit(limit)
        .all()
    )
    return schemes
