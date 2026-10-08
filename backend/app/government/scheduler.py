import asyncio
import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from app.database import SessionLocal
from .sources.pib import PIBFetcher
from .sources.myscheme import MySchemeFetcher
from .sources.ikhedut import IKhedutFetcher
from .processing import process_source

logger = logging.getLogger(__name__)

# Global scheduler instance
scheduler = AsyncIOScheduler()

async def fetch_government_data_job():
    """Job to fetch data from all active government sources."""
    logger.info("Starting government data fetch job...")
    
    fetchers = [
        PIBFetcher(),
        MySchemeFetcher(),
        IKhedutFetcher()
    ]
    
    db = SessionLocal()
    try:
        for fetcher in fetchers:
            try:
                await process_source(db, fetcher)
            except Exception as e:
                logger.error(f"Error in fetcher {fetcher.source_name}: {e}")
            finally:
                await fetcher.close()
    finally:
        db.close()
        
    logger.info("Completed government data fetch job.")

def start_scheduler():
    """Starts the background scheduler."""
    if not scheduler.running:
        # Run every 30 minutes
        scheduler.add_job(fetch_government_data_job, "interval", minutes=30, id="fetch_gov_data", replace_existing=True)
        scheduler.start()
        logger.info("Started government data scheduler.")
        
        # Optionally, trigger a run immediately on startup in a separate task
        # so it doesn't block startup
        asyncio.create_task(fetch_government_data_job())

def stop_scheduler():
    """Stops the background scheduler."""
    if scheduler.running:
        scheduler.shutdown()
        logger.info("Stopped government data scheduler.")
