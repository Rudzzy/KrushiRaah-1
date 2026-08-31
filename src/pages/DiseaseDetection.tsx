import { useState, useRef } from "react";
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

type Status = "idle" | "uploading" | "quality_rejected" | "needs_selection" | "complete" | "error";

export default function DiseaseDetection() {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<DiseasePrediction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      const response = await diseaseService.predict(file, selectedLeafIndex);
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
        <div className="container max-w-4xl py-8 space-y-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Disease Detection</h1>
            <p className="text-muted-foreground">
              Upload a photo of an infected leaf to get an AI-powered diagnosis and treatment plan.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Upload Section */}
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle>Image Upload</CardTitle>
                <CardDescription>Take a clear photo of the leaf</CardDescription>
              </CardHeader>
              <CardContent>
                {!file ? (
                  <div 
                    className="border-2 border-dashed rounded-lg p-12 text-center hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-sm font-medium mb-1">Click to upload or take a photo</p>
                    <p className="text-xs text-muted-foreground">JPEG, PNG up to 10MB</p>
                  </div>
                ) : (
                  <div className="relative rounded-lg overflow-hidden border">
                    <img 
                      src={previewUrl!} 
                      alt="Leaf preview" 
                      className="w-full h-64 object-cover"
                    />
                    <Button 
                      variant="destructive" 
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8 rounded-full"
                      onClick={clearSelection}
                    >
                      <X className="h-4 w-4" />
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
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  disabled={!file || status === "uploading" || status === "needs_selection" || status === "complete"}
                  onClick={() => runAnalysis()}
                >
                  {status === "uploading" ? (
                    <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Analyzing image...</>
                  ) : (
                    "Analyze Leaf"
                  )}
                </Button>
              </CardFooter>
            </Card>

            {/* Results Section */}
            <div className="space-y-6">
              {status === "idle" && (
                <Card className="h-full flex items-center justify-center bg-muted/30">
                  <CardContent className="text-center pt-6 text-muted-foreground">
                    <AlertCircle className="mx-auto h-12 w-12 mb-4 opacity-20" />
                    <p>Upload an image to see the analysis results here.</p>
                  </CardContent>
                </Card>
              )}

              {status === "quality_rejected" && (
                <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
                  <CardHeader>
                    <CardTitle className="text-red-800 dark:text-red-400 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" /> Image Quality Issue
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-red-700 dark:text-red-300">
                    {errorMessage === "blurry" ? (
                      <p>The image is too blurry for accurate detection. Please hold the camera steady and try again.</p>
                    ) : errorMessage === "too_dark" || errorMessage === "too_bright" ? (
                      <p>The image exposure is poor. Please ensure the leaf is well lit but not under glaring sunlight.</p>
                    ) : (
                      <p>{errorMessage}</p>
                    )}
                  </CardContent>
                  <CardFooter>
                    <Button variant="outline" className="w-full" onClick={clearSelection}>
                      Retake Photo
                    </Button>
                  </CardFooter>
                </Card>
              )}

              {status === "needs_selection" && result?.candidates && (
                <LeafCandidatePicker 
                  candidates={result.candidates}
                  onSelect={(idx) => runAnalysis(idx)}
                  onCancel={clearSelection}
                />
              )}

              {status === "complete" && result && (
                <Card className="overflow-hidden border-2 border-primary/20">
                  <CardHeader className="bg-primary/5 pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <ConfidenceBadge band={result.confidence_band || "gray"} />
                      {result.prediction_source && (
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                          {result.prediction_source} ENGINE
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-2xl">{result.diagnosis}</CardTitle>
                    <CardDescription className="capitalize font-medium text-primary">
                      Crop: {result.crop}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    {result.severity && (
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Severity</h4>
                        <p className="font-medium">{result.severity}</p>
                      </div>
                    )}

                    {result.visual_evidence && result.visual_evidence.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Visual Evidence</h4>
                        <div className="flex flex-wrap gap-2">
                          {result.visual_evidence.map((ev, i) => (
                            <span key={i} className="inline-flex bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm">
                              {ev}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.top_predictions && result.top_predictions.length > 0 && (
                      <TopPredictionsChart predictions={result.top_predictions} />
                    )}

                    {result.recommended_action && (
                      <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg border border-green-200 dark:border-green-900">
                        <h4 className="text-sm font-semibold text-green-800 dark:text-green-400 uppercase tracking-wider mb-2">Recommended Treatment</h4>
                        <p className="text-green-900 dark:text-green-300 text-sm leading-relaxed">
                          {result.recommended_action}
                        </p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex flex-col gap-4 bg-muted/30 pt-6">
                    <div className="w-full flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => toast({title: "Feedback recorded", description: "Thanks for improving the model!"})}>
                        <ThumbsUp className="mr-2 h-4 w-4" /> Accurate
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => toast({title: "Feedback recorded", description: "We will review this case."})}>
                        <ThumbsDown className="mr-2 h-4 w-4" /> Incorrect
                      </Button>
                    </div>
                    
                    {result.expert_recommended && (
                      <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                        <UserCircle2 className="mr-2 h-4 w-4" /> Escalate to Agricultural Expert
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )}

              {status === "error" && (
                <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
                  <CardHeader>
                    <CardTitle className="text-red-800 flex items-center gap-2">
                      <AlertCircle className="h-5 w-5" /> Analysis Failed
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-red-700">
                    <p>{errorMessage}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
}
