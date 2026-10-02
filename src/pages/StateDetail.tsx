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
              {t(`state.${stateId}.heroSubtitle`, detail.heroSubtitle)}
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

        {/* ---- Grid of Cards ---- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-16">
          {detail.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 h-full">
              <div className="bg-card/80 backdrop-blur-md border border-border rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full group">
                
                {/* Square Image Area */}
                <div className="w-full aspect-square relative overflow-hidden bg-muted shrink-0">
                  {section.image ? (
                    <img
                      src={section.image}
                      alt={section.imageCaption || section.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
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
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent pt-12 pb-4 px-5">
                      <p className="text-xs font-medium tracking-wide text-white/90">{t(`state.${stateId}.${section.id}.imageCaption`, section.imageCaption)}</p>
                    </div>
                  )}
                </div>
                
                {/* Text Content */}
                <div className="p-6 md:p-8 flex flex-col flex-1">
                  <h3 className="text-xl font-display font-bold text-card-foreground mb-4 leading-tight">
                    {t(`state.${stateId}.${section.id}.title`, section.title)}
                  </h3>
                  <div className="space-y-3 flex-1">
                    {t(`state.${stateId}.${section.id}.body`, section.body).split("\n\n").map((para: string, i: number) => (
                      <p
                        key={i}
                        className="text-sm text-muted-foreground leading-relaxed"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
                
              </div>
            </section>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default StateDetail;
