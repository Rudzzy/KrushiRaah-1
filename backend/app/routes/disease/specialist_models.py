import logging
import numpy as np
from PIL import Image
from transformers import pipeline
import requests
import io
import os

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
            
            repo_id = model_cfg.get("repo", "unknown")
            
            if model_cfg.get("loader_type") == "plantnet_api":
                return self._predict_plantnet_api(model_cfg, pil_img)
                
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
            logger.error(f"Specialist inference failed for {model_cfg.get('repo')}: {e}")
            return {"success": False, "error": str(e)}

    def _predict_plantnet_api(self, model_cfg: dict, pil_img: Image.Image) -> dict:
        api_key = os.getenv("PLANTNET_API_KEY")
        if not api_key:
            return {"success": False, "error": "PLANTNET_API_KEY not found in environment variables."}
            
        url = f"https://my-api.plantnet.org/v2/identify/all?api-key={api_key}"
        
        # Convert PIL image to bytes
        img_byte_arr = io.BytesIO()
        pil_img.save(img_byte_arr, format='JPEG')
        img_byte_arr = img_byte_arr.getvalue()
        
        files = [
            ('images', ('image.jpg', img_byte_arr, 'image/jpeg'))
        ]
        
        try:
            logger.info("Sending image to PlantNet API...")
            response = requests.post(url, files=files)
            response.raise_for_status()
            data = response.json()
            
            if not data.get('results'):
                 return {"success": False, "error": "No results from PlantNet API"}
                 
            top_predictions = []
            for res in data['results'][:3]:
                # We format the label so it mimics our local models
                name = res['species']['scientificNameWithoutAuthor']
                if res['species'].get('commonNames'):
                     name = res['species']['commonNames'][0]
                
                # Prepend the species family so Gemini and Reconciliation can understand it 
                # (e.g., "Apple___" if possible, but PlantNet returns generic names. 
                # We will just pass the name directly, Reconciliation handles loose names well!)
                top_predictions.append({
                    "label": name,
                    "confidence": res['score']
                })
                
            return {
                "success": True,
                "top_predictions": top_predictions,
                "primary_diagnosis": top_predictions[0]["label"],
                "confidence": top_predictions[0]["confidence"],
                "model_key": "plantnet_api"
            }
        except Exception as e:
            logger.error(f"PlantNet API failed: {e}")
            return {"success": False, "error": str(e)}

specialist_router = SpecialistRouter()
