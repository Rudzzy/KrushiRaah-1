import json
import os
import re
from deep_translator import GoogleTranslator
import time

LOCALE_DIR = r"c:\Users\Rudra\OneDrive\Desktop\Github Exclusive\KrushiRaah - Your Smart Farming Companion\src\locales"

LANG_CODE_MAP = {
    "as": "as",
    "bn": "bn",
    "doi": "doi",
    "gu": "gu",
    "hi": "hi",
    "kn": "kn",
    "kok": "gom",
    "mai": "mai",
    "ml": "ml",
    "mni": "mni-Mtei",
    "mr": "mr",
    "ne": "ne",
    "or": "or",
    "pa": "pa",
    "sa": "sa",
    "sd": "sd",
    "ta": "ta",
    "te": "te",
    "ur": "ur",
}

EXPERT_LITERAL = {
    "hi": "एक्सपर्ट",
    "gu": "એક્સપર્ટ",
    "mr": "एक्सपर्ट",
    "ta": "எக்ஸ்பர்ட்",
    "te": "ఎక్స్‌పర్ట్",
    "kn": "ಎಕ್ಸ್‌ಪರ್ಟ್",
    "ml": "എക്സ്പർട്ട്",
    "bn": "এক্সপার্ট",
    "pa": "ਐਕਸਪਰਟ",
    "ur": "ایکسپرٹ",
    "as": "এক্সপাৰ্ট",
    "doi": "एक्सपर्ट",
    "kok": "एक्सपर्ट",
    "mai": "एक्सपर्ट",
    "mni": "ꯑꯦꯛꯁꯄꯔꯠ",
    "ne": "एक्सपर्ट",
    "or": "ଏକ୍ସପର୍ଟ",
    "sa": "एक्स्पर्ट",
    "sd": "ايڪسپرٽ",
    "brx": "एक्सपर्ट",
    "ks": "اؠکسپَرٹ",
    "sat": "ᱮᱠᱥᱯᱟᱨᱴ"
}

KEYS_TO_TRANSLATE = [
    "nav.expert",
    "feature.expert.title",
    "feature.expert.desc",
    "expert.title",
    "expert.subtitle",
    "expert.step1Title",
    "expert.step1Desc",
    "expert.step2Title",
    "expert.step2Desc",
    "expert.step3Title",
    "expert.step3Desc",
    "expert.step4Title",
    "expert.step4Desc",
    "expert.problemType.crop",
    "expert.problemType.disease",
    "expert.problemType.fertilizer",
    "expert.problemType.soil",
    "expert.problemType.seeds",
    "expert.problemType.market",
    "expert.uploadImage",
    "expert.uploadFailed",
    "expert.descriptionPlaceholder",
    "expert.recording",
    "expert.voiceInput",
    "expert.noExperts",
    "expert.selectExpertRequired",
    "expert.skip",
    "expert.next",
    "expert.send",
    "expert.sent"
]

