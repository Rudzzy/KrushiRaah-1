import { statesData } from "@/data/statesData";
import { Layers, Sprout, ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "@/contexts/LanguageContext";

interface StateInfoCardsProps {
  highlightedState: string | null;
}

const StateInfoCards = ({ highlightedState }: StateInfoCardsProps) => {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {statesData.map((state) => (
        <div
          key={state.id}
          id={`state-${state.id}`}
          className={`bg-card border rounded-xl p-5 sm:p-6 shadow-card transition-all duration-500 ${highlightedState === state.id
              ? "border-primary ring-2 ring-primary/30 shadow-lg scale-[1.02]"
              : "border-border hover:shadow-card-hover hover:-translate-y-0.5"
            }`}
        >
          {/* Header */}
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-primary/10 rounded-lg p-2">
              <MapPin className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-base sm:text-lg font-display font-semibold text-card-foreground">
              {t(`state.${state.id}.name`)}
            </h3>
          </div>

          {/* Info rows */}
          <div className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Layers className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  {t("common.soilTypes")}
                </p>
                <p className="text-sm text-card-foreground leading-relaxed">
                  {state.soils.map((s) => t(`soil.${s}`)).join(" · ")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Sprout className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  {t("common.majorCrops")}
                </p>
                <p className="text-sm text-card-foreground leading-relaxed">
                  {state.crops.map((c) => t(`crop.${c}`)).join(" · ")}
                </p>
              </div>
            </div>
          </div>

          {/* Read more */}
          <Link
            to={`/state/${state.id}`}
            className="mt-4 text-xs sm:text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            {t("common.readMore")} <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ))}
    </div>
  );
};

export default StateInfoCards;
