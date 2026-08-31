# Dictionary mapping normalized diagnosis string to its details
DISEASE_INFO = {
    "rice leaf blast": {
        "display_name": "Rice Leaf Blast",
        "severity_default": "Moderate",
        "high_risk": False,
        "treatment": "Apply Tricyclazole or Propiconazole fungicide. Avoid excessive nitrogen application and keep the field weed-free."
    },
    "rice brown spot": {
        "display_name": "Rice Brown Spot",
        "severity_default": "Mild",
        "high_risk": False,
        "treatment": "Improve soil fertility (especially Nitrogen and Potassium). Apply Mancozeb or Edifenphos if severe."
    },
    "wheat rust": {
        "display_name": "Wheat Rust",
        "severity_default": "Severe",
        "high_risk": True,
        "treatment": "Apply Triazole fungicides immediately. Rust spreads quickly and can cause severe yield loss. Consider planting rust-resistant varieties next season."
    },
    "potato late blight": {
        "display_name": "Potato Late Blight",
        "severity_default": "Severe",
        "high_risk": True,
        "treatment": "Extremely contagious. Destroy infected plants immediately. Apply protective fungicides like Mancozeb before it spreads."
    },
    "healthy": {
        "display_name": "Healthy Plant",
        "severity_default": "None",
        "high_risk": False,
        "treatment": "Your crop looks healthy! Continue normal watering and fertilization practices."
    }
}

def get_disease_info(diagnosis: str) -> dict:
    """Gets static info about a disease, falling back to a generic default."""
    # Normalize diagnosis to lowercase
    normalized = diagnosis.lower().strip()
    
    # Try exact match
    if normalized in DISEASE_INFO:
        return DISEASE_INFO[normalized]
        
    # Try partial match
    for key, info in DISEASE_INFO.items():
        if key in normalized or normalized in key:
            return info
            
    # Default if not found
    return {
        "display_name": diagnosis.title(),
        "severity_default": "Moderate",
        "high_risk": False,
        "treatment": "Consult a local agricultural expert for specific treatment recommendations."
    }
