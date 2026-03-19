import React, { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "hi";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<string, Record<Language, string>> = {
  // Nav
  "nav.dashboard": { en: "Dashboard", hi: "डैशबोर्ड" },
  "nav.disease": { en: "Disease Detection", hi: "रोग पहचान" },
  "nav.recommendation": { en: "Crop Recommendation", hi: "फसल सिफारिश" },
  "nav.market": { en: "Market Prices", hi: "बाज़ार भाव" },
  "nav.analysis": { en: "Analysis", hi: "विश्लेषण" },
  "nav.services": { en: "Services", hi: "सेवाएँ" },
  "nav.logout": { en: "Logout", hi: "लॉग आउट" },
  "app.name": { en: "KrushiRaah", hi: "कृषिराह" },
  "app.locale": { en: "en-IN", hi: "hi-IN" },

  // Dashboard
  "dashboard.title": { en: "Dashboard", hi: "डैशबोर्ड" },
  "dashboard.welcome": { en: "Welcome to KrushiRaah — your smart agriculture assistant", hi: "KrushiRaah में आपका स्वागत है — आपका स्मार्ट कृषि सहायक" },
  "dashboard.temp": { en: "Temp", hi: "तापमान" },
  "dashboard.humidity": { en: "Humidity", hi: "नमी" },
  "dashboard.rain": { en: "Rain", hi: "बारिश" },
  "dashboard.partlyCloudy": { en: "Partly Cloudy", hi: "आंशिक बादल" },
  "dashboard.location": { en: "Pune, India", hi: "पुणे, भारत" },
  "dashboard.mapTitle": { en: "Explore India's Agriculture", hi: "भारत की कृषि का अन्वेषण करें" },
  "dashboard.mapSubtitle": { en: "Click on any state to learn about its soil types and major crops", hi: "मिट्टी के प्रकार और प्रमुख फसलों के बारे में जानने के लिए किसी भी राज्य पर क्लिक करें" },
  "dashboard.statesTitle": { en: "State Agricultural Information", hi: "राज्य कृषि जानकारी" },
  "dashboard.readMore": { en: "Read More", hi: "और पढ़ें" },

  // Features
  "feature.disease.title": { en: "Disease Detection", hi: "रोग पहचान" },
  "feature.disease.desc": { en: "Upload a leaf image and get AI-powered disease analysis with treatment advice.", hi: "पत्ती की तस्वीर अपलोड करें और AI आधारित रोग विश्लेषण प्राप्त करें।" },
  "feature.crop.title": { en: "Crop Recommendation", hi: "फसल सिफारिश" },
  "feature.crop.desc": { en: "Get personalized crop suggestions based on soil and climate conditions.", hi: "मिट्टी और जलवायु के आधार पर व्यक्तिगत फसल सुझाव प्राप्त करें।" },
  "feature.market.title": { en: "Market Prices", hi: "बाज़ार भाव" },
  "feature.market.desc": { en: "View latest market prices for crops across different regions.", hi: "विभिन्न क्षेत्रों में फसलों के नवीनतम बाज़ार भाव देखें।" },
  "feature.analysis.title": { en: "Soil & Crop Analysis", hi: "मिट्टी और फसल विश्लेषण" },
  "feature.analysis.desc": { en: "Get a comprehensive soil health report with nutrient and water retention analysis.", hi: "पोषक तत्व और जल प्रतिधारण विश्लेषण के साथ व्यापक मिट्टी स्वास्थ्य रिपोर्ट प्राप्त करें।" },

  // Market
  "market.title": { en: "Market Prices", hi: "बाज़ार भाव" },
  "market.subtitle": { en: "Latest crop prices from different markets", hi: "विभिन्न बाज़ारों से नवीनतम फसल भाव" },
  "market.crop": { en: "Crop", hi: "फसल" },
  "market.marketName": { en: "Market", hi: "बाज़ार" },
  "market.price": { en: "Price (₹/quintal)", hi: "भाव (₹/क्विंटल)" },
  "market.noPrices": { en: "No prices available", hi: "कोई भाव उपलब्ध नहीं" },

  // Login
  "login.welcomeBack": { en: "Welcome back", hi: "वापसी पर स्वागत है" },
  "login.email": { en: "Email", hi: "ईमेल" },
  "login.password": { en: "Password", hi: "पासवर्ड" },
  "login.signIn": { en: "Sign In", hi: "साइन इन" },
  "login.noAccount": { en: "Don't have an account?", hi: "खाता नहीं है?" },
  "login.signUp": { en: "Sign up", hi: "साइन अप" },
  "login.subtitle": { en: "AI-Based Smart Agriculture Support", hi: "AI आधारित स्मार्ट कृषि सहायता" },

  // Signup
  "signup.title": { en: "Sign Up", hi: "साइन अप" },
  "signup.createAccount": { en: "Create your account", hi: "अपना खाता बनाएं" },
  "signup.confirmPassword": { en: "Confirm Password", hi: "पासवर्ड की पुष्टि करें" },
  "signup.create": { en: "Create Account", hi: "खाता बनाएं" },
  "signup.hasAccount": { en: "Already have an account?", hi: "पहले से खाता है?" },
  "signup.signIn": { en: "Sign in", hi: "साइन इन" },

  // Disease Detection
  "disease.title": { en: "Disease Detection", hi: "रोग पहचान" },
  "disease.subtitle": { en: "Upload a leaf image to detect diseases using AI", hi: "AI का उपयोग करके रोग पहचानने के लिए पत्ती की तस्वीर अपलोड करें" },
  "disease.upload": { en: "Click to upload a leaf image", hi: "पत्ती की तस्वीर अपलोड करने के लिए क्लिक करें" },
  "disease.uploadHint": { en: "JPG, PNG up to 10MB", hi: "JPG, PNG 10MB तक" },
  "disease.detect": { en: "Detect Disease", hi: "रोग पहचानें" },
  "disease.analyzing": { en: "Analyzing...", hi: "विश्लेषण हो रहा है..." },
  "disease.result": { en: "Analysis Result", hi: "विश्लेषण परिणाम" },
  "disease.disease": { en: "Disease", hi: "रोग" },
  "disease.confidence": { en: "Confidence", hi: "विश्वास" },
  "disease.treatment": { en: "Treatment", hi: "उपचार" },

  // Crop Recommendation
  "crop.title": { en: "Crop Recommendation", hi: "फसल सिफारिश" },
  "crop.subtitle": { en: "Enter soil & climate data to get crop suggestions", hi: "फसल सुझाव प्राप्त करने के लिए मिट्टी और जलवायु डेटा दर्ज करें" },
  "crop.nitrogen": { en: "Nitrogen (N)", hi: "नाइट्रोजन (N)" },
  "crop.phosphorus": { en: "Phosphorus (P)", hi: "फॉस्फोरस (P)" },
  "crop.potassium": { en: "Potassium (K)", hi: "पोटैशियम (K)" },
  "crop.ph": { en: "pH Level", hi: "pH स्तर" },
  "crop.temperature": { en: "Temperature (°C)", hi: "तापमान (°C)" },
  "crop.humidity": { en: "Humidity (%)", hi: "नमी (%)" },
  "crop.rainfall": { en: "Rainfall (mm)", hi: "वर्षा (mm)" },
  "crop.placeholder.nitrogen": { en: "e.g. 90", hi: "जैसे 90" },
  "crop.placeholder.phosphorus": { en: "e.g. 42", hi: "जैसे 42" },
  "crop.placeholder.potassium": { en: "e.g. 43", hi: "जैसे 43" },
  "crop.placeholder.ph": { en: "e.g. 6.5", hi: "जैसे 6.5" },
  "crop.placeholder.temperature": { en: "e.g. 25", hi: "जैसे 25" },
  "crop.placeholder.humidity": { en: "e.g. 80", hi: "जैसे 80" },
  "crop.placeholder.rainfall": { en: "e.g. 200", hi: "जैसे 200" },
  "crop.getRecommendation": { en: "Get Recommendation", hi: "सिफारिश प्राप्त करें" },
  "crop.analyzing": { en: "Analyzing...", hi: "विश्लेषण हो रहा है..." },
  "crop.recommendation": { en: "Recommendation", hi: "सिफारिश" },
  "crop.recommendedCrop": { en: "Recommended Crop", hi: "सिफारिश की गई फसल" },
  "crop.suitabilityScore": { en: "Suitability Score", hi: "उपयुक्तता स्कोर" },

  // Analysis
  "analysis.title": { en: "Soil & Crop Analysis", hi: "मिट्टी और फसल विश्लेषण" },
  "analysis.subtitle": { en: "Enter soil parameters for a comprehensive health report", hi: "व्यापक स्वास्थ्य रिपोर्ट के लिए मिट्टी के मापदंड दर्ज करें" },
  "analysis.inputParams": { en: "Input Parameters", hi: "इनपुट मापदंड" },
  "analysis.nitrogen": { en: "Nitrogen (N)", hi: "नाइट्रोजन (N)" },
  "analysis.phosphorus": { en: "Phosphorus (P)", hi: "फॉस्फोरस (P)" },
  "analysis.potassium": { en: "Potassium (K)", hi: "पोटैशियम (K)" },
  "analysis.ph": { en: "Soil pH", hi: "मिट्टी pH" },
  "analysis.temperature": { en: "Temperature (°C)", hi: "तापमान (°C)" },
  "analysis.humidity": { en: "Humidity (%)", hi: "नमी (%)" },
  "analysis.organicMatter": { en: "Organic Matter (%)", hi: "जैविक पदार्थ (%)" },
  "analysis.analyze": { en: "Analyze Soil", hi: "मिट्टी का विश्लेषण करें" },
  "analysis.placeholder.nitrogen": { en: "e.g. 40", hi: "जैसे 40" },
  "analysis.placeholder.phosphorus": { en: "e.g. 35", hi: "जैसे 35" },
  "analysis.placeholder.potassium": { en: "e.g. 50", hi: "जैसे 50" },
  "analysis.placeholder.ph": { en: "e.g. 6.5", hi: "जैसे 6.5" },
  "analysis.placeholder.temperature": { en: "e.g. 28", hi: "जैसे 28" },
  "analysis.placeholder.humidity": { en: "e.g. 70", hi: "जैसे 70" },
  "analysis.placeholder.organicMatter": { en: "e.g. 3.5", hi: "जैसे 3.5" },
  "analysis.report": { en: "Analysis Report", hi: "विश्लेषण रिपोर्ट" },
  "analysis.fillForm": { en: "Fill the form and click Analyze to see results", hi: "फॉर्म भरें और परिणाम देखने के लिए विश्लेषण करें क्लिक करें" },
  "analysis.soilHealthScore": { en: "Soil Health Score", hi: "मिट्टी स्वास्थ्य स्कोर" },
  "analysis.waterRetention": { en: "Water Retention", hi: "जल प्रतिधारण" },
  "analysis.nutrientLevel": { en: "Nutrient Level", hi: "पोषक तत्व स्तर" },
  "analysis.recommendation": { en: "Recommendation", hi: "सिफारिश" },

  // News & Schemes
  "nav.news": { en: "News & Schemes", hi: "समाचार और योजनाएँ" },
  "news.title": { en: "Farming News & Government Schemes", hi: "कृषि समाचार और सरकारी योजनाएँ" },
  "news.subtitle": { en: "Stay updated with the latest agriculture news and government schemes for Indian farmers", hi: "भारतीय किसानों के लिए नवीनतम कृषि समाचार और सरकारी योजनाओं से अपडेट रहें" },
  "news.all": { en: "All", hi: "सभी" },
  "news.news": { en: "News", hi: "समाचार" },
  "news.schemes": { en: "Schemes", hi: "योजनाएँ" },
  "news.scheme": { en: "Scheme", hi: "योजना" },
  "news.newsTag": { en: "News", hi: "समाचार" },
  "feature.news.title": { en: "News & Schemes", hi: "समाचार और योजनाएँ" },
  "feature.news.desc": { en: "Latest farming news and government schemes for Indian farmers.", hi: "भारतीय किसानों के लिए नवीनतम कृषि समाचार और सरकारी योजनाएँ।" },

  // ChatBot
  "chat.welcome": { en: "Hi! I'm KrushiBot 🌾 How can I help you today?", hi: "नमस्ते! मैं कृषिबॉट 🌾 हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?" },
  "chat.name": { en: "KrushiBot", hi: "कृषिबॉट" },
  "chat.subtitle": { en: "For all farms..Always", hi: "सभी खेतों के लिए..हमेशा" },
  "chat.clear": { en: "Clear", hi: "साफ़ करें" },
  "chat.placeholder": { en: "Type a message…", hi: "संदेश लिखें…" },

  // ChatBot responses
  "chat.resp.help": { en: "I can help you with crop recommendations, disease detection, and market prices!", hi: "मैं फसल सिफारिश, रोग पहचान और बाज़ार भाव में आपकी मदद कर सकता हूँ!" },
  "chat.resp.disease": { en: "Try uploading a leaf image in the Disease Detection section for AI analysis.", hi: "AI विश्लेषण के लिए रोग पहचान अनुभाग में पत्ती की तस्वीर अपलोड करें।" },
  "chat.resp.market": { en: "You can check current market prices for your crops in the Market Prices section.", hi: "बाज़ार भाव अनुभाग में अपनी फसलों के वर्तमान भाव देख सकते हैं।" },
  "chat.resp.analysis": { en: "Need soil analysis? Head over to the Analysis Service page.", hi: "मिट्टी विश्लेषण चाहिए? विश्लेषण सेवा पेज पर जाएँ।" },
  "chat.resp.soil": { en: "For best results, ensure your soil data is accurate when using Crop Recommendation.", hi: "सर्वोत्तम परिणामों के लिए, फसल सिफारिश में सटीक मिट्टी डेटा दर्ज करें।" },
  "chat.resp.intro": { en: "I'm KrushiBot — your smart farming assistant. How can I help?", hi: "मैं कृषिबॉट हूँ — आपका स्मार्ट कृषि सहायक। कैसे मदद करूँ?" },
  "chat.resp.healthy": { en: "Healthy crops start with healthy soil. Have you checked your soil parameters lately?", hi: "स्वस्थ फसलें स्वस्थ मिट्टी से शुरू होती हैं। क्या आपने हाल ही में मिट्टी की जाँच की?" },
  "chat.resp.water": { en: "Water management is key. Consider drip irrigation for better efficiency.", hi: "जल प्रबंधन महत्वपूर्ण है। बेहतर दक्षता के लिए ड्रिप सिंचाई अपनाएँ।" },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(
    () => (localStorage.getItem("krushiraah_lang") as Language) || "en"
  );

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("krushiraah_lang", lang);
  };

  const t = (key: string) => translations[key]?.[language] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
