from datetime import datetime
from bs4 import BeautifulSoup
from .base import BaseSourceFetcher
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class PIBFetcher(BaseSourceFetcher):
    """Fetches agriculture news from Press Information Bureau (PIB)."""
    
    @property
    def source_name(self) -> str:
        return "PIB"
        
    @property
    def source_url(self) -> str:
        return "https://pib.gov.in"
        
    @property
    def source_type(self) -> str:
        return "RSS"

    async def fetch_news(self) -> List[Dict[str, Any]]:
        # This is a public ministry RSS feed for Agriculture
        # https://pib.gov.in/Rss/RssEnglish.aspx?MinId=1
        rss_url = "https://pib.gov.in/Rss/RssEnglish.aspx?MinId=1"
        results = []
        
        try:
            response = await self.client.get(rss_url)
            response.raise_for_status()
            
            # Parse the XML
            soup = BeautifulSoup(response.content, "xml")
            
            for item in soup.find_all("item"):
                title = item.title.text if item.title else ""
                link = item.link.text if item.link else ""
                description = item.description.text if item.description else ""
                pubDate = item.pubDate.text if item.pubDate else ""
                
                # Basic parsing of pubDate if possible (e.g. "Mon, 31 Aug 2026 15:30:00 +0530")
                parsed_date = None
                if pubDate:
                    try:
                        parsed_date = datetime.strptime(pubDate, "%a, %d %b %Y %H:%M:%S %z")
                    except ValueError:
                        # Fallback parsing or leave as None
                        pass
                
                results.append({
                    "title": title,
                    "content": description,
                    "summary": description[:200] + "..." if len(description) > 200 else description,
                    "department": "Ministry of Agriculture & Farmers Welfare",
                    "published_at": parsed_date or datetime.now(),
                    "document_url": link
                })
                
        except Exception as e:
            logger.error(f"Error fetching from PIB: {e}")
            
        return results
        
    async def fetch_schemes(self) -> List[Dict[str, Any]]:
        # PIB is mostly for news. Return empty for schemes unless we parse specific announcements
        return []
