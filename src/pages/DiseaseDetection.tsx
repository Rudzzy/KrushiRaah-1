import { useState, useRef } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { diseaseService } from "@/services/api";
import { Upload, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTransition } from "@/components/ui/PageTransition";
import { useToast } from "@/hooks/use-toast";

interface PredictionResult {
  disease: string;
  confidence: number;
  treatment: string;
}

const DiseaseDetection = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await diseaseService.predict(file);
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
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("disease.title")}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-8">{t("disease.subtitle")}</p>

        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors bg-card"
        >
          {preview ? (
            <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Upload className="h-10 w-10" />
              <p className="font-medium">{t("disease.upload")}</p>
              <p className="text-sm">{t("disease.uploadHint")}</p>
            </div>
          )}
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </div>

        {file && (
          <Button onClick={handleSubmit} className="w-full mt-4" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {loading ? t("disease.analyzing") : t("disease.detect")}
          </Button>
        )}

        {result && (
          <div className="mt-6 bg-card border border-border rounded-xl p-6 shadow-card animate-fade-in">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <h3 className="font-display font-semibold text-lg">{t("disease.result")}</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">{t("disease.disease")}</span>
                <span className="font-semibold text-foreground flex items-center gap-1">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                  {result.disease}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">{t("disease.confidence")}</span>
                <span className="font-semibold text-foreground">{(result.confidence * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all duration-500"
                  style={{ width: `${result.confidence * 100}%` }}
                />
              </div>
              <div>
                <span className="text-muted-foreground text-sm block mb-1">{t("disease.treatment")}</span>
                <p className="text-foreground bg-secondary rounded-lg p-3 text-sm">{result.treatment}</p>
              </div>
            </div>
          </div>
        )}
      </PageTransition>
    </AppLayout>
  );
};

export default DiseaseDetection;
