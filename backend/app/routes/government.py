from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

from app.database import get_db
from app.models import GovernmentNews, GovernmentSource, Scheme, TranslationCache
from app.routes.disease.gemini_assessor import gemini_assessor
from app.routes.disease.__init__ import LANGUAGE_MAP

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
        from_attributes = True

class SchemeResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    department: Optional[str] = None
    benefit: Optional[str] = None
    application_url: Optional[str] = None
    official_source_url: Optional[str] = None
    scheme_type: Optional[str] = None
    central_or_state: Optional[str] = None
    status: str
    verification_status: str

    class Config:
        from_attributes = True


@router.get("/news", response_model=List[NewsResponse])
def get_government_news(
    language: str = Query("en"),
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
            "published_at": item.published_at.isoformat() if item.published_at else None,
            "document_url": item.document_url,
            "source_name": item.source.name if item.source else "Unknown"
        })
        
    if language and language != "en":
        full_lang_name = LANGUAGE_MAP.get(language, language)
        to_translate = []
        indices_to_translate = []
        
        for i, item in enumerate(response):
            cached = db.query(TranslationCache).filter(
                TranslationCache.entity_type == "news",
                TranslationCache.entity_id == item["id"],
                TranslationCache.language == language
            ).first()
            
            if cached:
                item["title"] = cached.translated_title or item["title"]
                item["summary"] = cached.translated_description or item["summary"]
            else:
                to_translate.append(item)
                indices_to_translate.append(i)
                
        if to_translate:
            try:
                translated = gemini_assessor.translate_response(to_translate, full_lang_name)
                if translated is not to_translate and isinstance(translated, list) and len(translated) == len(to_translate):
                    for j, translated_item in enumerate(translated):
                        original_idx = indices_to_translate[j]
                        response[original_idx] = translated_item
                        
                        new_cache = TranslationCache(
                            entity_type="news",
                            entity_id=translated_item["id"],
                            language=language,
                            translated_title=translated_item.get("title", ""),
                            translated_description=translated_item.get("summary", "")
                        )
                        db.add(new_cache)
                    db.commit()
            except Exception as e:
                db.rollback()

    return response

@router.get("/schemes", response_model=List[SchemeResponse])
def get_schemes(
    language: str = Query("en"),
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
    
    # SQLAlchemy objects need to be converted to dicts for Gemini
    schemes_dicts = []
    for s in schemes:
        schemes_dicts.append({
            "id": s.id,
            "name": s.name,
            "description": s.description,
            "department": s.department,
            "benefit": s.benefit,
            "application_url": s.application_url,
            "official_source_url": s.official_source_url,
            "scheme_type": s.scheme_type,
            "central_or_state": s.central_or_state,
            "status": s.status,
            "verification_status": s.verification_status
        })

    if language and language != "en":
        full_lang_name = LANGUAGE_MAP.get(language, language)
        to_translate = []
        indices_to_translate = []
        
        for i, item in enumerate(schemes_dicts):
            cached = db.query(TranslationCache).filter(
                TranslationCache.entity_type == "scheme",
                TranslationCache.entity_id == item["id"],
                TranslationCache.language == language
            ).first()
            
            if cached:
                item["name"] = cached.translated_title or item["name"]
                item["description"] = cached.translated_description or item["description"]
            else:
                to_translate.append(item)
                indices_to_translate.append(i)
                
        if to_translate:
            try:
                translated = gemini_assessor.translate_response(to_translate, full_lang_name)
                if translated is not to_translate and isinstance(translated, list) and len(translated) == len(to_translate):
                    for j, translated_item in enumerate(translated):
                        original_idx = indices_to_translate[j]
                        schemes_dicts[original_idx] = translated_item
                        
                        new_cache = TranslationCache(
                            entity_type="scheme",
                            entity_id=translated_item["id"],
                            language=language,
                            translated_title=translated_item.get("name", ""),
                            translated_description=translated_item.get("description", "")
                        )
                        db.add(new_cache)
                    db.commit()
            except Exception as e:
                db.rollback()

    return schemes_dicts
