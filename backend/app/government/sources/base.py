from abc import ABC, abstractmethod
import httpx
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class BaseSourceFetcher(ABC):
    """Base class for all government data source fetchers."""
    
    def __init__(self):
        self.client = httpx.AsyncClient(timeout=30.0)
        
    @property
    @abstractmethod
    def source_name(self) -> str:
        """Name of the source (e.g. 'PIB', 'data.gov.in')"""
        pass
        
    @property
    @abstractmethod
    def source_url(self) -> str:
        """Base URL of the source"""
        pass
        
    @property
    @abstractmethod
    def source_type(self) -> str:
        """Type of source (e.g. 'RSS', 'API', 'HTML')"""
        pass

    @abstractmethod
    async def fetch_news(self) -> List[Dict[str, Any]]:
        """
        Fetch news/announcements from the source.
        Returns a list of dictionaries with keys:
        - title
        - content
        - summary
        - department
        - published_at (datetime)
        - document_url
        """
        pass
        
    @abstractmethod
    async def fetch_schemes(self) -> List[Dict[str, Any]]:
        """
        Fetch scheme data.
        Returns a list of dictionaries.
        """
        pass
        
    async def close(self):
        await self.client.aclose()
