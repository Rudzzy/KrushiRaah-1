import { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  Upload,
  Mic,
  MicOff,
  ChevronRight,
  SkipForward,
  Leaf,
  Bug,
  Droplets,
  FlaskConical,
  Sprout,
  TrendingUp,
  Star,
  Phone,
  Globe,
  Briefcase,
  CheckCircle2,
  ImageIcon,
  X,
  MessageSquareText,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { expertService, queryService, uploadService } from "@/services/api";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const PROBLEM_TYPES = [
  { key: "Crop", icon: Sprout, labelKey: "expert.problemType.crop" },
  { key: "Disease", icon: Bug, labelKey: "expert.problemType.disease" },
  { key: "Fertilizer", icon: FlaskConical, labelKey: "expert.problemType.fertilizer" },
  { key: "Soil", icon: Droplets, labelKey: "expert.problemType.soil" },
  { key: "Seeds", icon: Leaf, labelKey: "expert.problemType.seeds" },
  { key: "Market", icon: TrendingUp, labelKey: "expert.problemType.market" },
];

const DEFAULT_MESSAGE = "Namaste, I need help regarding a farming issue.";

interface ExpertInfo {
  id: number;
  name: string;
  phone: string;
  languages: string[];
  specialization: string[];
  rating: number;
  is_active: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------
const StepIndicator = ({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) => {
  const { t } = useLanguage();
  const steps = [
    t("expert.step1Title"),
    t("expert.step2Title"),
    t("expert.step3Title"),
    t("expert.step4Title"),
  ];
  return (
    <div className="flex items-center gap-1 w-full mb-6">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div key={i} className="flex-1 flex flex-col gap-1">
          <div
            className={`h-2 rounded-full transition-colors duration-300 ${
              i < currentStep
                ? "bg-green-500"
                : i === currentStep
                ? "bg-amber-400"
                : "bg-muted"
            }`}
          />
          <span className="text-[10px] text-muted-foreground truncate hidden sm:block">
            {steps[i] || `Step ${i + 1}`}
          </span>
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const ExpertConsultation = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 4;

  // Step data
  const [problemType, setProblemType] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedExpert, setSelectedExpert] = useState<ExpertInfo | null>(null);
  const [experts, setExperts] = useState<ExpertInfo[]>([]);
  const [loadingExperts, setLoadingExperts] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Voice input
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---------------------------------------------------------------------------
  // Image handling
  // ---------------------------------------------------------------------------
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select an image file", variant: "destructive" });
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl(""); // will upload on next
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) return "";
    if (imageUrl) return imageUrl; // already uploaded
    setUploading(true);
    try {
      const res = await uploadService.uploadImage(imageFile);
      const url = res.data.image_url;
      setImageUrl(url);
      return url;
    } catch {
      toast({ title: t("expert.uploadFailed"), variant: "destructive" });
      return "";
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Voice recording
  // ---------------------------------------------------------------------------
  const toggleRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast({ title: "Speech recognition not supported in this browser", variant: "destructive" });
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setDescription(transcript);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  // ---------------------------------------------------------------------------
  // Expert fetching
  // ---------------------------------------------------------------------------
  const fetchExperts = useCallback(async () => {
    setLoadingExperts(true);
    try {
      const params: any = {};
      if (problemType) params.problem_type = problemType;
      const res = await expertService.list(params);
      setExperts(res.data);
    } catch {
      toast({ title: "Failed to load experts", variant: "destructive" });
    }
    setLoadingExperts(false);
  }, [problemType, toast]);

  useEffect(() => {
    if (currentStep === 3) {
      fetchExperts();
    }
  }, [currentStep, fetchExperts]);

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  const canGoNext = () => {
    switch (currentStep) {
      case 0:
        return !!problemType;
      case 1:
        return true; // optional
      case 2:
        return true; // optional
      case 3:
        return !!selectedExpert;
      default:
        return false;
    }
  };

  const handleNext = async () => {
    if (currentStep === 1 && imageFile && !imageUrl) {
      // Upload image before moving to next step
      await uploadImage();
    }
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  // ---------------------------------------------------------------------------
  // Skip: jump to submit with whatever data is available
  // ---------------------------------------------------------------------------
  const handleSkip = async () => {
    if (currentStep < 3) {
      // Jump to expert selection
      setCurrentStep(3);
    }
  };

  // ---------------------------------------------------------------------------
  // Submit → Log query + WhatsApp redirect
  // ---------------------------------------------------------------------------
  const handleSubmit = async () => {
    if (!selectedExpert) {
      toast({ title: t("expert.selectExpertRequired"), variant: "destructive" });
      return;
    }

    setSubmitting(true);

    // Upload image if not yet uploaded
    let finalImageUrl = imageUrl;
    if (imageFile && !imageUrl) {
      finalImageUrl = await uploadImage();
    }

    // Build message
    const pType = problemType || "General";
    const desc = description.trim() || DEFAULT_MESSAGE;
    const messageParts = [
      "Namaste Sir,",
      "",
      "I need help with the following:",
      "",
      `Problem Type: ${pType}`,
      `Description: ${desc}`,
    ];

    if (finalImageUrl) {
      messageParts.push("", `Image: ${finalImageUrl}`, "", "Please click the image link to view the crop condition.");
    }

    const messageText = messageParts.join("\n");

    // Log query to backend
    try {
      // We need farmer_id — use a placeholder approach since auth stores email not id
      // The backend will validate; if farmer_id is unavailable we log with id=0
      await queryService.create({
        farmer_id: 1, // TODO: use actual user id when auth provides it
        expert_id: selectedExpert.id,
        problem_type: pType,
        description: desc,
        image_url: finalImageUrl,
      });
    } catch {
      // Non-blocking — still redirect to WhatsApp even if logging fails
      console.error("Failed to log consultation query");
    }

    // WhatsApp redirect
    const phone = selectedExpert.phone.replace(/[^0-9]/g, "");
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, "_blank");

    setSubmitting(false);
    toast({ title: t("expert.sent") });

    // Reset
    setProblemType("");
    setImageFile(null);
    setImagePreview(null);
    setImageUrl("");
    setDescription("");
    setSelectedExpert(null);
    setCurrentStep(0);
  };

  // ---------------------------------------------------------------------------
  // Render steps
  // ---------------------------------------------------------------------------
  const renderStep = () => {
    switch (currentStep) {
      // STEP 1: Problem Type
      case 0:
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">{t("expert.step1Title")}</h2>
              <p className="text-sm text-muted-foreground mt-1">{t("expert.step1Desc")}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROBLEM_TYPES.map((pt) => {
                const active = problemType === pt.key;
                return (
                  <button
                    key={pt.key}
                    onClick={() => setProblemType(pt.key)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                      active
                        ? "border-primary bg-primary/10 shadow-md scale-[1.02]"
                        : "border-border bg-card hover:border-primary/40 hover:bg-secondary/50"
                    }`}
                  >
                    <pt.icon className={`h-8 w-8 ${active ? "text-primary" : "text-muted-foreground"}`} />
                    <span className={`text-sm font-medium ${active ? "text-primary" : "text-card-foreground"}`}>
                      {t(pt.labelKey)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      // STEP 2: Image Upload
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">{t("expert.step2Title")}</h2>
              <p className="text-sm text-muted-foreground mt-1">{t("expert.step2Desc")}</p>
            </div>

            {!imagePreview ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-border rounded-xl p-12 flex flex-col items-center gap-3 hover:border-primary/50 hover:bg-secondary/30 transition-colors"
              >
                <div className="bg-primary/10 rounded-full p-4">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <p className="text-sm font-medium text-card-foreground">{t("expert.uploadImage")}</p>
                <p className="text-xs text-muted-foreground">JPG, PNG up to 10MB</p>
              </button>
            ) : (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full max-h-64 object-contain rounded-xl border border-border"
                />
                <button
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1.5 shadow-lg"
                >
                  <X className="h-4 w-4" />
                </button>
                {uploading && (
                  <div className="absolute inset-0 bg-background/60 rounded-xl flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}
                {imageUrl && (
                  <div className="absolute bottom-2 left-2 bg-green-500 text-white rounded-full px-3 py-1 text-xs flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                  </div>
                )}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />
          </div>
        );

      // STEP 3: Description
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">{t("expert.step3Title")}</h2>
              <p className="text-sm text-muted-foreground mt-1">{t("expert.step3Desc")}</p>
            </div>

            <div className="relative">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("expert.descriptionPlaceholder")}
                className="min-h-[150px] pr-12"
              />
              <button
                onClick={toggleRecording}
                className={`absolute bottom-3 right-3 rounded-full p-2.5 transition-colors ${
                  isRecording
                    ? "bg-destructive text-destructive-foreground animate-pulse"
                    : "bg-primary/10 text-primary hover:bg-primary/20"
                }`}
                title={isRecording ? "Stop recording" : "Start voice input"}
              >
                {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </button>
            </div>

            {isRecording && (
              <p className="text-xs text-destructive flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                {t("expert.recording")}
              </p>
            )}
          </div>
        );

      // STEP 4: Expert Selection
      case 3:
        return (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">{t("expert.step4Title")}</h2>
              <p className="text-sm text-muted-foreground mt-1">{t("expert.step4Desc")}</p>
            </div>

            {loadingExperts && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {!loadingExperts && experts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquareText className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>{t("expert.noExperts")}</p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {experts.map((expert) => {
                const isSelected = selectedExpert?.id === expert.id;
                return (
                  <button
                    key={expert.id}
                    onClick={() => setSelectedExpert(expert)}
                    className={`text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-card-foreground">{expert.name}</h3>
                      <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="text-xs font-medium">{expert.rating.toFixed(1)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                      <Phone className="h-3 w-3" /> {expert.phone}
                    </p>

                    <div className="flex flex-wrap gap-1 mb-2">
                      {expert.languages.map((l) => (
                        <Badge key={l} variant="outline" className="text-[10px] py-0">{l}</Badge>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {expert.specialization.map((s) => (
                        <Badge key={s} className="text-[10px] py-0 bg-primary/10 text-primary border-0">{s}</Badge>
                      ))}
                    </div>

                    {isSelected && (
                      <div className="mt-2 flex items-center gap-1 text-primary text-xs font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selected
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto animate-fade-in">
        {/* Header with skip */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-display font-bold text-foreground">{t("expert.title")}</h1>
          {currentStep < 3 && (
            <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground">
              <SkipForward className="h-4 w-4 mr-1" />
              {t("expert.skip")}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground mb-4">{t("expert.subtitle")}</p>

        {/* Progress */}
        <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />

        {/* Step content */}
        <div className="bg-card border border-border rounded-xl p-6 shadow-card min-h-[300px]">
          {renderStep()}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            Back
          </Button>

          {currentStep < totalSteps - 1 ? (
            <Button onClick={handleNext} disabled={!canGoNext() || uploading}>
              {uploading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("expert.next")}
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!selectedExpert || submitting}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {t("expert.send")}
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default ExpertConsultation;
