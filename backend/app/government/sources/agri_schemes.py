from datetime import datetime
from bs4 import BeautifulSoup
from .base import BaseSourceFetcher
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class AgriSchemeFetcher(BaseSourceFetcher):
    """Fetches agriculture schemes."""
    
    @property
    def source_name(self) -> str:
        return "National Agriculture Schemes"
        
    @property
    def source_url(self) -> str:
        return "https://agricoop.gov.in"
        
    @property
    def source_type(self) -> str:
        return "WebScraper"

    async def fetch_news(self) -> List[Dict[str, Any]]:
        # This fetcher is only for schemes, so it returns empty news.
        return []
        
    async def fetch_schemes(self) -> List[Dict[str, Any]]:
        """
        Dynamically scrapes the live Wikipedia registry of Indian Government schemes.
        It filters out everything except Agricultural/Farmers Welfare schemes and parses the live data.
        """
        logger.info("Fetching real live schemes from Wikipedia database...")
        schemes = []
        
        url = "https://en.wikipedia.org/wiki/List_of_government_schemes_in_India"
        try:
            response = await self.client.get(url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, "html.parser")
            
            # Find the main tables
            for table in soup.find_all('table', class_='wikitable'):
                # Skip the header row
                for row in table.find_all('tr')[1:]:
                    cols = row.find_all(['td', 'th'])
                    if len(cols) >= 6:
                        name = cols[0].text.strip().split('[')[0].strip() # Remove citation links like [1]
                        ministry = cols[2].text.strip()
                        year_str = cols[3].text.strip()
                        sector = cols[4].text.strip()
                        summary = cols[5].text.strip().split('[')[0].strip()
                        
                        # Filter only for Agriculture and Farmers Welfare
                        if 'Agriculture' in sector or 'MoA' in ministry:
                            # Parse year
                            try:
                                year = int(year_str[:4])
                                start_date = datetime(year, 1, 1)
                            except ValueError:
                                start_date = datetime.now()
                                
                            schemes.append({
                                "name": name,
                                "description": summary,
                                "department": ministry if len(ministry) > 3 else "Ministry of Agriculture",
                                "state": "All India",
                                "benefit": "See official details",
                                "application_url": "https://agricoop.gov.in/",
                                "official_source_url": "https://en.wikipedia.org/wiki/List_of_government_schemes_in_India",
                                "start_date": start_date,
                                "status": "active"
                            })
                            
        except Exception as e:
            logger.error(f"Failed to scrape schemes: {e}")
            
        return schemes
