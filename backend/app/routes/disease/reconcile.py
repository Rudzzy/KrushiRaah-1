def compute_final_result(
    specialist_result: dict | None,
    gemini_result: dict | None,
    disease_info: dict,
    high_confidence_min: float
) -> dict:
    """
    Implements the reconciliation logic from the specification (Table 13.4 Stage 5).
    """
    
    # Defaults
    diagnosis = "Unknown"
    confidence_band = "gray"
    agreement_status = "unknown"
    expert_recommended = False
    
    has_specialist = specialist_result is not None and specialist_result.get("success")
    has_gemini = gemini_result is not None and gemini_result.get("success")
    
    if not has_specialist and not has_gemini:
        return {
            "diagnosis": "Analysis Failed",
            "confidence_band": "gray",
            "expert_recommended": True,
            "agreement_status": "both_failed",
            "severity": "Unknown",
            "treatment": "Unable to determine treatment due to analysis failure. Please consult an expert."
        }
        
    spec_diag = specialist_result.get("primary_diagnosis", "").lower() if has_specialist else ""
    spec_conf = specialist_result.get("confidence", 0.0) if has_specialist else 0.0
    
    gem_diag = gemini_result["assessment"].get("diagnosis", "").lower() if has_gemini else ""
    gem_certainty = gemini_result["assessment"].get("certainty", "low") if has_gemini else "low"
    gem_needs_expert = gemini_result["assessment"].get("needs_expert", False) if has_gemini else False
    
    # Case A: No specialist ran
    if not has_specialist:
        diagnosis = gemini_result["assessment"].get("diagnosis", "Unknown")
        confidence_band = "gray"
        expert_recommended = gem_certainty in ["medium", "low"] or gem_needs_expert
        agreement_status = "gemini_only"
        
    # Case B: Specialist highly confident
    elif spec_conf >= high_confidence_min:
        diagnosis = specialist_result["primary_diagnosis"]
        confidence_band = "green"
        expert_recommended = False
        agreement_status = "specialist_confident"
        
    # Specialist not highly confident -> look at Gemini
    else:
        # Check if they agree on the core disease name
        # Simplified string matching for agreement
        agree = False
        if has_gemini and spec_diag and gem_diag:
            if spec_diag in gem_diag or gem_diag in spec_diag:
                agree = True
                
        # Case C: Agree
        if agree:
            diagnosis = specialist_result["primary_diagnosis"]
            confidence_band = "yellow"
            expert_recommended = False
            agreement_status = "agreed_low_conf"
            
        # Case D: Disagree
        elif has_gemini and not agree:
            diagnosis = specialist_result["primary_diagnosis"] # Fallback to specialist
            confidence_band = "gray"
            expert_recommended = True
            agreement_status = "disagreement"
            
        # Case E: No Gemini result
        elif not has_gemini:
            diagnosis = specialist_result["primary_diagnosis"]
            confidence_band = "gray"
            expert_recommended = True
            agreement_status = "specialist_only_low_conf"

    # Overlay static disease info rules (e.g. high_risk forces expert)
    info = disease_info(diagnosis)
    if info.get("high_risk", False):
        expert_recommended = True
        
    return {
        "diagnosis": diagnosis,
        "confidence_band": confidence_band,
        "expert_recommended": expert_recommended,
        "agreement_status": agreement_status,
        "severity": info.get("severity_default", "Moderate"),
        "treatment": info.get("treatment", "")
    }
