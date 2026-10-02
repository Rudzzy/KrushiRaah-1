import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { cropService, CropInput, CropResponse } from "@/services/api";
import { Loader2, Sprout, Cloud, Droplet, Thermometer, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/PageTransition";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { isAxiosError } from "axios";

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
      <PageTransition className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("crop.title")}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-8">{t("crop.subtitle")}</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Soil Conditions Section */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <FlaskConical className="h-5 w-5" />
                <h2 className="font-display font-semibold text-lg">{t("crop.soilConditions")}</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="nitrogen" className="text-sm">{t("crop.nitrogen")}</Label>
                  <Input id="nitrogen" type="number" step="any" placeholder={t("crop.placeholder.nitrogen")} value={form.nitrogen || ""} onChange={(e) => handleChange("nitrogen", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phosphorus" className="text-sm">{t("crop.phosphorus")}</Label>
                  <Input id="phosphorus" type="number" step="any" placeholder={t("crop.placeholder.phosphorus")} value={form.phosphorus || ""} onChange={(e) => handleChange("phosphorus", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="potassium" className="text-sm">{t("crop.potassium")}</Label>
                  <Input id="potassium" type="number" step="any" placeholder={t("crop.placeholder.potassium")} value={form.potassium || ""} onChange={(e) => handleChange("potassium", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ph" className="text-sm">{t("crop.ph")}</Label>
                  <Input id="ph" type="number" step="any" placeholder={t("crop.placeholder.ph")} value={form.ph || ""} onChange={(e) => handleChange("ph", e.target.value)} />
                </div>
              </div>
            </div>

            {/* Climate Conditions Section */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-card">
              <div className="flex items-center gap-2 mb-4 text-primary">
                <Cloud className="h-5 w-5" />
                <h2 className="font-display font-semibold text-lg">{t("crop.climateConditions")}</h2>
              </div>
              <div className="grid grid-cols-1 gap-4">
                
                <div className="space-y-1.5">
                  <Label htmlFor="temperature" className="text-sm">{t("crop.temperature").replace(" (°C)", "")}</Label>
                  <div className="flex gap-2">
                    <Input id="temperature" type="number" step="any" className="flex-1" placeholder={t("crop.placeholder.temperature")} value={form.temperature || ""} onChange={(e) => handleChange("temperature", e.target.value)} />
                    <Select value={form.temperature_unit} onValueChange={(val) => handleChange("temperature_unit", val)}>
                      <SelectTrigger className="w-[80px]"><SelectValue placeholder={t("farm.placeholder.unit")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="C">°C</SelectItem>
                        <SelectItem value="F">°F</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="humidity" className="text-sm">{t("crop.humidity")}</Label>
                  <div className="flex items-center gap-2 relative">
                    <Input id="humidity" type="number" step="any" placeholder={t("crop.placeholder.humidity")} value={form.humidity || ""} onChange={(e) => handleChange("humidity", e.target.value)} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rainfall" className="text-sm">{t("crop.rainfall").replace(" (mm)", "")}</Label>
                  <div className="flex gap-2">
                    <Input id="rainfall" type="number" step="any" className="flex-1" placeholder={t("crop.placeholder.rainfall")} value={form.rainfall || ""} onChange={(e) => handleChange("rainfall", e.target.value)} />
                    <Select value={form.rainfall_unit} onValueChange={(val) => handleChange("rainfall_unit", val)}>
                      <SelectTrigger className="w-[100px]"><SelectValue placeholder={t("farm.placeholder.unit")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mm">mm</SelectItem>
                        <SelectItem value="cm">cm</SelectItem>
                        <SelectItem value="inches">{t("crop.inches")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

              </div>
            </div>
            
          </div>
          
          <div className="max-w-2xl mx-auto">
            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sprout className="h-4 w-4 mr-2" />}
              {loading ? t("crop.analyzing") : t("crop.getRecommendation")}
            </Button>
          </div>
        </form>

        {result && result.recommendations.length > 0 && (
          <div className="mt-10 animate-fade-in max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sprout className="h-6 w-6 text-primary" />
              <h3 className="font-display font-semibold text-2xl text-center">{t("crop.topRecommendations")}</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {result.recommendations.map((rec, index) => (
                <div key={index} className={`bg-card border ${index === 0 ? 'border-primary shadow-card-hover scale-105' : 'border-border shadow-card'} rounded-xl p-6 transition-all`}>
                  
                  {index === 0 && (
                    <div className="text-xs font-bold uppercase tracking-wider text-primary mb-2 text-center">{t("crop.topMatch")}</div>
                  )}

                  <h4 className="font-display font-bold text-2xl text-center mb-4 text-foreground">
                    {rec.crop}
                  </h4>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground text-xs">{t("crop.modelConfidence")}</span>
                      <span className="font-semibold text-sm">{rec.confidence.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${index === 0 ? 'bg-primary' : 'bg-muted-foreground'}`}
                        style={{ width: `${rec.confidence}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
};

export default CropRecommendation;