MANUAL_TRANSLATIONS = {
    "brx": {
        "nav.expert": "एक्सपर्ट मदद",
        "feature.expert.title": "एक्सपर्ट जों मोगामोगि जा",
        "feature.expert.desc": "नोजोर गोनां सुबुरुननि थाखाय WhatsApp नि गेजेरजों आबादनि एक्सपर्ट फोरजों सोमोन्दो ला।",
        "expert.title": "एक्सपर्ट जों मोगामोगि जा",
        "expert.subtitle": "थाखो गोनां आबादनि एक्सपर्ट फोरनिफ्राय मदद ला",
        "expert.step1Title": "जेंनानि रोखोम",
        "expert.step1Desc": "नोंथाङा मा रोखोमनि जेंना मोगामोगि जादों?",
        "expert.step2Title": "सावगारि लागा फा",
        "expert.step2Desc": "नोंथांनि फसल एबा जेंनानि सावगारि आपलोड खालाम (गोसो जायोब्ला)",
        "expert.step3Title": "बेखेवनाय",
        "expert.step3Desc": "नोंथांनि जेंनाखौ गुवारै बेखेव - टाइप खालाम एबा राव बाहाय",
        "expert.step4Title": "एक्सपर्ट सायख",
        "expert.step4Desc": "सोमोन्दो लानो थाखाय एक्सपर्ट सायख",
        "expert.problemType.crop": "फसल",
        "expert.problemType.disease": "बेराम",
        "expert.problemType.fertilizer": "सार",
        "expert.problemType.soil": "हा",
        "expert.problemType.seeds": "बेगर",
        "expert.problemType.market": "बाजार",
        "expert.uploadImage": "सावगारि आपलोड खालामनो क्लिक खालाम",
        "expert.uploadFailed": "सावगारि आपलोड खालामनाया जाथियाखै। नोंथाङा अराय आगैयावनो थागोन।",
        "expert.descriptionPlaceholder": "नोंथांनि आबादनि जेंनाखौ बेयाव बेखेव...",
        "expert.recording": "खोनासं गासिनो... दा बुं",
        "expert.voiceInput": "गोमथाय इनपुट",
        "expert.noExperts": "बे थाखोनि थाखाय जेबो एक्सपर्ट मोनोखै।",
        "expert.selectExpertRequired": "सिगां थांनो थाखाय अननानै एक्सपर्ट सायख",
        "expert.skip": "गारनो",
        "expert.next": "उननि",
        "expert.send": "WhatsApp नि गेजेरजों दैथाय",
        "expert.sent": "WhatsApp आव थांगासिनो..."
    },
    "sat": {
        "nav.expert": "ᱮᱠᱥᱯᱟᱨᱴ ᱜᱚᱲᱚ",
        "feature.expert.title": "ᱮᱠᱥᱯᱟᱨᱴ ᱥᱟᱶ ᱡᱚᱜᱟᱡᱚᱜᱽ ᱢᱮ",
        "feature.expert.desc": "ᱟᱢᱟᱜ ᱫᱟᱨᱠᱟᱨ ᱞᱮᱠᱟᱛᱮ WhatsApp ᱛᱮ ᱪᱟᱥ ᱮᱠᱥᱯᱟᱨᱴ ᱠᱚ ᱥᱟᱶ ᱡᱚᱜᱟᱡᱚᱜᱽ ᱢᱮ᱾",
        "expert.title": "ᱮᱠᱥᱯᱟᱨᱴ ᱥᱟᱶ ᱡᱚᱜᱟᱡᱚᱜᱽ ᱢᱮ",
        "expert.subtitle": "ᱵᱷᱟᱹᱜᱤ ᱪᱟᱥ ᱮᱠᱥᱯᱟᱨᱴ ᱠᱷᱚᱱ ᱜᱚᱲᱚ ᱧᱟᱢ ᱢᱮ",
        "expert.step1Title": "ᱮᱴᱠᱮᱴᱚᱬᱮ ᱨᱮᱭᱟᱜ ᱯᱨᱚᱠᱟᱨ",
        "expert.step1Desc": "ᱟᱢ ᱪᱮᱫ ᱞᱮᱠᱟᱱ ᱮᱴᱠᱮᱴᱚᱬᱮᱢ ᱧᱟᱢᱮᱫᱟ?",
        "expert.step2Title": "ᱪᱤᱛᱟᱹᱨ ᱞᱟᱜᱟᱣ ᱢᱮ",
        "expert.step2Desc": "ᱟᱢᱟᱜ ᱪᱟᱥ ᱥᱮ ᱮᱴᱠᱮᱴᱚᱬᱮ ᱨᱮᱭᱟᱜ ᱪᱤᱛᱟᱹᱨ ᱟᱯᱞᱳᱰ ᱢᱮ (ᱟᱢᱟᱜ ᱠᱩᱥᱤ)",
        "expert.step3Title": "ᱵᱤᱵᱚᱨᱚᱱ",
        "expert.step3Desc": "ᱟᱢᱟᱜ ᱮᱴᱠᱮᱴᱚᱬᱮ ᱵᱟᱵᱚᱛ ᱯᱩᱥᱴᱟᱹᱣ ᱛᱮ ᱞᱟᱹᱭ ᱢᱮ — ᱴᱟᱭᱤᱯ ᱢᱮ ᱥᱮ ᱨᱚᱲ ᱛᱮ ᱞᱟᱹᱭ ᱢᱮ",
        "expert.step4Title": "ᱮᱠᱥᱯᱟᱨᱴ ᱵᱟᱪᱷᱟᱣ ᱢᱮ",
        "expert.step4Desc": "ᱡᱚᱜᱟᱡᱚᱜᱽ ᱞᱟᱹᱜᱤᱫ ᱮᱠᱥᱯᱟᱨᱴ ᱵᱟᱪᱷᱟᱣ ᱢᱮ",
        "expert.problemType.crop": "ᱪᱟᱥ",
        "expert.problemType.disease": "ᱨᱩᱣᱟᱹ",
        "expert.problemType.fertilizer": "ᱠᱷᱚᱫᱽ",
        "expert.problemType.soil": "ᱦᱟᱥᱟ",
        "expert.problemType.seeds": "ᱤᱛᱟᱹ",
        "expert.problemType.market": "ᱵᱟᱡᱟᱨ",
        "expert.uploadImage": "ᱪᱤᱛᱟᱹᱨ ᱟᱯᱞᱳᱰ ᱞᱟᱹᱜᱤᱫ ᱠᱞᱤᱠ ᱢᱮ",
        "expert.uploadFailed": "ᱪᱤᱛᱟᱹᱨ ᱵᱟᱝ ᱟᱯᱞᱳᱰ ᱞᱮᱱᱟ᱾ ᱮᱱᱦᱚᱸᱢ ᱞᱟᱦᱟ ᱫᱟᱲᱮᱭᱟᱜᱼᱟ᱾",
        "expert.descriptionPlaceholder": "ᱟᱢᱟᱜ ᱪᱟᱥ ᱨᱮᱭᱟᱜ ᱮᱴᱠᱮᱴᱚᱬᱮ ᱱᱚᱸᱰᱮ ᱞᱟᱹᱭ ᱢᱮ...",
        "expert.recording": "ᱟᱸᱡᱚᱢᱮᱫᱟ... ᱱᱤᱛᱚᱜ ᱨᱚᱲ ᱢᱮ",
        "expert.voiceInput": "ভয়েস ᱤᱱᱯᱩᱴ",
        "expert.noExperts": "ᱱᱚᱶᱟ ᱦᱟᱹᱴᱤᱧ ᱨᱮ ᱚᱠᱚᱭ ᱮᱠᱥᱯᱟᱨᱴ ᱦᱚᱸ ᱵᱟᱠᱚ ᱧᱟᱢ ᱞᱮᱱᱟ᱾",
        "expert.selectExpertRequired": "ᱞᱟᱦᱟᱜ ᱞᱟᱹᱜᱤᱫ ᱫᱟᱭᱟ ᱠᱟᱛᱮ ᱮᱠᱥᱯᱟᱨᱴ ᱵᱟᱪᱷᱟᱣ ᱢᱮ",
        "expert.skip": "ᱯᱟᱨᱚᱢ ᱢᱮ",
        "expert.next": "ᱛᱟᱭᱚᱢ",
        "expert.send": "WhatsApp ᱛᱮ ᱥᱮᱱᱰ ᱢᱮ",
        "expert.sent": "WhatsApp ᱛᱮ ᱤᱫᱤ ᱦᱩᱭᱩᱜ ᱠᱟᱱᱟ..."
    },
    "ks": {
        "nav.expert": "اؠکسپَرٹ ہِنٛز مَدَد",
        "feature.expert.title": "اؠکسپَرٹَس سٟتؠ رٲبِطہٕ کٔرِو",
        "feature.expert.desc": "زٲتی رَہنُمٲیی خٲطرٕ واٹس ایپَس پؠٹھ کٔرِو زرسی اؠکسپَرٹَن سٟتؠ رٲبِطہٕ۔",
        "expert.title": "اؠکسپَرٹَس سٟتؠ رٲبِطہٕ کٔرِو",
        "expert.subtitle": "قابِل زرسی اؠکسپَرٹَن ہِنٛز مَدَد حٲصِل کٔرِو",
        "expert.step1Title": "مَسئلہٕ ہُنٛد قٕسٕم",
        "expert.step1Desc": "تُہؠ کِمِس مَسئلَس سٟتؠ دوٗچار چھِو؟",
        "expert.step2Title": "تَصویٖر کٔرِو اَٹیچ",
        "expert.step2Desc": "پَنِنِس فصلَس یا مَسئلَس مُتعلِق تَصویٖر اَپلوڈ کٔرِو (اِختیٲری)",
        "expert.step3Title": "تَفصیٖل",
        "expert.step3Desc": "پَنِنِس مَسئلَس مُتعلِق تَفصیٖل دِیِو — ٹائپ کٔرِو یا آواز اِستِمال کٔرِو",
        "expert.step4Title": "اؠکسپَرٹ مُنتَخِب کٔرِو",
        "expert.step4Desc": "رٲبِطہٕ کَرنہٕ خٲطرٕ اَکھ اؠکسپَرٹ مُنتَخِب کٔرِو",
        "expert.problemType.crop": "فصل",
        "expert.problemType.disease": "بیماری",
        "expert.problemType.fertilizer": "کھاد",
        "expert.problemType.soil": "مٕژ",
        "expert.problemType.seeds": "بِیول",
        "expert.problemType.market": "مارکیٹ",
        "expert.uploadImage": "تَصویٖر اَپلوڈ کَرنہٕ خٲطرٕ کِلِک کٔرِو",
        "expert.uploadFailed": "تَصویٖر اَپلوڈ گٕی نہٕ۔ تُہؠ ہؠکِو جٲری تھٲوِتھ۔",
        "expert.descriptionPlaceholder": "پَنُن زرسی مَسئلہٕ ییٚتہِ لِکھِو...",
        "expert.recording": "بوزان چھُ... وۆنؠ ؤنِو",
        "expert.voiceInput": "آواز ہُنٛد ان پُٹ",
        "expert.noExperts": "اَمہِ زُمرٕ خٲطرٕ میول نہٕ کانٛہہ اؠکسپَرٹ۔",
        "expert.selectExpertRequired": "جٲری تھونہٕ خٲطرٕ کٔرِو اؠکسپَرٹ مُنتَخِب",
        "expert.skip": "ترٲوِو",
        "expert.next": "پَتِم",
        "expert.send": "واٹس ایپ ذٔریعہٕ سوزِو",
        "expert.sent": "واٹس ایپَس پؠٹھ نِوان..."
    }
}

