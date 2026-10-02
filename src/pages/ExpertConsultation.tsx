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
  Headset,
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

  // Step state
  const [step, setStep] = useState(0);
  const totalSteps = 4;

  // Form state
  const [problemType, setProblemType] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [description, setDescription] = useState(DEFAULT_MESSAGE);
  const [isRecording, setIsRecording] = useState(false);

  // Experts state
  const [experts, setExperts] = useState<ExpertInfo[]>([]);
  const [loadingExperts, setLoadingExperts] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<ExpertInfo | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<any>(null); // any for simple typing
  const chunksRef = useRef<BlobPart[]>([]);

  // Fetch experts when reaching step 3
  useEffect(() => {
    if (step === 3 && experts.length === 0) {
      fetchExperts();
    }
  }, [step]);

  const fetchExperts = async () => {
    setLoadingExperts(true);
    try {
      const res = await expertService.list();
      const filtered = res.data.filter((e: ExpertInfo) => e.is_active);
      setExperts(filtered);
    } catch {
      toast({ title: t("market.errorLoad"), variant: "destructive" });
    } finally {
      setLoadingExperts(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleNext = () => {
    if (step === 0 && !problemType) {
      toast({ title: t("expert.errorType"), variant: "destructive" });
      return;
    }
    if (step === 1 && uploading) {
      toast({ title: t("expert.errorWaitUpload"), variant: "destructive" });
      return;
    }
    if (step === 2 && !description.trim()) {
      toast({ title: t("expert.errorDesc"), variant: "destructive" });
      return;
    }
    if (step < totalSteps - 1) setStep(s => s + 1);
  };

  const handlePrev = () => {
    if (step > 0) setStep(s => s - 1);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: t("expert.errorSize"), variant: "destructive" });
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      setImageUrl(res.data.image_url);
    } catch {
      toast({ title: t("expert.errorUpload"), variant: "destructive" });
      removeImage();
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Pseudo-recording for demo purposes (actual STT would go here)
  const toggleRecording = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      setDescription(prev => prev + (prev.endsWith(" ") || prev === "" ? "" : " ") + "[Voice input transcribed here]");
    } else {
      setIsRecording(true);
      // Auto-stop after 3 seconds for demo
      setTimeout(() => {
        setIsRecording(false);
        setDescription(prev => prev + (prev.endsWith(" ") || prev === "" ? "" : " ") + "[Voice input transcribed here]");
      }, 3000);
    }
  }, [isRecording]);

  const handleSubmit = async () => {
    if (!user) {
      toast({ title: t("expert.errorAuth"), description: t("expert.errorAuthDesc") });
      navigate("/login?redirect=/consultation");
      return;
    }
    if (!selectedExpert) {
      toast({ title: t("expert.errorExpert"), variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await queryService.create({
        farmer_id: user.id || 1, // Fallback if id is missing in older sessions
        expert_id: selectedExpert.id,
        problem_type: problemType,
        description: description,
        image_url: imageUrl || "",
      });
      toast({
        title: t("expert.success"),
        description: t("expert.successDesc"),
      });

      // Construct WhatsApp message
      const text = `Namaste ${selectedExpert.name},\n\nI need help regarding a farming issue.\n*Category*: ${problemType}\n*Description*: ${description}\n\n${imageUrl ? `*Image*: ${imageUrl}` : ""}`;
      
      // Clean phone number (remove any non-digits, ensure country code)
      let phone = selectedExpert.phone.replace(/\D/g, "");
      if (phone.length === 10) phone = `91${phone}`;
      
      const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank");

      navigate("/dashboard");
    } catch {
      toast({ title: t("expert.errorSubmit"), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Render Steps
  // ---------------------------------------------------------------------------
  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{t("expert.step1Title", "What kind of problem?")}</h2>
              <p className="text-[#2A4035] dark:text-[#A0B0A5]">{t("expert.step1Desc", "Select a category so we can route you to the right expert.")}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {PROBLEM_TYPES.map((pt) => {
                const active = problemType === pt.key;
                return (
                  <button
                    key={pt.key}
                    onClick={() => setProblemType(pt.key)}
                    className={`flex flex-col items-center justify-center gap-4 p-8 border ${
                      active
                        ? "border-[#1A2E20] dark:border-white bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20]"
                        : "border-[#1A2E20]/10 dark:border-white/10 bg-white dark:bg-[#0A100C] text-[#2A4035] dark:text-[#E8E4D9] hover:bg-[#E8E4D9]/30 dark:hover:bg-white/5"
                    } transition-all duration-300`}
                  >
                    <pt.icon className={`h-10 w-10 ${active ? "text-white dark:text-[#1A2E20]" : "text-[#2A4035]/60 dark:text-[#A0B0A5]"}`} />
                    <span className="font-bold uppercase tracking-wider text-sm">{t(pt.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{t("expert.step2Title", "Add a photo (Optional)")}</h2>
              <p className="text-[#2A4035] dark:text-[#A0B0A5]">{t("expert.step2Desc", "A clear picture helps our experts diagnose the issue faster.")}</p>
            </div>
            {!imagePreview ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border border-dashed border-[#1A2E20]/20 dark:border-white/20 bg-white/50 dark:bg-[#0A100C]/50 p-16 flex flex-col items-center gap-6 hover:bg-[#E8E4D9]/30 dark:hover:bg-white/5 transition-colors"
              >
                <div className="bg-[#E8E4D9] dark:bg-white/10 rounded-full p-6">
                  <Upload className="h-10 w-10 text-[#2A4035] dark:text-[#A0B0A5]" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-1">{t("expert.uploadImage", "Upload Image")}</p>
                  <p className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60">{t("common.imageLimit", "JPG, PNG up to 5MB")}</p>
                </div>
              </button>
            ) : (
              <div className="relative border border-[#1A2E20]/10 dark:border-white/10 p-2 bg-white dark:bg-[#0A100C]">
                <img src={imagePreview} alt="Preview" className="w-full max-h-[400px] object-cover" />
                <button
                  onClick={removeImage}
                  className="absolute top-4 right-4 bg-rose-500 text-white p-2 hover:bg-rose-600 transition-colors shadow-lg"
                >
                  <X className="h-5 w-5" />
                </button>
                {uploading && (
                  <div className="absolute inset-0 bg-[#E8E4D9]/80 dark:bg-[#0F1612]/80 flex flex-col items-center justify-center">
                    <Loader2 className="h-10 w-10 animate-spin text-[#1A2E20] dark:text-[#E8E4D9] mb-4" />
                    <span className="font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9]">{t("expert.uploading", "Uploading...")}</span>
                  </div>
                )}
                {imageUrl && (
                  <div className="absolute bottom-4 left-4 bg-[#1A2E20] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg">
                    <CheckCircle2 className="h-4 w-4" />{t("expert.uploaded", "Uploaded")}
                  </div>
                )}
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
          </div>
        );

      case 2:
        return (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{t("expert.step3Title", "Describe the issue")}</h2>
              <p className="text-[#2A4035] dark:text-[#A0B0A5]">{t("expert.step3Desc", "Give details like when it started and what crops are affected.")}</p>
            </div>
            <div className="relative border border-[#1A2E20]/10 dark:border-white/10 bg-white dark:bg-[#0A100C]">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("expert.descriptionPlaceholder", "Type your issue here...")}
                className="min-h-[250px] p-6 text-lg bg-transparent border-none focus-visible:ring-0 resize-none"
              />
              <button
                onClick={toggleRecording}
                className={`absolute bottom-6 right-6 p-4 rounded-full transition-colors shadow-md ${
                  isRecording
                    ? "bg-rose-500 text-white animate-pulse"
                    : "bg-[#E8E4D9] dark:bg-white/10 text-[#1A2E20] dark:text-[#E8E4D9] hover:bg-[#1A2E20] hover:text-white"
                }`}
                title={isRecording ? "Stop recording" : "Start voice input"}
              >
                {isRecording ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </button>
            </div>
            {isRecording && (
              <p className="text-sm font-bold uppercase tracking-wider text-rose-500 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                {t("expert.recording", "Listening...")}
              </p>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{t("expert.step4Title", "Select an Expert")}</h2>
              <p className="text-[#2A4035] dark:text-[#A0B0A5]">{t("expert.step4Desc", "Choose an available expert for your consultation.")}</p>
            </div>

            {loadingExperts && (
              <div className="flex justify-center py-20">
                <Loader2 className="h-10 w-10 animate-spin text-[#1A2E20] dark:text-[#E8E4D9]" />
              </div>
            )}

            {!loadingExperts && experts.length === 0 && (
              <div className="text-center py-20 bg-white/50 dark:bg-[#0A100C]/50 border border-[#1A2E20]/10 dark:border-white/10 border-dashed text-[#2A4035] dark:text-[#A0B0A5]">
                <MessageSquareText className="h-12 w-12 mx-auto mb-4 opacity-40" />
                <p className="text-lg font-medium">{t("expert.noExperts", "No experts currently available")}</p>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              {experts.map((expert) => {
                const isSelected = selectedExpert?.id === expert.id;
                return (
                  <button
                    key={expert.id}
                    onClick={() => setSelectedExpert(expert)}
                    className={`text-left p-6 border transition-all duration-300 ${
                      isSelected
                        ? "border-[#1A2E20] dark:border-white bg-[#E8E4D9]/50 dark:bg-white/10 shadow-lg scale-[1.02]"
                        : "border-[#1A2E20]/10 dark:border-white/10 bg-white dark:bg-[#0A100C] hover:border-[#1A2E20]/30 hover:bg-[#E8E4D9]/20"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9]">{expert.name}</h3>
                      <div className="flex items-center gap-1 bg-amber-500/10 text-amber-700 dark:text-amber-500 px-3 py-1 text-xs font-bold">
                        <Star className="h-3 w-3 fill-current" /> {expert.rating.toFixed(1)}
                      </div>
                    </div>
                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2 text-sm font-medium text-[#2A4035] dark:text-[#A0B0A5]">
                        <Briefcase className="h-4 w-4 shrink-0" />
                        <span className="truncate">{expert.specialization.join(", ")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-[#2A4035] dark:text-[#A0B0A5]">
                        <Globe className="h-4 w-4 shrink-0" />
                        <span>{expert.languages.join(", ")}</span>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-[#E8E4D9]">
                        <span className="text-xs font-bold uppercase tracking-wider">{t("expert.contactMethod", "Contact via")}</span>
                        <div className="flex items-center gap-1 text-sm font-bold text-green-600 dark:text-green-400">
                          <MessageSquareText className="h-4 w-4" /> WhatsApp
                        </div>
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
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-white text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Headset className="h-4 w-4" /> Advisory
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("expert.title", "Expert Consultation")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] max-w-2xl mx-auto font-medium leading-relaxed">
              {t("expert.subtitle", "Connect with top agronomists to resolve your farming issues.")}
            </p>
          </div>
        </div>

        {/* PROGRESS INDICATOR */}
        <div className="w-full bg-white dark:bg-[#131A15] border-b border-[#1A2E20]/10 dark:border-white/10 py-6 px-8 flex justify-center">
           <div className="flex items-center max-w-2xl w-full gap-2">
             {[0, 1, 2, 3].map((i) => (
               <div key={i} className="flex-1">
                 <div className={`h-1.5 w-full transition-colors duration-500 ${
                   i < step ? 'bg-[#1A2E20] dark:bg-white' : 
                   i === step ? 'bg-[#1A2E20] dark:bg-white scale-y-[1.5]' : 
                   'bg-[#E8E4D9] dark:bg-white/10'
                 }`} />
                 <p className={`text-[10px] font-bold uppercase tracking-widest mt-3 hidden md:block ${
                   i <= step ? 'text-[#1A2E20] dark:text-white' : 'text-[#2A4035]/40 dark:text-[#A0B0A5]/40'
                 }`}>
                   {t(`expert.step${i+1}Title`)}
                 </p>
               </div>
             ))}
           </div>
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-4xl mx-auto p-8 md:p-16 flex-1 flex flex-col">
          <div className="flex-1">
            {renderStep()}
          </div>
          
          {/* NAVIGATION BUTTONS */}
          <div className="flex items-center justify-between mt-16 pt-8 border-t border-[#1A2E20]/10 dark:border-white/10">
            {step > 0 ? (
              <button
                onClick={handlePrev}
                className="px-8 py-4 border border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-sm hover:bg-white dark:hover:bg-[#0A100C] transition-colors shadow-sm"
              >
                {t("common.back", "Back")}
              </button>
            ) : (
              <div />
            )}

            {step < totalSteps - 1 ? (
              <button
                onClick={handleNext}
                className="px-10 py-4 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center shadow-md"
              >
                <>{t("common.next", "Next")} <ChevronRight className="ml-2 h-4 w-4" /></>
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting || !selectedExpert}
                className="px-10 py-4 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center shadow-md disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting && <Loader2 className="mr-3 h-5 w-5 animate-spin" />}
                {t("expert.submitBtn", "Submit & WhatsApp")}
              </button>
            )}
          </div>
        </div>

      </div>
    </AppLayout>
  );
};

export default ExpertConsultation;
