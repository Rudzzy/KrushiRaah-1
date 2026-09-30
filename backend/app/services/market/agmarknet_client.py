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
    
    # Headers to mimic a normal browser/curl request (avoids potential bot-blocking)
    HEADERS = {
        "User-Agent": "KrushiRaah/1.0",
        "Accept": "application/json",
    }
    
    def __init__(self):
        self.api_key = os.getenv("AGMARKNET_API_KEY")
        # Split timeouts: generous connect timeout, reasonable read timeout
        self.timeout = httpx.Timeout(connect=15.0, read=30.0, write=10.0, pool=10.0)
        self.max_retries = 2
        
    async def fetch_data(self, filters: Dict[str, Any] = None, offset: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """
        Fetches data from AGMARKNET API with retries and backoff.
        Forces HTTP/1.1 to avoid HTTP/2 negotiation issues with data.gov.in.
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
                # Force HTTP/1.1 — data.gov.in has issues with httpx's default HTTP/2 negotiation
                async with httpx.AsyncClient(
                    timeout=self.timeout,
                    http2=False,
                    headers=self.HEADERS,
                    follow_redirects=True,
                ) as client:
                    logger.info(f"AGMARKNET: Fetching offset={offset} limit={limit} filters={filters} (attempt {retries+1})")
                    response = await client.get(self.BASE_URL, params=params)
                    response.raise_for_status()
                    data = response.json()
                    
                    if data.get("status") == "error":
                         raise AgmarknetUnavailableError(f"API Error: {data.get('message')}")
                    
                    records = data.get("records", [])
                    logger.info(f"AGMARKNET: Got {len(records)} records (total available: {data.get('total', '?')})")
                    return records
            except (httpx.RequestError, httpx.HTTPStatusError) as e:
                retries += 1
                if retries > self.max_retries:
                    logger.error(f"AGMARKNET API failed after {self.max_retries} retries: {repr(e)}")
                    raise AgmarknetUnavailableError(f"Failed to fetch data: {repr(e)}")
                
                wait_time = 2 ** retries
                logger.warning(f"AGMARKNET API request failed, retrying in {wait_time}s: {repr(e)}")
                await asyncio.sleep(wait_time)
        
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
