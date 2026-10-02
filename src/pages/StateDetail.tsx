import { useParams, Link } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { statesData } from "@/data/statesData";
import { getStateDetail } from "@/data/states";
import { ArrowLeft, MapPin, Layers, Sprout } from "lucide-react";

const StateDetail = () => {
  const { stateId } = useParams<{ stateId: string }>();
  const { t } = useLanguage();
  const detail = stateId ? getStateDetail(stateId) : null;
  const stateInfo = statesData.find((s) => s.id === stateId);

  /* ---- 404 fallback ---- */
  if (!detail || !stateInfo) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            {t("state.notFound")}
          </h2>
          <p className="text-muted-foreground mb-6">
            {t("state.notFoundDesc")}
          </p>
          <Link
            to="/dashboard"
            className="text-primary hover:underline flex items-center gap-1"
          >
            <ArrowLeft className="h-4 w-4" /> {t("common.backToDashboard")}
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="animate-fade-in">
        {/* ← Back link */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> {t("dashboard.statesTitle")}
        </Link>

        {/* Hero banner */}
        <div className="relative rounded-2xl overflow-hidden mb-10 bg-gradient-to-br from-primary/20 via-primary/10 to-background border border-border p-8 md:p-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-primary/15 rounded-lg p-2">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <span className="text-xs font-medium text-primary uppercase tracking-wider">
                {t("state.profile")}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-3">
              {t(`state.${stateId}.name`)}
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              {detail.stateId === "GJ" ? t("state.GJ.heroSubtitle") : t("state.placeholder.heroSubtitle").replace("{stateName}", t(`state.${stateId}.name`))}
            </p>
          </div>

          {/* Quick facts */}
          <div className="mt-8 flex flex-wrap gap-4">
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl px-4 py-3 flex items-start gap-2">
              <Layers className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                  {t("common.soilTypes")}
                </p>
                <p className="text-sm text-card-foreground">
                  {stateInfo.soils.map((s) => t(`soil.${s}`)).join(" · ")}
                </p>
              </div>
            </div>
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl px-4 py-3 flex items-start gap-2">
              <Sprout className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">
                  {t("common.majorCrops")}
                </p>
                <p className="text-sm text-card-foreground">
                  {stateInfo.crops.map((c) => t(`crop.${c}`)).join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ---- Alternating content containers ---- */}
        <div className="space-y-8 md:space-y-12 mb-16">
          {detail.sections.map((section) => {
            const isLeft = section.imagePosition === "left";

            return (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <div
                  className={`relative flex flex-col ${
                    isLeft ? "md:flex-row" : "md:flex-row-reverse"
                  } items-stretch gap-0`}
                >
                  {/* Image panel */}
                  <div className="md:w-[55%] shrink-0 relative rounded-2xl overflow-hidden min-h-[200px]">
                    {section.image ? (
                      <img
                        src={section.image}
                        alt={section.imageCaption || section.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-muted/40 to-secondary/30 flex items-center justify-center">
                        <div className="text-center text-muted-foreground/60">
                          <MapPin className="h-10 w-10 mx-auto mb-2 opacity-40" />
                          <p className="text-sm font-medium">{t("state.imagePlaceholder")}</p>
                        </div>
                      </div>
                    )}
                    {section.imageCaption && (
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent px-4 py-3">
                        <p className="text-xs text-white/80">{detail.stateId === "GJ" ? t(`state.GJ.${section.id}.caption`) : section.imageCaption}</p>
                      </div>
                    )}
                  </div>

                  {/* Text panel — overlaps image */}
                  <div
                    className={`md:w-[55%] relative z-10 ${
                      isLeft ? "md:-ml-[10%]" : "md:-mr-[10%]"
                    } mt-[-2rem] md:mt-0 mx-4 md:mx-0`}
                  >
                    <div className="bg-card/95 backdrop-blur-md border border-border rounded-2xl p-6 md:p-10 shadow-lg h-full flex flex-col justify-center">
                      <h3 className="text-xl md:text-2xl font-display font-bold text-card-foreground mb-4">
                        {detail.stateId === "GJ" ? t(`state.GJ.${section.id}.title`) : t(`state.placeholder.topic${section.id === 'topic-1' ? 1 : 2}.title`)}
                      </h3>
                      {(detail.stateId === "GJ" ? t(`state.GJ.${section.id}.body`) : t(`state.placeholder.topic${section.id === 'topic-1' ? 1 : 2}.body`)).split("\n\n").map((para: string, i: number) => (
                        <p
                          key={i}
                          className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4 last:mb-0"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

export default StateDetail;
