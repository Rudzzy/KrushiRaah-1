import { useLanguage, LANGUAGES } from "@/contexts/LanguageContext";
import { Globe, Check } from "lucide-react";

/**
 * Full-screen language selector modal.
 * Shown on first visit (no saved language) and when user clicks Globe button.
 * Responsive grid: 2 cols on mobile, 3 on sm, 4 on md, 5 on lg.
 */
export const LanguageSelectorModal = () => {
  const { language, setLanguage, showLanguageModal, setShowLanguageModal, t } =
    useLanguage();

  if (!showLanguageModal) return null;

  const handleSelect = (code: string) => {
    setLanguage(code);
    setShowLanguageModal(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl mx-3 sm:mx-4 max-h-[90vh] flex flex-col bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-8 pt-6 sm:pt-8 pb-4 text-center shrink-0">
          <div className="inline-flex items-center justify-center bg-primary/10 rounded-full p-3 mb-3">
            <Globe className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
            {t("lang.chooseLang")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {t("lang.chooseSubtitle")}
          </p>
        </div>

        {/* Language grid — scrollable */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-8 pb-6 sm:pb-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3">
            {LANGUAGES.map((lang) => {
              const isActive = language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`relative flex flex-col items-center gap-1 px-3 py-3.5 sm:py-4 rounded-xl border text-center transition-all duration-200 ${
                    isActive
                      ? "border-primary bg-primary/10 ring-2 ring-primary/30 shadow-md"
                      : "border-border bg-card hover:border-primary/40 hover:bg-primary/5 hover:shadow-sm"
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-1.5 right-1.5 bg-primary rounded-full p-0.5">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <span className="text-lg sm:text-xl font-semibold text-foreground leading-tight">
                    {lang.nativeName}
                  </span>
                  <span className="text-[10px] sm:text-xs text-muted-foreground">
                    {lang.englishName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
