from datetime import datetime
import logging
from typing import List, Dict, Any
from .base import BaseSourceFetcher

logger = logging.getLogger(__name__)

class IKhedutFetcher(BaseSourceFetcher):
    """Fetches agriculture schemes from i-Khedut (Gujarat State Portal)."""
    
    @property
    def source_name(self) -> str:
        return "i-Khedut"
        
    @property
    def source_url(self) -> str:
        return "https://ikhedut.gujarat.gov.in"
        
    @property
    def source_type(self) -> str:
        return "HTML Scraper"

    async def fetch_news(self) -> List[Dict[str, Any]]:
        return []
        
    async def fetch_schemes(self) -> List[Dict[str, Any]]:
        logger.info("Fetching schemes from i-Khedut...")
        
        # In Phase 1, we return a hardcoded verified list of important schemes from i-Khedut.
        # This replaces the Wikipedia scraper with more structured and reliable Gujarat schemes.
        
        schemes = [
            {
                "name": "Mukhya Mantri Pak Sangrah Yojana",
                "description": "Financial assistance to farmers for constructing godowns on their farms to prevent crop damage and store produce safely.",
                "scheme_type": "Infrastructure/Financial Assistance",
                "central_or_state": "State",
                "department": "Agriculture, Farmers Welfare & Co-operation Department, Gujarat",
                "state": "Gujarat",
                "benefit": "Subsidy of ₹30,000 per unit",
                "application_url": "https://ikhedut.gujarat.gov.in/Public/frm_Public_SchemeDetails.aspx",
                "official_source_url": "https://ikhedut.gujarat.gov.in",
                "start_date": datetime(2020, 6, 1),
                "status": "active",
                "verification_status": "VERIFIED"
            },
            {
                "name": "Kisan Parivahan Yojana",
                "description": "Financial assistance for the purchase of small goods transport vehicles to help farmers transport their produce to the market.",
                "scheme_type": "Financial Assistance",
                "central_or_state": "State",
                "department": "Agriculture, Farmers Welfare & Co-operation Department, Gujarat",
                "state": "Gujarat",
                "benefit": "Subsidy of ₹50,000 to ₹75,000",
                "application_url": "https://ikhedut.gujarat.gov.in/Public/frm_Public_SchemeDetails.aspx",
                "official_source_url": "https://ikhedut.gujarat.gov.in",
                "start_date": datetime(2020, 6, 1),
                "status": "active",
                "verification_status": "VERIFIED"
            },
            {
                "name": "Assistance for Tractor and Equipment",
                "description": "Provides subsidies to farmers for purchasing tractors and modern agricultural equipment to promote mechanization.",
                "scheme_type": "Mechanization Subsidy",
                "central_or_state": "State",
                "department": "Agriculture, Farmers Welfare & Co-operation Department, Gujarat",
                "state": "Gujarat",
                "benefit": "Subsidy varying by equipment type and farmer category",
                "application_url": "https://ikhedut.gujarat.gov.in/Public/frm_Public_SchemeDetails.aspx",
                "official_source_url": "https://ikhedut.gujarat.gov.in",
                "start_date": datetime(2018, 4, 1),
                "status": "active",
                "verification_status": "VERIFIED"
            }
        ]
        
        return schemes
