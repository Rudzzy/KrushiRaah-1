import hashlib
from datetime import datetime, timezone
import logging
from sqlalchemy.orm import Session
from app.models import GovernmentSource, GovernmentNews, Scheme
from .sources.base import BaseSourceFetcher

logger = logging.getLogger(__name__)

def generate_content_hash(title: str, content: str) -> str:
    """Generates a SHA-256 hash for deduplication."""
    text_to_hash = f"{title or ''}|{content or ''}"
    return hashlib.sha256(text_to_hash.encode('utf-8')).hexdigest()

async def process_source(db: Session, fetcher: BaseSourceFetcher):
    """Fetches data from a source and stores it in the database."""
    
    # 1. Get or create the source record
    source = db.query(GovernmentSource).filter(GovernmentSource.name == fetcher.source_name).first()
    if not source:
        source = GovernmentSource(
            name=fetcher.source_name,
            url=fetcher.source_url,
            source_type=fetcher.source_type
        )
        db.add(source)
        db.commit()
        db.refresh(source)
        
    if not source.is_active:
        logger.info(f"Source {source.name} is inactive. Skipping.")
        return

    # 2. Fetch News
    try:
        source.last_checked = datetime.now(timezone.utc)
        news_items = await fetcher.fetch_news()
        
        new_items_count = 0
        for item in news_items:
            # Generate hash
            content_hash = generate_content_hash(item.get("title", ""), item.get("content", ""))
            
            # Check if exists
            existing = db.query(GovernmentNews).filter(GovernmentNews.content_hash == content_hash).first()
            if not existing:
                news_record = GovernmentNews(
                    source_id=source.id,
                    title=item.get("title", "Untitled"),
                    content=item.get("content", ""),
                    summary=item.get("summary", ""),
                    department=item.get("department", ""),
                    category=item.get("category", "General Agriculture"),
                    state=item.get("state", ""),
                    published_at=item.get("published_at", datetime.now(timezone.utc)),
                    document_url=item.get("document_url", ""),
                    content_hash=content_hash
                )
                db.add(news_record)
                new_items_count += 1
                
        if new_items_count > 0:
            logger.info(f"Found {new_items_count} new news items from {source.name}")
            
        # 3. Fetch Schemes
        schemes = await fetcher.fetch_schemes()
        new_schemes_count = 0
        for s in schemes:
            existing_scheme = db.query(Scheme).filter(Scheme.name == s.get("name")).first()
            if not existing_scheme:
                new_scheme = Scheme(
                    name=s.get("name"),
                    description=s.get("description", ""),
                    scheme_type=s.get("scheme_type", ""),
                    central_or_state=s.get("central_or_state", ""),
                    department=s.get("department", ""),
                    state=s.get("state", ""),
                    benefit=s.get("benefit", ""),
                    application_url=s.get("application_url", ""),
                    official_source_url=s.get("official_source_url", ""),
                    start_date=s.get("start_date"),
                    status=s.get("status", "active"),
                    verification_status=s.get("verification_status", "NEEDS_REVIEW")
                )
                db.add(new_scheme)
                new_schemes_count += 1
            else:
                # Update existing scheme's verification status and fields if needed
                existing_scheme.verification_status = s.get("verification_status", existing_scheme.verification_status)
                existing_scheme.description = s.get("description", existing_scheme.description)
                existing_scheme.scheme_type = s.get("scheme_type", existing_scheme.scheme_type)
                existing_scheme.central_or_state = s.get("central_or_state", existing_scheme.central_or_state)
                
        if new_schemes_count > 0:
            logger.info(f"Found {new_schemes_count} new schemes from {source.name}")
            
        source.last_successful_fetch = datetime.now(timezone.utc)
        source.status = "healthy"
        db.commit()
        
    except Exception as e:
        logger.error(f"Error processing source {source.name}: {e}")
        source.status = "error"
        db.commit()
