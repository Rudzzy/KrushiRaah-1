import os
import httpx
import asyncio
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

class AgmarknetUnavailableError(Exception):
    """Raised when the AGMARKNET API is down or returns an error."""
    pass

class AgmarknetClient:
    BASE_URL = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070"
    
    def __init__(self):
        self.api_key = os.getenv("AGMARKNET_API_KEY")
        self.timeout = 5.0 # Fail fast if API is hanging
        self.max_retries = 0 # No retries to avoid long UI hanging
        
    async def fetch_data(self, filters: Dict[str, Any] = None, offset: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """
        Fetches data from AGMARKNET API with retries and backoff.
        """
        if not self.api_key:
            logger.warning("AGMARKNET_API_KEY is missing. Returning empty data.")
            return []
            
        params = {
            "api-key": self.api_key,
            "format": "json",
            "offset": offset,
            "limit": limit
        }
        
        if filters:
            for k, v in filters.items():
                if v:
                    params[f"filters[{k}]"] = v
                    
        retries = 0
        while retries <= self.max_retries:
            try:
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    response = await client.get(self.BASE_URL, params=params)
                    response.raise_for_status()
                    data = response.json()
                    
                    if data.get("status") == "error":
                         raise AgmarknetUnavailableError(f"API Error: {data.get('message')}")
                         
                    return data.get("records", [])
            except (httpx.RequestError, httpx.HTTPStatusError) as e:
                retries += 1
                if retries > self.max_retries:
                    logger.error(f"AGMARKNET API failed after {self.max_retries} retries: {repr(e)}")
                    raise AgmarknetUnavailableError(f"Failed to fetch data: {repr(e)}")
                
                logger.warning(f"AGMARKNET API request failed, retrying in {2**retries}s: {repr(e)}")
                await asyncio.sleep(2 ** retries) # Exponential backoff
        
        return []
        
    async def fetch_all(self, filters: Dict[str, Any] = None, max_records: int = 1000) -> List[Dict[str, Any]]:
        """
        Loops and aggregates pages if more are requested.
        """
        all_records = []
        offset = 0
        limit = 100
        
        while offset < max_records:
            records = await self.fetch_data(filters=filters, offset=offset, limit=limit)
            if not records:
                break
            
            all_records.extend(records)
            if len(records) < limit:
                break # Reached the end
                
            offset += limit
            
        return all_records
