import logging
import numpy as np
from PIL import Image
from transformers import pipeline

logger = logging.getLogger(__name__)

class SpecialistRouter:
    def __init__(self):
        self.loaded_pipelines = {}

    def get_best_model(self, species: str, registry: list) -> dict | None:
        """Finds the highest priority specialist for the given species."""
        eligible = []
        for model in registry:
            if model.get("role") != "specialist":
                continue
            if not model.get("enabled") or model.get("status") != "active":
                continue
            if species.lower() in [s.lower() for s in model.get("handles_species", [])]:
                eligible.append(model)
                
        if not eligible:
            return None
            
        # Sort by priority descending
        eligible.sort(key=lambda x: x.get("priority", 0), reverse=True)
        return eligible[0]

    def predict(self, model_cfg: dict, img_array: np.ndarray, bbox: list = None) -> dict:
        """
        Crops image to bbox (if provided), runs the specialist model, 
        and returns top predictions.
        """
        try:
            # Crop image if bbox provided
            if bbox:
                x1, y1, x2, y2 = bbox
                cropped = img_array[y1:y2, x1:x2]
            else:
                cropped = img_array
                
            pil_img = Image.fromarray(cropped)
            
            repo_id = model_cfg["repo"]
            local_path = model_cfg.get("local_path")
            
            if not local_path:
                raise ValueError("Model local_path is None (not downloaded?)")
                
            # Load pipeline if not cached
            if repo_id not in self.loaded_pipelines:
                logger.info(f"Loading specialist model pipeline from {local_path}...")
                self.loaded_pipelines[repo_id] = pipeline(
                    "image-classification", 
                    model=local_path, 
                    device="cpu"  # Keep CPU for standard deployment
                )
                
            # Run inference
            pipe = self.loaded_pipelines[repo_id]
            results = pipe(pil_img, top_k=3)
            
            # Format results
            top_predictions = [
                {"label": res["label"], "confidence": res["score"]}
                for res in results
            ]
            
            return {
                "success": True,
                "top_predictions": top_predictions,
                "primary_diagnosis": top_predictions[0]["label"],
                "confidence": top_predictions[0]["confidence"],
                "model_key": repo_id
            }
            
        except Exception as e:
            logger.error(f"Specialist inference failed for {model_cfg['repo']}: {e}")
            return {"success": False, "error": str(e)}

specialist_router = SpecialistRouter()
