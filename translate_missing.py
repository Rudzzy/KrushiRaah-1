import os
import json
import urllib.request
import urllib.error
import urllib.parse
import re

def load_env(filepath):
    if not os.path.exists(filepath):
        return
    with open(filepath, 'r') as f:
        for line in f:
            if '=' in line:
                k, v = line.strip().split('=', 1)
                os.environ[k] = v

load_env("backend/.env")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    print("Error: GEMINI_API_KEY not found in backend/.env")
    exit(1)

LOCALES_DIR = r"c:\Users\Rudra\OneDrive\Desktop\Github Exclusive\KrushiRaah - Your Smart Farming Companion\src\locales"

LANG_NAMES = {
    "hi": "Hindi", "as": "Assamese", "bn": "Bengali", "brx": "Bodo", "doi": "Dogri", 
    "gu": "Gujarati", "kn": "Kannada", "ks": "Kashmiri", "kok": "Konkani", "mai": "Maithili", 
    "ml": "Malayalam", "mni": "Manipuri", "mr": "Marathi", "ne": "Nepali", "or": "Odia", 
    "pa": "Punjabi", "sa": "Sanskrit", "sat": "Santali", "sd": "Sindhi", "ta": "Tamil", 
    "te": "Telugu", "ur": "Urdu"
}

def load_json(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)

def save_json(filepath, data):
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

def call_gemini(prompt):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
    headers = {'Content-Type': 'application/json'}
    data = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }
    
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req) as response:
            result = json.loads(response.read().decode('utf-8'))
            return result['candidates'][0]['content']['parts'][0]['text']
    except Exception as e:
        print(f"Gemini API Error: {e}")
        return None

def translate_missing():
    en_path = os.path.join(LOCALES_DIR, "en.json")
    en_data = load_json(en_path)
    
    for lang_code, lang_name in LANG_NAMES.items():
        lang_path = os.path.join(LOCALES_DIR, f"{lang_code}.json")
        if not os.path.exists(lang_path):
            continue
            
        lang_data = load_json(lang_path)
        
        # Find missing keys
        missing_keys = [k for k in en_data.keys() if k not in lang_data]
        if not missing_keys:
            continue
            
        print(f"[{lang_code}] Translating {len(missing_keys)} missing keys to {lang_name}...")
        
        text_to_translate = {k: en_data[k] for k in missing_keys}
        prompt = f"""
You are a professional translator specializing in agricultural software.
Translate the following JSON object's values from English to {lang_name}.
Keep the keys EXACTLY the same.
Return ONLY valid JSON. Do not include markdown blocks or any other text.
Here is the JSON:
{json.dumps(text_to_translate, ensure_ascii=False, indent=2)}
"""
        
        result = call_gemini(prompt)
        if result:
            result = result.strip()
            if result.startswith("```json"):
                result = result[7:-3].strip()
            elif result.startswith("```"):
                result = result[3:-3].strip()
                
            try:
                translated_dict = json.loads(result)
                
                # Merge and save
                for k in missing_keys:
                    if k in translated_dict:
                        lang_data[k] = translated_dict[k]
                        
                # Reorder keys to match en.json
                ordered_data = {k: lang_data.get(k, en_data[k]) for k in en_data.keys()}
                save_json(lang_path, ordered_data)
                print(f"[{lang_code}] Successfully translated and saved.")
            except Exception as e:
                print(f"[{lang_code}] Failed to parse JSON: {e}")

if __name__ == "__main__":
    translate_missing()
