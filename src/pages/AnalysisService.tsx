import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FlaskConical, Droplets, Thermometer, Wind, Leaf, Activity, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { PageTransition } from "@/components/ui/PageTransition";

const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

interface AnalysisResult {
  soilHealth: string;
  soilScore: number;
  waterRetention: string;
  nutrientLevel: string;
  recommendation: string;
}

function simulateAnalysis(data: Record<string, number>): AnalysisResult {
  const avgNutrient = (data.nitrogen + data.phosphorus + data.potassium) / 3;
  const score = Math.min(100, Math.round(avgNutrient * 0.4 + data.ph * 5 + data.organicMatter * 8));
  let soilHealth = "Poor";
  if (score > 70) soilHealth = "Excellent";
  else if (score > 50) soilHealth = "Good";
  else if (score > 30) soilHealth = "Moderate";

  return {
    soilHealth,
    soilScore: score,
    waterRetention: data.ph > 6 && data.ph < 7.5 ? "Good" : "Needs Improvement",
    nutrientLevel: avgNutrient > 60 ? "High" : avgNutrient > 30 ? "Medium" : "Low",
    recommendation:
      score > 70
        ? "Your soil is in great condition. Maintain current practices and rotate crops seasonally."
        : score > 40
        ? "Consider adding organic compost and balancing pH levels for better yield."
        : "Soil needs significant amendment. Add fertilizers, improve drainage, and test again after treatment.",
  };
}

const fieldDefs = [
  { key: "nitrogen", labelKey: "analysis.nitrogen", icon: FlaskConical, placeholderKey: "analysis.placeholder.nitrogen" },
  { key: "phosphorus", labelKey: "analysis.phosphorus", icon: FlaskConical, placeholderKey: "analysis.placeholder.phosphorus" },
  { key: "potassium", labelKey: "analysis.potassium", icon: FlaskConical, placeholderKey: "analysis.placeholder.potassium" },
  { key: "ph", labelKey: "analysis.ph", icon: Droplets, placeholderKey: "analysis.placeholder.ph" },
  { key: "temperature", labelKey: "analysis.temperature", icon: Thermometer, placeholderKey: "analysis.placeholder.temperature" },
  { key: "humidity", labelKey: "analysis.humidity", icon: Wind, placeholderKey: "analysis.placeholder.humidity" },
  { key: "organicMatter", labelKey: "analysis.organicMatter", icon: Leaf, placeholderKey: "analysis.placeholder.organicMatter" },
];

