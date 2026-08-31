import cv2
import numpy as np
from pathlib import Path
from ultralytics import YOLO
import logging

logger = logging.getLogger(__name__)

class FoduuDetector:
    def __init__(self):
        self.model = None

    def load_model(self, model_dir: str):
        if self.model is None:
            weights_path = Path(model_dir) / "best.pt"
            if not weights_path.exists():
                # Some repos might have it directly in the folder
                weights_path = next(Path(model_dir).glob("*.pt"), None)
            
            if not weights_path:
                raise FileNotFoundError(f"YOLO weights not found in {model_dir}")
                
            self.model = YOLO(str(weights_path))

    def check_quality(self, img_array: np.ndarray) -> tuple[bool, str | None]:
        """Checks for blurry, too dark, or too bright images."""
        # Convert to grayscale
        gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        
        # Blur detection (Laplacian variance)
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        if laplacian_var < 50.0:  # Threshold
            return False, "blurry"
            
        # Exposure detection
        mean_brightness = np.mean(gray)
        if mean_brightness < 30:
            return False, "too_dark"
        elif mean_brightness > 230:
            return False, "too_bright"
            
        return True, None

    def detect_leaves(self, img_array: np.ndarray, model_dir: str) -> dict:
        """
        Runs YOLO to find leaves.
        Returns dict with status and candidates.
        status: "no_detection", "auto", "needs_selection"
        """
        try:
            self.load_model(model_dir)
        except Exception as e:
            logger.error(f"FODUU load failed: {e}")
            return {"status": "no_detection", "candidates": []}
            
        # Run inference
        results = self.model(img_array, conf=0.25)
        
        candidates = []
        for i, box in enumerate(results[0].boxes):
            cls_id = int(box.cls[0].item())
            class_name = self.model.names[cls_id].lower()
            conf = float(box.conf[0].item())
            
            # Bounding box coordinates
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            
            # Skip weeds
            if "weed" in class_name:
                continue
                
            candidates.append({
                "index": i,
                "species": class_name,
                "confidence": conf,
                "bbox": [int(x1), int(y1), int(x2), int(y2)]
            })
            
        if not candidates:
            return {"status": "no_detection", "candidates": []}
            
        # Check if multiple unique species detected
        unique_species = set(c["species"] for c in candidates)
        if len(unique_species) > 1:
            # Sort by confidence
            candidates.sort(key=lambda x: x["confidence"], reverse=True)
            return {"status": "needs_selection", "candidates": candidates}
            
        # Just one species (even if multiple leaves), auto-select highest confidence
        candidates.sort(key=lambda x: x["confidence"], reverse=True)
        return {"status": "auto", "candidates": [candidates[0]]}

foduu_detector = FoduuDetector()
