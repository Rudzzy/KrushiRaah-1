import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, FlaskConical, Droplets, Thermometer, Wind, Leaf } from "lucide-react";
import analysisBg from "@/assets/analysis-bg.jpg";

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
    }, 800);
  };

  const scoreColor = (score: number) =>
    score > 70 ? "text-primary" : score > 40 ? "text-yellow-600" : "text-destructive";

  return (
    <AppLayout>
      <div className="animate-fade-in">
        {/* Hero */}
        <div
          className="relative rounded-2xl overflow-hidden mb-8 h-40 md:h-56 flex items-end"
          style={{ backgroundImage: `url(${analysisBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="relative z-10 p-6 md:p-8">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white">{t("analysis.title")}</h1>
            <p className="text-white/80 mt-1">{t("analysis.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h2 className="text-lg font-display font-semibold text-card-foreground mb-4">{t("analysis.inputParams")}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {fieldDefs.map((f) => (
                  <div key={f.key} className="space-y-1.5">
                    <Label htmlFor={f.key} className="flex items-center gap-1.5">
                      <f.icon className="h-3.5 w-3.5 text-muted-foreground" />
                      {t(f.labelKey)}
                    </Label>
                    <Input
                      id={f.key}
                      type="number"
                      step="any"
                      placeholder={t(f.placeholderKey)}
                      value={form[f.key] || ""}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FlaskConical className="h-4 w-4 mr-2" />}
                {loading ? t("crop.analyzing") : t("analysis.analyze")}
              </Button>
            </form>
          </div>

          {/* Results */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h2 className="text-lg font-display font-semibold text-card-foreground mb-4">{t("analysis.report")}</h2>
            {!result ? (
              <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                <FlaskConical className="h-12 w-12 mb-3 opacity-30" />
                <p className="text-sm">{t("analysis.fillForm")}</p>
              </div>
            ) : (
              <div className="space-y-5 animate-fade-in">
                <div className="text-center p-6 bg-secondary/50 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">{t("analysis.soilHealthScore")}</p>
                  <p className={`text-5xl font-display font-bold ${scoreColor(result.soilScore)}`}>
                    {result.soilScore}
                  </p>
                  <p className={`text-lg font-semibold mt-1 ${scoreColor(result.soilScore)}`}>
                    {result.soilHealth}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary/30 rounded-lg p-4">
                    <p className="text-xs text-muted-foreground">{t("analysis.waterRetention")}</p>
                    <p className="font-semibold text-card-foreground">{result.waterRetention}</p>
                  </div>
                  <div className="bg-secondary/30 rounded-lg p-4">
                    <p className="text-xs text-muted-foreground">{t("analysis.nutrientLevel")}</p>
                    <p className="font-semibold text-card-foreground">{result.nutrientLevel}</p>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-xs font-medium text-primary mb-1">{t("analysis.recommendation")}</p>
                  <p className="text-sm text-card-foreground leading-relaxed">{result.recommendation}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AnalysisService;