const AnalysisService = () => {
  const [form, setForm] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of fieldDefs) {
      if (!form[f.key]) {
        toast({ title: `Please enter ${t(f.labelKey)}`, variant: "destructive" });
        return;
      }
    }
    setLoading(true);
    setTimeout(() => {
      const numericData: Record<string, number> = {};
      for (const f of fieldDefs) numericData[f.key] = parseFloat(form[f.key]);
      setResult(simulateAnalysis(numericData));
      setLoading(false);
    }, 1500);
  };

  return (
    <AppLayout>
      <PageTransition className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center">
        
        {/* HERO SECTION */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20">
          <FadeIn className="max-w-4xl mx-auto flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-blue-700 dark:text-blue-400 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Activity className="h-4 w-4" /> Analytics
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("analysis.title")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] max-w-2xl font-medium leading-relaxed">
              {t("analysis.subtitle")}
            </p>
          </FadeIn>
        </div>

        {/* CONTENT GRID */}
        <div className="w-full flex-1 w-full bg-[#FAF9F6] dark:bg-[#131A15]">
          <div className="max-w-7xl mx-auto p-8 md:p-16 flex flex-col lg:flex-row gap-16">
            
            {/* FORM COLUMN */}
            <div className="flex-1 w-full">
              <form onSubmit={handleSubmit} className="space-y-12">
                <FadeIn delay={0.1}>
                  <div className="flex items-center gap-4 mb-8">
                    <div className="h-12 w-12 rounded-full bg-[#E8E4D9] dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 flex items-center justify-center shrink-0">
                      <FlaskConical className="h-5 w-5 text-[#2A4035] dark:text-[#A0B0A5]" />
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
                        {t("analysis.inputParams")}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {fieldDefs.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key} className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70 flex items-center gap-2">
                          <field.icon className="h-3 w-3" /> {t(field.labelKey)}
                        </Label>
                        <Input 
                          id={field.key} 
                          type="number" 
                          step="any" 
                          placeholder={t(field.placeholderKey) || ""} 
                          value={form[field.key] || ""} 
                          onChange={(e) => handleChange(field.key, e.target.value)}
                          className="bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12 text-lg shadow-sm focus:border-blue-500 focus:ring-blue-500 transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                </FadeIn>

                <FadeIn delay={0.2} className="pt-4 border-t border-[#1A2E20]/10 dark:border-white/10">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full flex items-center justify-center px-8 py-5 rounded-full border-2 border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white text-lg font-bold hover:bg-[#1A2E20] dark:hover:bg-white hover:text-white dark:hover:text-[#1A2E20] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none shadow-sm"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin mr-3" /> : null}
                    {loading ? t("analysis.analyzing") : t("analysis.analyzeBtn")}
                    {!loading && <ChevronRight className="h-5 w-5 ml-2" />}
                  </button>
                </FadeIn>
              </form>
            </div>

            {/* RESULTS COLUMN */}
            <div className="lg:w-[450px] xl:w-[500px] shrink-0">
              <FadeIn delay={0.3} className="sticky top-24">
                <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-xl relative overflow-hidden min-h-[400px] flex flex-col">
                  
                  <h3 className="font-display text-2xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-8 relative z-10 border-b border-[#1A2E20]/10 dark:border-white/10 pb-4">
                    {t("analysis.reportTitle")}
                  </h3>

                  {!result && !loading && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center relative z-10 opacity-50">
                      <FlaskConical className="h-16 w-16 text-[#2A4035] dark:text-[#A0B0A5] mb-4 stroke-[1.5]" />
                      <p className="text-[#2A4035] dark:text-[#A0B0A5] font-medium">{t("analysis.waiting")}</p>
                    </div>
                  )}

                  {loading && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center relative z-10">
                      <div className="w-16 h-16 border-4 border-[#E8E4D9] dark:border-white/10 border-t-blue-500 rounded-full animate-spin mb-4" />
                      <p className="text-[#2A4035] dark:text-[#A0B0A5] font-medium animate-pulse">{t("analysis.analyzing")}</p>
                    </div>
                  )}

                  {result && !loading && (
                    <div className="flex-1 flex flex-col relative z-10 animate-fade-in space-y-8">
                      {/* Score */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-1">{t("analysis.healthScore")}</p>
                          <p className="font-display text-5xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{result.soilScore}<span className="text-2xl text-[#2A4035] dark:text-[#A0B0A5]">/100</span></p>
                        </div>
                        <div className={`px-4 py-2 rounded-full border text-sm font-bold uppercase tracking-wider ${result.soilScore > 70 ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20' : result.soilScore > 40 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20' : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20'}`}>
                          {result.soilHealth}
                        </div>
                      </div>

                      {/* Metrics */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-[#E8E4D9]/50 dark:bg-white/5 p-4 rounded-lg">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-1">{t("analysis.waterRetention")}</p>
                          <p className="font-semibold text-[#1A2E20] dark:text-[#E8E4D9]">{result.waterRetention}</p>
                        </div>
                        <div className="bg-[#E8E4D9]/50 dark:bg-white/5 p-4 rounded-lg">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-1">{t("analysis.nutrientLevel")}</p>
                          <p className="font-semibold text-[#1A2E20] dark:text-[#E8E4D9]">{result.nutrientLevel}</p>
                        </div>
                      </div>

                      {/* Recommendation */}
                      <div className="bg-[#1A2E20] dark:bg-white text-[#E8E4D9] dark:text-[#1A2E20] p-6 rounded-lg mt-auto">
                        <p className="text-xs font-bold uppercase tracking-wider mb-2 opacity-70 flex items-center gap-2">
                          <Activity className="h-3 w-3" /> {t("analysis.actionPlan")}
                        </p>
                        <p className="font-medium leading-relaxed">{result.recommendation}</p>
                      </div>
                    </div>
                  )}
                </div>
              </FadeIn>
            </div>

          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default AnalysisService;
