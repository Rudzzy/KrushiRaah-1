import time
from typing import Dict, Any, List

class MarketCache:
    """
    In-process TTL cache keyed by the resolved filter set.
    Separately store the last-known-good full response as a fallback value.
    """
    
    def __init__(self, ttl_seconds: int = 1200): # 20 minutes default
        self.ttl_seconds = ttl_seconds
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._fallback_cache: Dict[str, List[Dict[str, Any]]] = {}
        
    def _generate_key(self, endpoint: str, filters: Dict[str, Any] = None) -> str:
        if not filters:
            return endpoint
        # Sort keys to ensure consistent cache keys
        sorted_items = sorted(filters.items())
        key_parts = [f"{k}={v}" for k, v in sorted_items if v is not None]
        return f"{endpoint}:" + "&".join(key_parts)
        
    def get(self, endpoint: str, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        key = self._generate_key(endpoint, filters)
        entry = self._cache.get(key)
        
        if entry:
            if time.time() - entry['timestamp'] < self.ttl_seconds:
                return entry['data']
            else:
                # Expired
                del self._cache[key]
                
        return None
        
    def set(self, endpoint: str, filters: Dict[str, Any] = None, data: List[Dict[str, Any]] = None):
        key = self._generate_key(endpoint, filters)
        self._cache[key] = {
            'timestamp': time.time(),
            'data': data
        }
        self._fallback_cache[key] = data # Store as fallback unconditionally
        
    def get_fallback(self, endpoint: str, filters: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        key = self._generate_key(endpoint, filters)
        return self._fallback_cache.get(key, [])

# Global instance for the application
market_cache = MarketCache()
