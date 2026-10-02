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
import requests

logger = logging.getLogger(__name__)

# Ensure env variables are loaded before reading them (override to pick up changes)
load_dotenv(override=True)

# Re-use the key from environment
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
CF_ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")
CF_API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")

# Map our internal language names to Cloudflare IndicTrans2 target codes
CF_LANG_MAP = {
    "Assamese": "asm_Beng", "Bengali": "ben_Beng", "Bodo": "brx_Deva", "Dogri": "doi_Deva",
    "Gujarati": "guj_Gujr", "Hindi": "hin_Deva", "Kannada": "kan_Knda", "Konkani": "gom_Deva",
    "Kashmiri": "kas_Arab", "Maithili": "mai_Deva", "Malayalam": "mal_Mlym", "Manipuri": "mni_Beng",
    "Marathi": "mar_Deva", "Nepali": "npi_Deva", "Odia": "ory_Orya", "Punjabi": "pan_Guru",
    "Sanskrit": "san_Deva", "Santali": "sat_Olck", "Sindhi": "snd_Deva", "Tamil": "tam_Taml",
    "Telugu": "tel_Telu", "Urdu": "urd_Arab"
}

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

            # Attempt Cloudflare IndicTrans2 if available and supported
            cf_target = CF_LANG_MAP.get(language)
            if CF_ACCOUNT_ID and CF_API_TOKEN and cf_target:
                try:
                    return self._translate_cf(response_data, cf_target, cache_key)
                except Exception as cf_err:
                    logger.warning(f"Cloudflare translation failed (maybe rate limited?): {cf_err}. Falling back to Gemini.")
                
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

    def _translate_cf(self, data, target_language, cache_key):
        """Translates data using Cloudflare IndicTrans2 API."""
        strings = []
        keys_to_translate = {"title", "summary", "name", "description", "benefit", "department", "diagnosis", "severity", "recommended_action", "visual_evidence"}

        def extract(obj):
            if isinstance(obj, dict):
                for k, v in obj.items():
                    if k in keys_to_translate and isinstance(v, str) and v.strip():
                        strings.append(v)
                    elif k in keys_to_translate and isinstance(v, list):
                        for item in v:
                            if isinstance(item, str) and item.strip():
                                strings.append(item)
                    else:
                        extract(v)
            elif isinstance(obj, list):
                for item in obj:
                    extract(item)

        extract(data)
        if not strings:
            return data

        url = f"https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/ai/run/@cf/ai4bharat/indictrans2-en-indic-1B"
        headers = {"Authorization": f"Bearer {CF_API_TOKEN}"}
        payload = {
            "text": strings,
            "source_language": "eng_Latn",
            "target_language": target_language
        }
        
        logger.info(f"Calling Cloudflare IndicTrans2 API for {len(strings)} strings to {target_language}...")
        res = requests.post(url, headers=headers, json=payload)
        res.raise_for_status()
        cf_response = res.json()
        
        translations = cf_response.get("result", {}).get("translations", [])
        if len(translations) != len(strings):
            logger.error(f"Cloudflare returned {len(translations)} strings, expected {len(strings)}")
            return data

        t_iter = iter(translations)
        def rebuild(obj):
            if isinstance(obj, dict):
                new_obj = {}
                for k, v in obj.items():
                    if k in keys_to_translate and isinstance(v, str) and v.strip():
                        new_obj[k] = next(t_iter)
                    elif k in keys_to_translate and isinstance(v, list):
                        new_list = []
                        for item in v:
                            if isinstance(item, str) and item.strip():
                                new_list.append(next(t_iter))
                            else:
                                new_list.append(item)
                        new_obj[k] = new_list
                    else:
                        new_obj[k] = rebuild(v)
                return new_obj
            elif isinstance(obj, list):
                return [rebuild(item) for item in obj]
            return obj

        result = rebuild(data)
        self.translation_cache[cache_key] = result
        self._save_cache()
        return result

gemini_assessor = GeminiAssessor()
