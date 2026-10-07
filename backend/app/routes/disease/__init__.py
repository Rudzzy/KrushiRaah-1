import cv2
import numpy as np
import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, File, UploadFile, Form, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session as DBSession
import logging
import os

# --- Setup Logging ---
log_dir = "logs"
os.makedirs(log_dir, exist_ok=True)
logger = logging.getLogger("disease_pipeline")
logger.setLevel(logging.INFO)
if not logger.handlers:
    # Console handler
    ch = logging.StreamHandler()
    ch.setLevel(logging.INFO)
    # File handler
    fh = logging.FileHandler(os.path.join(log_dir, "disease_pipeline.log"))
    fh.setLevel(logging.INFO)
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    ch.setFormatter(formatter)
    fh.setFormatter(formatter)
    logger.addHandler(ch)
    logger.addHandler(fh)

from app.database import get_db
from app.models import DiseaseDetectionLog, Session as SessionModel, User

from app.routes.disease.model_manager import model_manager
from app.routes.disease.foduu_detector import foduu_detector
from app.routes.disease.specialist_models import specialist_router
from app.routes.disease.gemini_assessor import gemini_assessor
from app.routes.disease.reconcile import compute_final_result
from app.routes.disease.disease_info import get_disease_info
from pydantic import BaseModel

LANGUAGE_MAP = {
    "hi": "Hindi", "en": "English", "as": "Assamese", "bn": "Bengali",
    "brx": "Bodo", "doi": "Dogri", "gu": "Gujarati", "kn": "Kannada",
    "ks": "Kashmiri", "kok": "Konkani", "mai": "Maithili", "ml": "Malayalam",
    "mni": "Manipuri", "mr": "Marathi", "ne": "Nepali", "or": "Odia",
    "pa": "Punjabi", "sa": "Sanskrit", "sat": "Santali", "sd": "Sindhi",
    "ta": "Tamil", "te": "Telugu", "ur": "Urdu"
}

router = APIRouter()
_bearer = HTTPBearer(auto_error=False)

# Make sure models are loaded (eager)
model_manager.initialize_eager_models()

def _resolve_user(creds, db: DBSession):
    """Optionally resolve bearer token to User."""
    if creds is None:
        return None
    sess = db.query(SessionModel).filter(SessionModel.token == creds.credentials).first()
    if sess is None:
        return None
    return db.query(User).filter(User.id == sess.user_id).first()

