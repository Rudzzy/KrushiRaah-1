from typing import Dict, Any

def normalize_agmarknet_record(raw: Dict[str, Any]) -> Dict[str, Any]:
    """
    Maps raw AGMARKNET fields into the new shape.
    Raw fields: state, district, market, commodity, variety, grade, arrival_date, min_price, max_price, modal_price
    New shape includes the original 3 static keys (crop, price_per_quintal, market) + additive ones.
    """
    
    crop = raw.get("commodity", "").lower()
    modal_price = raw.get("modal_price")
    
    # price_per_quintal needs to be a float for backwards compatibility if it's used in calculations,
    # but the API might return strings.
    try:
        price_per_quintal = float(modal_price) if modal_price is not None else 0.0
    except (ValueError, TypeError):
        price_per_quintal = 0.0
        
    return {
        # Required legacy fields (constraint #1)
        "crop": crop.capitalize(),
        "price_per_quintal": price_per_quintal,
        "market": raw.get("market", ""),
        
        # Additive fields
        "state": raw.get("state", ""),
        "district": raw.get("district", ""),
        "variety": raw.get("variety", ""),
        "arrival_date": raw.get("arrival_date", ""),
        "min_price": raw.get("min_price"),
        "max_price": raw.get("max_price"),
        "modal_price": modal_price
    }
