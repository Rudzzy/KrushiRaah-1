import { useState, useRef, useEffect } from "react";
import { Upload, X, AlertTriangle, AlertCircle, RefreshCw, ThumbsUp, ThumbsDown, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AppLayout } from "@/components/AppLayout";
import { PageTransition } from "@/components/ui/PageTransition";
import { useLanguage } from "@/contexts/LanguageContext";
import { diseaseService, DiseasePrediction } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

import { ConfidenceBadge } from "@/components/disease/ConfidenceBadge";
import { LeafCandidatePicker } from "@/components/disease/LeafCandidatePicker";
import { TopPredictionsChart } from "@/components/disease/TopPredictionsChart";
import { motion } from "framer-motion";

type Status = "idle" | "uploading" | "quality_rejected" | "needs_selection" | "complete" | "error";

export default function DiseaseDetection() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<DiseasePrediction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastLanguage = useRef(language);

  useEffect(() => {
    if (language !== lastLanguage.current && result && (result.status === "complete" || result.status === "needs_selection")) {
      const translateCurrentResult = async () => {
        try {
          const transRes = await diseaseService.translateResult(result, language);
          setResult(transRes.data);
          lastLanguage.current = language;
        } catch (error) {
          console.error("Translation failed", error);
        }
      };
      translateCurrentResult();
    } else {
      lastLanguage.current = language;
    }
  }, [language, result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
      setStatus("idle");
      setResult(null);
    }
  };

  const clearSelection = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setStatus("idle");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const runAnalysis = async (selectedLeafIndex?: number) => {
    if (!file) return;
    setStatus("uploading");
    
    try {
      const response = await diseaseService.predict(file, selectedLeafIndex, undefined, language);
      const data = response.data;
      
      setStatus(data.status);
      
      if (data.status === "quality_rejected") {
        setErrorMessage(data.reason || "Image quality too poor");
      } else if (data.status === "complete" || data.status === "needs_selection") {
        setResult(data);
      }
    } catch (error) {
      console.error(error);
      setStatus("error");
      setErrorMessage("Failed to connect to the analysis engine. Please try again later.");
    }
  };

  return (
    <AppLayout>
      <PageTransition>
        <div className="min-h-[calc(100vh-4rem)] relative w-full overflow-hidden bg-[#E8E4D9] dark:bg-[#0F1612] flex flex-col items-center border-t border-black/5 dark:border-white/5 transition-colors duration-700">
          {/* Background Color */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#E8E4D9] via-[#FAF9F6] to-[#E8E4D9] dark:from-[#0F1612] dark:via-[#131A15] dark:to-[#0F1612] transition-colors duration-700" />
          
          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12 space-y-8">
            
            {/* Header */}
            <div className="flex flex-col gap-2 pb-6 border-b border-black/10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1A2E20]/5 dark:bg-white/10 text-[#1A2E20] dark:text-[#E8E4D9] text-sm font-semibold uppercase tracking-wider self-start mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> AI Neural Diagnostics
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-[#1A2E20] dark:text-[#E8E4D9]">{t("disease.title")}</h1>
              <p className="text-[#2A4035]/80 dark:text-[#A0B0A5] text-base max-w-xl leading-relaxed">{t("disease.subtitle")}</p>
            </div>

            <div className="grid gap-10 md:grid-cols-12 items-start">
              
              <div className="md:col-span-5 space-y-4">
                <div className="bg-white dark:bg-[#1A2E20]/50 border border-[#1A2E20]/10 dark:border-white/10 shadow-sm rounded-3xl overflow-hidden relative group transition-colors duration-700">
                  
                  {!file ? (
                    <div 
                      className="p-16 text-center hover:bg-white/40 dark:hover:bg-white/5 transition-colors cursor-pointer min-h-[400px] flex flex-col items-center justify-center group"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-lg shadow-emerald-500/10">
                        <Upload className="h-6 w-6 text-emerald-600" />
                      </div>
                      <p className="text-base font-bold mb-2 text-[#1A2E20] uppercase tracking-wider">{t("disease.clickToUpload")}</p>
                      <p className="text-sm text-[#2A4035]/60 font-medium">{t("common.imageLimit")}</p>
                    </div>
                  ) : (
                    <div className="relative min-h-[400px] flex items-center justify-center bg-zinc-100">
                      <img 
                        src={previewUrl!} 
                        alt="Leaf preview" 
                        className={`w-full max-h-[600px] object-cover transition-all duration-700 ${status === "uploading" ? "brightness-75 contrast-125 sepia-[20%]" : ""}`}
                      />
                      
                      {/* Removed Upload Animation as per constraint */}

                      <Button 
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black/30 text-white hover:bg-red-500/90 backdrop-blur z-20"
                        onClick={clearSelection}
                        disabled={status === "uploading"}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                  )}
                  
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                  />
                </div>

                <Button 
                  className="w-full h-14 text-base font-bold uppercase tracking-wider rounded-2xl transition-all duration-300 shadow-lg" 
                  disabled={!file || status === "uploading" || status === "needs_selection" || status === "complete"}
                  onClick={() => runAnalysis()}
                  style={{
                    backgroundColor: status === "uploading" ? "transparent" : "#1A2E20",
                    borderColor: status === "uploading" ? "rgba(52,211,153,0.5)" : "transparent",
                    color: status === "uploading" ? "#047857" : "white",
                    borderWidth: status === "uploading" ? "1px" : "0px"
                  }}
                >
                  {status === "uploading" ? (
                    <><RefreshCw className="mr-3 h-5 w-5 animate-spin" /> ANALYZING LEAF...</>
                  ) : (
                    t("disease.analyzeLeaf")
                  )}
                </Button>
              </div>

              {/* Right Column: Diagnostic Readout (Takes up 7 columns) */}
              <div className="md:col-span-7 h-full">
                {status === "idle" && (
                  <div className="h-full min-h-[400px] border border-[#1A2E20]/10 bg-white shadow-sm rounded-3xl flex items-center justify-center text-center p-8">
                    <div className="max-w-md">
                      <div className="w-20 h-20 rounded-full bg-[#E8E4D9] flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <AlertCircle className="h-8 w-8 text-[#2A4035]" />
                      </div>
                      <h3 className="text-2xl font-display font-bold text-[#1A2E20] mb-3">{t('disease.awaitingInput')}</h3>
                      <p className="text-[#2A4035]/80 text-base leading-relaxed">{t('disease.uploadPrompt')}</p>
                    </div>
                  </div>
                )}

                {status === "uploading" && (
                  <div className="h-full min-h-[400px] border border-emerald-500/20 bg-emerald-50 rounded-3xl p-10 flex flex-col justify-center">
                    <h3 className="text-emerald-800 font-bold mb-8 text-xl tracking-wider uppercase">{t('disease.diagnosticInitiated')}</h3>
                    <div className="space-y-6 text-[#2A4035] text-base font-medium">
                      <p className="flex items-center gap-4"><span className="text-emerald-500 animate-pulse">●</span> Normalizing image exposure...</p>
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="flex items-center gap-4"><span className="text-emerald-500 animate-pulse">●</span> Isolating leaf boundaries...</motion.p>
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="flex items-center gap-4"><span className="text-emerald-500 animate-pulse">●</span> Cross-referencing pathogen signatures...</motion.p>
                    </div>
                    
                    {/* Animated Loading Bar */}
                    <div className="mt-12 h-1.5 w-full bg-emerald-200/50 rounded-full overflow-hidden relative">
                      <motion.div 
                        className="absolute top-0 bottom-0 bg-emerald-600 rounded-full"
                        initial={{ left: "-20%", width: "20%" }}
                        animate={{ left: "100%", width: "20%" }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      />
                    </div>
                  </div>
                )}

                {status === "quality_rejected" && (
                  <div className="border border-red-200 bg-red-50 rounded-3xl p-10">
                    <div className="flex items-center gap-3 text-red-700 mb-6 font-bold text-xl uppercase tracking-wider">
                      <AlertTriangle className="h-6 w-6" /> Data Quality Rejected
                    </div>
                    <p className="text-red-900/80 text-base leading-relaxed mb-8">
                      {errorMessage === "blurry" ? t("disease.imageTooBlurry") : 
                       errorMessage === "too_dark" || errorMessage === "too_bright" ? t("disease.imageExposurePoor") : 
                       errorMessage}
                    </p>
                    <Button variant="outline" className="w-full sm:w-auto font-bold bg-white border-red-200 text-red-700 hover:bg-red-100 rounded-xl" onClick={clearSelection}>
                      ACKNOWLEDGE & RETAKE
                    </Button>
                  </div>
                )}

                {status === "needs_selection" && result?.candidates && (
                  <div className="bg-white border border-[#1A2E20]/10 shadow-sm rounded-3xl p-8">
                    <LeafCandidatePicker 
                      candidates={result.candidates}
                      onSelect={(idx) => runAnalysis(idx)}
                      onCancel={clearSelection}
                    />
                  </div>
                )}

                {status === "complete" && result && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-[#1A2E20]/10 bg-white rounded-3xl overflow-hidden shadow-2xl shadow-[#1A2E20]/10"
                  >
                    {/* Readout Header */}
                    <div className="p-8 border-b border-[#1A2E20]/10 bg-[#FAF9F6]">
                      <div className="flex justify-between items-start mb-6">
                        <ConfidenceBadge band={result.confidence_band || "gray"} />
                        <span className="text-xs text-[#2A4035]/60 font-bold tracking-widest uppercase">
                          Source: {result.prediction_source || "Neural Ensemble"}
                        </span>
                      </div>
                      <h2 className="text-4xl font-display font-extrabold text-[#1A2E20] mb-2">{result.diagnosis}</h2>
                      <p className="text-lg font-bold text-emerald-700">{t('disease.subject')}{result.crop}</p>
                    </div>

                    {/* Readout Body */}
                    <div className="p-8 space-y-10 bg-white">
                      
                      {/* Flex grid for stats */}
                      <div className="grid grid-cols-2 gap-6">
                        {result.severity && (
                          <div className="border border-[#1A2E20]/10 rounded-2xl p-5 bg-[#FAF9F6]">
                            <p className="text-xs text-[#2A4035]/60 font-bold uppercase tracking-widest mb-2">{t("disease.severity")}</p>
                            <p className="text-xl text-[#1A2E20] font-bold">{result.severity}</p>
                          </div>
                        )}
                        {result.visual_evidence && (
                          <div className="border border-[#1A2E20]/10 rounded-2xl p-5 bg-[#FAF9F6]">
                            <p className="text-xs text-[#2A4035]/60 font-bold uppercase tracking-widest mb-3">{t("disease.visualEvidence")}</p>
                            <div className="flex flex-wrap gap-2">
                              {result.visual_evidence.slice(0,2).map((ev, i) => (
                                <span key={i} className="text-xs bg-[#1A2E20]/5 text-[#1A2E20] font-semibold px-3 py-1.5 rounded-lg border border-[#1A2E20]/10">{ev}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {result.recommended_action && (
                        <div>
                          <p className="text-xs text-[#2A4035]/60 font-bold uppercase tracking-widest mb-3">{t('disease.interventionProtocol')}</p>
                          <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl">
                            <p className="text-emerald-900 text-base leading-relaxed font-medium">
                              {result.recommended_action}
                            </p>
                          </div>
                        </div>
                      )}

                      {result.top_predictions && result.top_predictions.length > 0 && (
                        <div className="pt-8 border-t border-[#1A2E20]/10">
                          <p className="text-xs text-[#2A4035]/60 font-bold uppercase tracking-widest mb-6">{t('disease.confidenceBreakdown')}</p>
                          <div className="opacity-90">
                            <TopPredictionsChart predictions={result.top_predictions} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Feedback Footer */}
                    <div className="p-6 bg-[#FAF9F6] border-t border-[#1A2E20]/10 flex flex-wrap gap-4">
                      <Button variant="outline" className="flex-1 font-bold text-sm rounded-xl border-[#1A2E20]/20 bg-white text-[#2A4035] hover:bg-[#1A2E20]/5" onClick={() => toast({title: "Data Logged", description: "Algorithm updated."})}>
                        <ThumbsUp className="mr-2 h-4 w-4" /> ACCURATE
                      </Button>
                      <Button variant="outline" className="flex-1 font-bold text-sm rounded-xl border-[#1A2E20]/20 bg-white text-[#2A4035] hover:bg-[#1A2E20]/5" onClick={() => toast({title: "Flagged", description: "Flagged for manual review."})}>
                        <ThumbsDown className="mr-2 h-4 w-4" /> INCORRECT
                      </Button>
                      {result.expert_recommended && (
                        <Button className="w-full mt-2 font-bold text-sm rounded-xl bg-[#1A2E20] hover:bg-[#2A4035] text-white h-12">
                          <UserCircle2 className="mr-2 h-5 w-5" /> ESCALATE TO AGRONOMIST
                        </Button>
                      )}
                    </div>

                  </motion.div>
                )}

              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