@router.post("/predict")
async def predict_disease(
    file: UploadFile = File(...),
    selected_leaf_index: int = Form(None),
    language: str = Form("en"),
    creds: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: DBSession = Depends(get_db),
):
    logger.info("--- New Disease Prediction Request ---")
    logger.info(f"Target language: {language}")

    # 1. Read Image
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img_array = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    # Convert BGR (OpenCV) to RGB (PIL/YOLO/etc)
    img_array = cv2.cvtColor(img_array, cv2.COLOR_BGR2RGB)

    # 2. Quality Check
    passed, reason = foduu_detector.check_quality(img_array)
    if not passed:
        logger.warning(f"Image quality rejected. Reason: {reason}")
        return {"status": "quality_rejected", "reason": reason}

    # Upload to cloudinary in background or synchronously for logging
    image_url = ""
    try:
        response = cloudinary.uploader.upload(contents, folder="disease_scans", resource_type="image")
        image_url = response.get("secure_url", "")
    except:
        pass

    # 3. Leaf Detection (Stage 2)
    # Get YOLO path
    yolo_cfg = next((m for m in model_manager.get_registry() if m["role"] == "detector"), None)
    if not yolo_cfg:
        raise HTTPException(status_code=500, detail="Detector model not found in registry")
        
    yolo_path = yolo_cfg.get("local_path")
    if not yolo_path:
        yolo_path = model_manager.get_model_path(yolo_cfg["repo"])
        
    detect_res = foduu_detector.detect_leaves(img_array, yolo_path) if yolo_path else {"status": "no_detection", "candidates": []}
    logger.info(f"Leaf detection finished. Status: {detect_res['status']}, Candidates: {len(detect_res['candidates'])}")

    # Needs selection?
    if detect_res["status"] == "needs_selection" and selected_leaf_index is None:
        return {
            "status": "needs_selection",
            "detection_id": 123, # Mock detection ID since we don't save intermediate state yet
            "candidates": detect_res["candidates"]
        }

    target_candidate = None
    if detect_res["status"] == "auto":
        target_candidate = detect_res["candidates"][0]
    elif detect_res["status"] == "needs_selection" and selected_leaf_index is not None:
        target_candidate = next((c for c in detect_res["candidates"] if c["index"] == selected_leaf_index), None)

    # 4. Specialist (Stage 3)
    spec_result = None
    bbox = None
    species = "unknown"
    if target_candidate:
        species = target_candidate["species"]
        bbox = target_candidate["bbox"]
        
        spec_cfg = specialist_router.get_best_model(species, model_manager.get_registry())
        if spec_cfg:
            # Ensure downloaded
            model_manager.get_model_path(spec_cfg["repo"])
            if spec_cfg.get("local_path"):
                spec_result = specialist_router.predict(spec_cfg, img_array, bbox)
                
        logger.info(f"Specialist model check for '{species}'. Success: {bool(spec_result and spec_result.get('success'))}")

    # 5. Gemini (Stage 4)
    gem_result = None
    high_conf_min = spec_cfg["high_confidence_min"] if (target_candidate and 'spec_cfg' in locals() and spec_cfg) else 0.8
    spec_conf = spec_result.get("confidence", 0) if spec_result and spec_result.get("success") else 0
    
    if spec_conf < high_conf_min:
        logger.info(f"Specialist confidence ({spec_conf:.2f}) < threshold ({high_conf_min}). Falling back to Gemini.")
        # Give gemini cropped if bbox, else full
        target_img = img_array
        if bbox:
            x1, y1, x2, y2 = bbox
            target_img = img_array[y1:y2, x1:x2]
        gem_result = gemini_assessor.assess_disease(target_img)
        logger.info(f"Gemini assessment finished. Success: {bool(gem_result and gem_result.get('success'))}")

    # 6. Reconcile
    final_res = compute_final_result(spec_result, gem_result, get_disease_info, high_conf_min)
    logger.info(f"Reconciliation complete. Final Diagnosis: {final_res['diagnosis']} | Band: {final_res['confidence_band']}")
    
    # 7. Log
    user = _resolve_user(creds, db)
    if user:
        try:
            log = DiseaseDetectionLog(
                user_id=user.id,
                crop_name=species,
                disease_name=final_res["diagnosis"],
                confidence_band=final_res["confidence_band"],
                treatment=final_res["treatment"],
                image_url=image_url
            )
            db.add(log)
            db.commit()
            logger.info(f"Saved DiseaseDetectionLog for user {user.id}.")
        except Exception as e:
            logger.error(f"Failed to save DiseaseDetectionLog to database: {str(e)}")

    # Prepare response
    top_preds = spec_result.get("top_predictions", []) if spec_result and spec_result.get("success") else []
    visual_ev = gem_result.get("assessment", {}).get("visual_evidence", []) if gem_result and gem_result.get("success") else []
    
    response_data = {
        "status": "complete",
        "detection_id": 123,
        "diagnosis": final_res["diagnosis"],
        "crop": species,
        "confidence_band": final_res["confidence_band"],
        "prediction_source": "specialist" if spec_conf >= high_conf_min else ("gemini" if not spec_result else "ensemble"),
        "visual_evidence": visual_ev,
        "top_predictions": top_preds,
        "severity": final_res.get("severity", "Unknown"),
        "recommended_action": final_res.get("treatment", "No treatment available. Please consult an expert."),
        "expert_recommended": final_res.get("expert_recommended", True),
        "agreement_status": final_res.get("agreement_status", "unknown")
    }

    if language and language != "en":
        translatable = {
            "diagnosis": response_data["diagnosis"],
            "severity": response_data["severity"],
            "recommended_action": response_data["recommended_action"],
            "visual_evidence": response_data["visual_evidence"]
        }
        full_lang_name = LANGUAGE_MAP.get(language, language)
        translated = gemini_assessor.translate_response(translatable, full_lang_name)
        response_data.update(translated)
        logger.info(f"Response translated to {full_lang_name}.")

    logger.info("--- Disease Prediction Complete ---\n")
    return response_data

class TranslateRequest(BaseModel):
    data: dict
    target_language: str

@router.post("/translate")
async def translate_prediction(req: TranslateRequest):
    if not req.target_language:
        return req.data
        
    translatable = {
        "diagnosis": req.data.get("diagnosis", ""),
        "severity": req.data.get("severity", ""),
        "recommended_action": req.data.get("recommended_action", ""),
        "visual_evidence": req.data.get("visual_evidence", [])
    }
    
    full_lang_name = LANGUAGE_MAP.get(req.target_language, req.target_language)
    translated = gemini_assessor.translate_response(translatable, full_lang_name)
    
    result_data = dict(req.data)
    result_data.update(translated)
    
    return result_data