def pre_process(txt):
    txt = re.sub(r'\bexperts\b', 'EXPORTO', txt, flags=re.IGNORECASE)
    txt = re.sub(r'\bexpert\b', 'EXPORTO', txt, flags=re.IGNORECASE)
    return txt

def main():
    with open(os.path.join(LOCALE_DIR, "en.json"), "r", encoding="utf-8") as f:
        en_data = json.load(f)
    
    english_texts = [en_data[k] for k in KEYS_TO_TRANSLATE]
    processed_texts = [pre_process(t) for t in english_texts]

    for filename in os.listdir(LOCALE_DIR):
        if not filename.endswith('.json') or filename == 'en.json':
            continue
            
        full_path = os.path.join(LOCALE_DIR, filename)
        lang_id = filename.replace('.json', '')
        
        with open(full_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            
        updated = False
        
        if lang_id in MANUAL_TRANSLATIONS:
            print(f"Applying manual translations for {lang_id}...")
            for k in KEYS_TO_TRANSLATE:
                # Always overwrite the translated key to ensure correctly injected "Expert"
                data[k] = MANUAL_TRANSLATIONS[lang_id][k]
                updated = True
                
        elif lang_id in LANG_CODE_MAP:
            target_code = LANG_CODE_MAP[lang_id]
            translator = GoogleTranslator(source='en', target=target_code)
            
            print(f"Translating for {lang_id} ({target_code})...")
            try:
                translated_texts = translator.translate_batch(processed_texts)
                for i, k in enumerate(KEYS_TO_TRANSLATE):
                    # Replace EXPORTO with literal
                    literal = EXPERT_LITERAL.get(lang_id, "Expert")
                    final_text = translated_texts[i]
                    final_text = re.sub(r'(?i)exporto', literal, final_text)
                    data[k] = final_text
                updated = True
                time.sleep(1)
            except Exception as e:
                print(f"Failed to translate for {lang_id}: {e}")
                for k in KEYS_TO_TRANSLATE:
                    if k not in data:
                        data[k] = en_data[k]
                    updated = True
                    
        if updated:
            with open(full_path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"Updated {filename}")

if __name__ == "__main__":
    main()
