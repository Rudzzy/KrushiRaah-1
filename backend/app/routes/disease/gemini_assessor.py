import os
import json
import logging
import hashlib
from dotenv import load_dotenv
import warnings
warnings.filterwarnings("ignore", category=FutureWarning, module="google")

import google.generativeai as genai
from PIL import Image
import io
import numpy as np

logger = logging.getLogger(__name__)

# Ensure env variables are loaded before reading them (override to pick up changes)
load_dotenv(override=True)

# Re-use the key from environment
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
print(f"DEBUG [GeminiAssessor]: Loaded API Key starting with: {GEMINI_API_KEY[:5] if GEMINI_API_KEY else 'NONE'}")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

class GeminiAssessor:
    def __init__(self):
        # We enforce JSON output
        model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        self.model = genai.GenerativeModel(model_name)
        
        self.cache_file = os.path.join(os.path.dirname(__file__), "translation_cache.json")
        self.translation_cache = {}
        if os.path.exists(self.cache_file):
            try:
                with open(self.cache_file, 'r', encoding='utf-8') as f:
                    self.translation_cache = json.load(f)
            except Exception:
                pass

    def _save_cache(self):
        try:
            with open(self.cache_file, 'w', encoding='utf-8') as f:
                json.dump(self.translation_cache, f, ensure_ascii=False)
        except Exception:
            pass

    def assess_disease(self, img_array: np.ndarray) -> dict:
        """
        Sends the raw image to Gemini for independent disease assessment.
        Returns a dict matching the structured JSON schema.
        """
        try:
            # Convert numpy array to PIL Image and then to bytes
            pil_img = Image.fromarray(img_array)
            img_byte_arr = io.BytesIO()
            pil_img.save(img_byte_arr, format='JPEG')
            img_bytes = img_byte_arr.getvalue()

            prompt = """
            You are an expert agricultural plant pathologist. 
            Analyze the provided image of a plant leaf and identify any diseases.
            
            Return ONLY a valid JSON object matching this schema exactly:
            {
              "crop": "string (the name of the crop/plant, lowercase)",
              "diagnosis": "string (the name of the disease, e.g. 'Rice Leaf Blast', or 'Healthy')",
              "certainty": "string (must be 'high', 'medium', or 'low')",
              "visual_evidence": ["string", "string"] (2-4 short descriptive phrases of what you see),
              "needs_expert": boolean (true if highly ambiguous or critical)
            }
            """

            image_part = {
                "mime_type": "image/jpeg",
                "data": img_bytes
            }

            response = self.model.generate_content(
                [prompt, image_part],
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json",
                )
            )
            
            result = json.loads(response.text)
            return {
                "success": True,
                "assessment": result
            }

        except Exception as e:
            logger.error(f"Gemini assessment failed: {e}", exc_info=True)
            print(f"CRITICAL GEMINI ERROR: {e}")
            return {"success": False, "error": str(e)}

    def translate_response(self, response_data, language: str):
        """Translates the text fields of the response data to the target language."""
        try:
            payload_str = json.dumps(response_data, ensure_ascii=False, sort_keys=True)
            cache_key = f"{language}_{hashlib.md5(payload_str.encode('utf-8')).hexdigest()}"
            
            if cache_key in self.translation_cache:
                logger.info(f"Serving {language} translation from cache!")
                cached = self.translation_cache[cache_key]
                if isinstance(cached, dict) and isinstance(response_data, dict):
                    for k, v in cached.items():
                        response_data[k] = v
                    return response_data
                elif isinstance(cached, list):
                    return cached
                return cached
                
            prompt = f"""
            You are a professional agricultural translator. 
            Translate the text values in the following JSON into the '{language}' language.
            Maintain the exact JSON structure and keys. Only translate the text values.
            If a value is a list of strings, translate each string.
            
            Return ONLY a valid JSON object.
            
            JSON to translate:
            {json.dumps(response_data, ensure_ascii=False)}
            """

            response = self.model.generate_content(
                prompt,
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json",
                )
            )
            
            result = json.loads(response.text)
            
            if isinstance(result, dict) and isinstance(response_data, dict):
                for k, v in result.items():
                    response_data[k] = v
                self.translation_cache[cache_key] = result
                self._save_cache()
                return response_data
            elif isinstance(result, list):
                self.translation_cache[cache_key] = result
                self._save_cache()
                return result
                
            self.translation_cache[cache_key] = result
            self._save_cache()
            return result
            
        except Exception as e:
            logger.error(f"Gemini translation failed: {e}", exc_info=True)
            # Fallback to English if translation fails
            return response_data

gemini_assessor = GeminiAssessor()
