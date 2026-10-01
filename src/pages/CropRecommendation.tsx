import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { cropService, CropInput, CropResponse } from "@/services/api";
import { Loader2, Sprout, Cloud, Droplet, Thermometer, FlaskConical, ChevronRight } from "lucide-react";
import { PageTransition } from "@/components/ui/PageTransition";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { isAxiosError } from "axios";
import { motion } from "framer-motion";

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

const CropRecommendation = () => {
  const [form, setForm] = useState<CropInput>({
    nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0, temperature: 0, humidity: 0, rainfall: 0,
    temperature_unit: "C", rainfall_unit: "mm"
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CropResponse | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleChange = (key: keyof CropInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: key.includes("unit") ? value : parseFloat(value) || 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await cropService.predict(form);
      setResult(res.data);
    } catch (error) {
      const message = isAxiosError(error) && error.response?.data?.detail 
        ? error.response.data.detail 
        : "Prediction failed. Ensure backend is running.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <PageTransition className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center">
        
        {/* HERO SECTION */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20">
          <FadeIn className="max-w-4xl mx-auto flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-amber-700 dark:text-amber-500 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Sprout className="h-4 w-4" /> Crop Intelligence
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("crop.title")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] max-w-2xl font-medium leading-relaxed">
              {t("crop.subtitle")}
            </p>
          </FadeIn>
        </div>

        {/* CONTENT GRID */}
        <div className="w-full flex-1 w-full bg-[#FAF9F6] dark:bg-[#131A15]">
          <div className="max-w-5xl mx-auto p-8 md:p-16">
            <form onSubmit={handleSubmit} className="space-y-12">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* SOIL CONDITIONS */}
                <FadeIn delay={0.1} className="space-y-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-full bg-[#E8E4D9] dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 flex items-center justify-center shrink-0">
                      <FlaskConical className="h-5 w-5 text-[#2A4035] dark:text-[#A0B0A5]" />
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
                        {t("crop.soilConditions")}
                      </h2>
                      <p className="text-[#2A4035] dark:text-[#A0B0A5] text-sm">Enter soil nutrient profile.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                      { id: "nitrogen", label: t("crop.nitrogen"), placeholder: t("crop.placeholder.nitrogen") },
                      { id: "phosphorus", label: t("crop.phosphorus"), placeholder: t("crop.placeholder.phosphorus") },
                      { id: "potassium", label: t("crop.potassium"), placeholder: t("crop.placeholder.potassium") },
                      { id: "ph", label: t("crop.ph"), placeholder: t("crop.placeholder.ph") }
                    ].map((field) => (
                      <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.id} className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">
                          {field.label}
                        </Label>
                        <Input 
                          id={field.id} 
                          type="number" 
                          step="any" 
                          placeholder={field.placeholder} 
                          value={form[field.id as keyof CropInput] || ""} 
                          onChange={(e) => handleChange(field.id as keyof CropInput, e.target.value)}
                          className="bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12 text-lg shadow-sm focus:border-amber-500 focus:ring-amber-500 transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                </FadeIn>

                {/* CLIMATE CONDITIONS */}
                <FadeIn delay={0.2} className="space-y-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-12 w-12 rounded-full bg-[#E8E4D9] dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 flex items-center justify-center shrink-0">
                      <Cloud className="h-5 w-5 text-[#2A4035] dark:text-[#A0B0A5]" />
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
                        {t("crop.climateConditions")}
                      </h2>
                      <p className="text-[#2A4035] dark:text-[#A0B0A5] text-sm">Enter environmental metrics.</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    
                    <div className="space-y-2">
                      <Label htmlFor="temperature" className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">
                        {t("crop.temperature").replace(" (°C)", "")}
                      </Label>
                      <div className="flex gap-2">
                        <Input 
                          id="temperature" type="number" step="any" className="flex-1 bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12 text-lg shadow-sm" 
                          placeholder={t("crop.placeholder.temperature")} value={form.temperature || ""} 
                          onChange={(e) => handleChange("temperature", e.target.value)} 
                        />
                        <Select value={form.temperature_unit} onValueChange={(val) => handleChange("temperature_unit", val)}>
                          <SelectTrigger className="w-[80px] bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12"><SelectValue placeholder={t("farm.placeholder.unit")} /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="C">°C</SelectItem>
                            <SelectItem value="F">°F</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="humidity" className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">
                        {t("crop.humidity")}
                      </Label>
                      <Input 
                        id="humidity" type="number" step="any" 
                        placeholder={t("crop.placeholder.humidity")} value={form.humidity || ""} 
                        onChange={(e) => handleChange("humidity", e.target.value)}
                        className="bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12 text-lg shadow-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rainfall" className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">
                        {t("crop.rainfall").replace(" (mm)", "")}
                      </Label>
                      <div className="flex gap-2">
                        <Input 
                          id="rainfall" type="number" step="any" className="flex-1 bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12 text-lg shadow-sm" 
                          placeholder={t("crop.placeholder.rainfall")} value={form.rainfall || ""} 
                          onChange={(e) => handleChange("rainfall", e.target.value)} 
                        />
                        <Select value={form.rainfall_unit} onValueChange={(val) => handleChange("rainfall_unit", val)}>
                          <SelectTrigger className="w-[100px] bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-12"><SelectValue placeholder={t("farm.placeholder.unit")} /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mm">mm</SelectItem>
                            <SelectItem value="cm">cm</SelectItem>
                            <SelectItem value="inches">{t("crop.inches")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                  </div>
                </FadeIn>
              </div>

              {/* SUBMIT BUTTON */}
              <FadeIn delay={0.3} className="pt-8 border-t border-[#1A2E20]/10 dark:border-white/10">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full md:w-auto mx-auto flex items-center justify-center px-12 py-6 rounded-full border-2 border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white text-xl font-bold hover:scale-105 hover:bg-[#1A2E20] dark:hover:bg-white hover:text-white dark:hover:text-[#1A2E20] transition-all duration-500 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : null}
                  {loading ? t("crop.analyzing") : t("crop.getRecommendation")}
                  {!loading && <ChevronRight className="h-6 w-6 ml-2" />}
                </button>
              </FadeIn>
            </form>

            {/* RESULTS */}
            {result && result.recommendations.length > 0 && (
              <FadeIn delay={0.1} className="mt-16 pt-16 border-t border-[#1A2E20]/10 dark:border-white/10">
                <div className="flex flex-col items-center mb-12">
                  <h3 className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-4">
                    {t("crop.topRecommendations")}
                  </h3>
                  <p className="text-lg text-[#2A4035] dark:text-[#A0B0A5]">Based on your specific microclimate</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {result.recommendations.map((rec, index) => (
                    <div 
                      key={index} 
                      className={`relative bg-white dark:bg-[#0A100C] border ${index === 0 ? 'border-amber-500 shadow-xl' : 'border-[#1A2E20]/10 dark:border-white/10 shadow-sm'} p-8 transition-transform duration-500 ${index === 0 ? 'scale-105 md:-translate-y-4 z-10' : 'hover:scale-105'} flex flex-col items-center justify-center text-center`}
                    >
                      {index === 0 && (
                        <div className="absolute -top-4 bg-amber-500 text-white px-4 py-1 text-xs font-bold uppercase tracking-wider shadow-sm">
                          {t("crop.topMatch")}
                        </div>
                      )}

                      <h4 className={`font-display font-bold text-5xl mb-6 ${index === 0 ? 'text-[#1A2E20] dark:text-[#E8E4D9]' : 'text-[#2A4035] dark:text-[#A0B0A5]'}`}>
                        {rec.crop}
                      </h4>
                      
                      <div className="w-full space-y-3">
                        <div className="flex justify-between items-center w-full">
                          <span className="text-[#2A4035] dark:text-[#A0B0A5] text-xs font-bold uppercase tracking-wider">{t("crop.modelConfidence")}</span>
                          <span className="font-display font-bold text-lg text-[#1A2E20] dark:text-[#E8E4D9]">{rec.confidence.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-[#E8E4D9] dark:bg-white/10 h-2">
                          <div
                            className={`h-full transition-all duration-1000 ${index === 0 ? 'bg-amber-500' : 'bg-[#1A2E20]/40 dark:bg-white/40'}`}
                            style={{ width: `${rec.confidence}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </FadeIn>
            )}
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default CropRecommendation;
