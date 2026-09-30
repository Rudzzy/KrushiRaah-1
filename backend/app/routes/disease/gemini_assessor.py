import os
import json
import logging
from dotenv import load_dotenv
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

gemini_assessor = GeminiAssessor()
