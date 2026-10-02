import React, { createContext, useContext, useState, ReactNode } from "react";

// ---------------------------------------------------------------------------
// Static imports for every locale JSON file.
// When you add a new language:
//   1. Create src/locales/<code>.json  (copy en.json, translate values)
//   2. Import it below
//   3. Add an entry to LANGUAGES and localeMap
// ---------------------------------------------------------------------------
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";
import as_ from "@/locales/as.json";
import bn from "@/locales/bn.json";
import brx from "@/locales/brx.json";
import doi from "@/locales/doi.json";
import gu from "@/locales/gu.json";
import kn from "@/locales/kn.json";
import ks from "@/locales/ks.json";
import kok from "@/locales/kok.json";
import mai from "@/locales/mai.json";
import ml from "@/locales/ml.json";
import mni from "@/locales/mni.json";
import mr from "@/locales/mr.json";
import ne from "@/locales/ne.json";
import or_ from "@/locales/or.json";
import pa from "@/locales/pa.json";
import sa from "@/locales/sa.json";
import sat from "@/locales/sat.json";
import sd from "@/locales/sd.json";
import ta from "@/locales/ta.json";
import te from "@/locales/te.json";
import ur from "@/locales/ur.json";

// ---------------------------------------------------------------------------
// Language metadata — used by the selector modal
// ---------------------------------------------------------------------------
export interface LanguageMeta {
  code: string;
  nativeName: string;
  englishName: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: "hi", nativeName: "हिन्दी", englishName: "Hindi" },
  { code: "en", nativeName: "English", englishName: "English" },
  { code: "as", nativeName: "অসমীয়া", englishName: "Assamese" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali" },
  { code: "brx", nativeName: "बर'", englishName: "Bodo" },
  { code: "doi", nativeName: "डोगरी", englishName: "Dogri" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada" },
  { code: "ks", nativeName: "کٲشُر", englishName: "Kashmiri" },
  { code: "kok", nativeName: "कोंकणी", englishName: "Konkani" },
  { code: "mai", nativeName: "मैथिली", englishName: "Maithili" },
  { code: "ml", nativeName: "മലയാളം", englishName: "Malayalam" },
  { code: "mni", nativeName: "মৈতৈলোন্", englishName: "Manipuri" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi" },
  { code: "ne", nativeName: "नेपाली", englishName: "Nepali" },
  { code: "or", nativeName: "ଓଡ଼ିଆ", englishName: "Odia" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi" },
  { code: "sa", nativeName: "संस्कृतम्", englishName: "Sanskrit" },
  { code: "sat", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", englishName: "Santali" },
  { code: "sd", nativeName: "سنڌي", englishName: "Sindhi" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu" },
  { code: "ur", nativeName: "اردو", englishName: "Urdu" },
];

// Map language codes → imported JSON objects
const localeMap: Record<string, Record<string, string>> = {
  en, hi,
  as: as_, bn, brx, doi, gu, kn, ks, kok, mai, ml, mni, mr, ne,
  or: or_, pa, sa, sat, sd, ta, te, ur,
};

// Fallback chain: requested locale → en
function translate(key: string, lang: string, defaultText?: string): string {
  return localeMap[lang]?.[key] ?? localeMap.en?.[key] ?? defaultText ?? key;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, defaultText?: string) => string;
  showLanguageModal: boolean;
  setShowLanguageModal: (show: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "krushiraah_lang";

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const stored = localStorage.getItem(STORAGE_KEY);
  const [language, setLanguageState] = useState<string>(stored || "hi");
  // Show modal on very first visit (no stored preference)
  const [showLanguageModal, setShowLanguageModal] = useState(!stored);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  const t = (key: string, defaultText?: string) => translate(key, language, defaultText);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t, showLanguageModal, setShowLanguageModal }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
