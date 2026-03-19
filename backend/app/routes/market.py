from fastapi import APIRouter

router = APIRouter()

MARKET_DATA = [
    {"crop": "Wheat", "price_per_quintal": 2200, "market": "Delhi"},
    {"crop": "Rice", "price_per_quintal": 3100, "market": "Punjab"},
    {"crop": "Maize", "price_per_quintal": 1800, "market": "Bihar"},
    {"crop": "Cotton", "price_per_quintal": 5500, "market": "Gujarat"},
    {"crop": "Sugarcane", "price_per_quintal": 3500, "market": "Uttar Pradesh"},
    {"crop": "Soybean", "price_per_quintal": 4200, "market": "Madhya Pradesh"},
    {"crop": "Groundnut", "price_per_quintal": 5000, "market": "Rajasthan"},
    {"crop": "Tomato", "price_per_quintal": 1500, "market": "Karnataka"},
]


@router.get("/prices")
def get_prices():
    return MARKET_DATA
