import httpx
import os
import logging
from typing import Dict, Optional, Any
from fastapi import Request

logger = logging.getLogger(__name__)

# Basic IP geolocation cache to respect rate limits
_ip_cache: Dict[str, Dict[str, str]] = {}

def get_client_ip(request: Request) -> str:
    """Extracts client IP from request, respecting X-Forwarded-For."""
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return request.client.host if request.client else "127.0.0.1"

async def resolve_location_from_ip(ip: str) -> Dict[str, str]:
    """
    Resolves {state, district, city, source} from a client IP address.
    """
    # 1. Handle localhost / dev IPs
    if ip in ["127.0.0.1", "::1", "localhost"] or ip.startswith("192.168.") or ip.startswith("10."):
        default_state = os.getenv("DEFAULT_DEV_STATE", "Gujarat")
        return {
            "state": default_state,
            "district": "",
            "city": default_state,
            "source": "dev_fallback"
        }
        
    # 2. Check Cache
    if ip in _ip_cache:
        return _ip_cache[ip]
        
    # 3. Query IP-API (No API key required for free tier, 45 requests per minute)
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            response = await client.get(f"http://ip-api.com/json/{ip}")
            response.raise_for_status()
            data = response.json()
            
            if data.get("status") == "success":
                result = {
                    "state": data.get("regionName", ""),
                    "district": data.get("city", ""), # Often maps to city/district
                    "city": data.get("city", ""),
                    "source": "ip"
                }
                _ip_cache[ip] = result
                return result
            else:
                logger.warning(f"IP-API failed for {ip}: {data.get('message')}")
                
    except Exception as e:
        logger.error(f"Error resolving IP geolocation for {ip}: {e}")
        
    # 4. Fallback on error
    return {
        "state": "",
        "district": "",
        "city": "Unknown Location",
        "source": "error"
    }
