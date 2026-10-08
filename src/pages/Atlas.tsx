import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useCallback } from "react";
import IndiaMap from "@/components/IndiaMap";
import { statesData } from "@/data/statesData";
import { PageTransition } from "@/components/ui/PageTransition";
import { Button } from "@/components/ui/button";
import { Layers, Sprout, ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Atlas = () => {
  const { t } = useLanguage();
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);

  const activeState = statesData.find((s) => s.id === (hoveredStateId || selectedStateId));

  const handleStateClick = useCallback((stateId: string) => {
    // Toggle off if already selected
    setSelectedStateId((prev) => (prev === stateId ? null : stateId));
  }, []);

  return (
    <AppLayout>
      <PageTransition>
        <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] dark:bg-[#0B0C0A] p-6 sm:p-12 relative overflow-hidden flex flex-col justify-center">
          
          {/* High-Tech Grid Background */}
          <div className="absolute inset-0 pointer-events-none opacity-10 dark:opacity-[0.03]" style={{ backgroundImage: "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)", backgroundSize: "4rem 4rem" }} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
          
          <div className="max-w-[1400px] w-full mx-auto relative z-10 flex-1 flex flex-col">
            
            {/* Header */}
            <div className="mb-12">
              <h1 className="text-6xl md:text-8xl font-display font-extrabold tracking-tighter text-foreground uppercase">
                {t("atlas.title")}
              </h1>
              <p className="text-xl text-muted-foreground font-light max-w-lg mt-4 leading-relaxed">
                {t("atlas.subtitle")}
              </p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Map Area */}
              <div className="lg:col-span-7 h-full min-h-[500px] flex items-center justify-center relative bg-white/40 dark:bg-black/40 backdrop-blur-3xl rounded-[2rem] border border-black/5 dark:border-white/5 p-8 shadow-2xl overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                <IndiaMap onStateHover={setHoveredStateId} onStateClick={handleStateClick} selectedStateId={selectedStateId} />
              </div>

              {/* Info Area */}
              <div className="lg:col-span-5 h-full flex flex-col justify-center">
                {activeState ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white/80 dark:bg-[#111310]/80 backdrop-blur-2xl border border-black/10 dark:border-white/10 rounded-[2rem] p-10 shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full pointer-events-none" />
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/5 dark:bg-white/5 text-foreground text-[10px] font-mono uppercase tracking-widest mb-8">
                      <MapPin className="h-3.5 w-3.5 text-primary" /> {t("atlas.selectedRegion")}
                    </div>
                    
                    <h3 className="text-5xl font-display font-extrabold text-foreground mb-10 uppercase tracking-tight">
                      {t(`state.${activeState.id}.name`)}
                    </h3>

                    <div className="space-y-8">
                      <div>
                        <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-4 flex items-center gap-3">
                          <Layers className="h-4 w-4" /> {t("atlas.dominantSoils")}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {activeState.soils.map((s) => (
                            <span key={s} className="px-4 py-2 bg-[#E8E4D9]/80 dark:bg-[#2A2E28]/50 text-foreground rounded-lg text-sm font-medium border border-black/5 dark:border-white/5">
                              {t(`soil.${s}`)}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-4 flex items-center gap-3">
                          <Sprout className="h-4 w-4" /> {t("atlas.majorCrops")}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {activeState.crops.map((c) => (
                            <span key={c} className="px-4 py-2 bg-[#D1E0D7] dark:bg-[#1A2620] text-[#142819] dark:text-[#E8E4D9] rounded-lg text-sm font-medium border border-[#A3C2B1] dark:border-[#2A4035]">
                              {t(`crop.${c}`)}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-12 pt-8 border-t border-black/10 dark:border-white/10">
                      <Link to={`/state/${activeState.id}`}>
                        <Button className="w-full rounded-xl h-14 bg-foreground text-background hover:bg-foreground/90 font-mono text-sm uppercase tracking-widest">
                          {t("atlas.viewAnalysis")} <ArrowRight className="h-4 w-4 ml-3" />
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-black/10 dark:border-white/10 rounded-[32px] opacity-60">
                    <MapPin className="h-12 w-12 text-muted-foreground mb-6" />
                    <h4 className="text-2xl font-display font-semibold text-foreground mb-3 uppercase tracking-tight">{t("atlas.selectTerritory")}</h4>
                    <p className="text-muted-foreground font-light max-w-xs">
                      {t("atlas.interactPrompt")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default Atlas;
