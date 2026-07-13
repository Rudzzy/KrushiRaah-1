import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { cropService, CropInput } from "@/services/api";
import { Loader2, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/PageTransition";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const fieldKeys: { key: keyof CropInput; labelKey: string; placeholderKey: string }[] = [
  { key: "nitrogen", labelKey: "crop.nitrogen", placeholderKey: "crop.placeholder.nitrogen" },
  { key: "phosphorus", labelKey: "crop.phosphorus", placeholderKey: "crop.placeholder.phosphorus" },
  { key: "potassium", labelKey: "crop.potassium", placeholderKey: "crop.placeholder.potassium" },
  { key: "ph", labelKey: "crop.ph", placeholderKey: "crop.placeholder.ph" },
  { key: "temperature", labelKey: "crop.temperature", placeholderKey: "crop.placeholder.temperature" },
  { key: "humidity", labelKey: "crop.humidity", placeholderKey: "crop.placeholder.humidity" },
  { key: "rainfall", labelKey: "crop.rainfall", placeholderKey: "crop.placeholder.rainfall" },
];

interface Result {
  recommended_crop: string;
  score: number;
}

const CropRecommendation = () => {
  const [form, setForm] = useState<CropInput>({
    nitrogen: 0, phosphorus: 0, potassium: 0, ph: 0, temperature: 0, humidity: 0, rainfall: 0,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleChange = (key: keyof CropInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await cropService.predict(form);
      setResult(res.data);
    } catch {
      toast({ title: "Prediction failed", description: "Ensure backend is running.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <PageTransition className="max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("crop.title")}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-8">{t("crop.subtitle")}</p>

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-6 shadow-card">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fieldKeys.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={f.key} className="text-sm">{t(f.labelKey)}</Label>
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
          <Button type="submit" className="w-full mt-6" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sprout className="h-4 w-4 mr-2" />}
            {loading ? t("crop.analyzing") : t("crop.getRecommendation")}
          </Button>
        </form>

        {result && (
          <div className="mt-6 bg-card border border-border rounded-xl p-6 shadow-card animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <Sprout className="h-5 w-5 text-primary" />
              <h3 className="font-display font-semibold text-lg">{t("crop.recommendation")}</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">{t("crop.recommendedCrop")}</span>
                <span className="font-bold text-xl text-primary">{result.recommended_crop}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">{t("crop.suitabilityScore")}</span>
                <span className="font-semibold">{(result.score * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-500"
                  style={{ width: `${result.score * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
};

export default CropRecommendation;
