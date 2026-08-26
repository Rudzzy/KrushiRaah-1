import { Link } from "react-router-dom";
import { Bug, Sprout, TrendingUp, FlaskConical, Sun, CloudRain, Clock, CalendarDays, MapPin, Thermometer, Droplets, Bell, Headset, Store } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useEffect, useCallback } from "react";
import farmHeroBg from "@/assets/farm-hero-bg.jpg";
import IndiaMap from "@/components/IndiaMap";
import StateInfoCards from "@/components/StateInfoCards";
import { PageTransition } from "@/components/ui/PageTransition";
import { StaggerContainer, StaggerItem } from "@/components/ui/StaggerContainer";

const InfoPanel = () => {
  const { t } = useLanguage();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const locale = t("app.locale");
  const numLocale = locale === "hi-IN" ? "hi-IN-u-nu-deva" : locale;
  const timeStr = now.toLocaleTimeString(numLocale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString(numLocale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const formatNum = (n: number | string) => Number(n).toLocaleString(numLocale);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 mb-6">
      {/* Date & Time */}
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex items-center gap-2 sm:gap-4">
        <div className="bg-primary/10 rounded-lg p-1.5 sm:p-2.5 hidden sm:block">
          <Clock className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
            <CalendarDays className="h-3 w-3 shrink-0" /> {dateStr}
          </p>
          <p className="text-sm sm:text-xl font-display font-bold text-card-foreground tabular-nums">{timeStr}</p>
        </div>
      </div>

      {/* Weather */}
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex items-center gap-2 sm:gap-4">
        <div className="bg-accent/20 rounded-lg p-1.5 sm:p-2.5 hidden sm:block">
          <Sun className="h-5 w-5 text-accent-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" /> {t("dashboard.location")}
          </p>
          <p className="text-sm sm:text-lg font-display font-semibold text-card-foreground truncate">{t("dashboard.partlyCloudy")}</p>
        </div>
      </div>

      {/* Temp & Humidity */}
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-6">
        <div className="flex items-center gap-1 sm:gap-2">
          <Thermometer className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("dashboard.temp")}</p>
            <p className="text-sm sm:text-lg font-bold text-card-foreground">{formatNum(28)}°C</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <Droplets className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("dashboard.humidity")}</p>
            <p className="text-sm sm:text-lg font-bold text-card-foreground">{formatNum(65)}%</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <CloudRain className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("dashboard.rain")}</p>
            <p className="text-sm sm:text-lg font-bold text-card-foreground">{formatNum(10)}%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const features = [
  {
    titleKey: "feature.disease.title",
    descKey: "feature.disease.desc",
    icon: Bug,
    path: "/disease",
    color: "bg-destructive/10 text-destructive",
  },
  {
    titleKey: "feature.crop.title",
    descKey: "feature.crop.desc",
    icon: Sprout,
    path: "/recommendation",
    color: "bg-primary/10 text-primary",
  },
  {
    titleKey: "feature.market.title",
    descKey: "feature.market.desc",
    icon: TrendingUp,
    path: "/market",
    color: "bg-accent/20 text-accent-foreground",
  },
  {
    titleKey: "feature.analysis.title",
    descKey: "feature.analysis.desc",
    icon: FlaskConical,
    path: "/analysis",
    color: "bg-secondary text-secondary-foreground",
  },
  {
    titleKey: "feature.news.title",
    descKey: "feature.news.desc",
    icon: Bell,
    path: "/news",
    color: "bg-primary/15 text-primary",
  },
  {
    titleKey: "feature.expert.title",
    descKey: "feature.expert.desc",
    icon: Headset,
    path: "/consultation",
    color: "bg-green-500/10 text-green-600",
  },
  {
    titleKey: "feature.marketplace.title",
    descKey: "feature.marketplace.desc",
    icon: Store,
    path: "/marketplace",
    color: "bg-orange-500/10 text-orange-600",
  },
];

const Dashboard = () => {
  const { t } = useLanguage();
  const [highlightedState, setHighlightedState] = useState<string | null>(null);

  const handleStateClick = useCallback((stateId: string) => {
    setHighlightedState(stateId);
    const el = document.getElementById(`state-${stateId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => setHighlightedState(null), 1500);
  }, []);

  return (
    <AppLayout>
      <PageTransition>
        <InfoPanel />

        <div
          className="relative rounded-2xl overflow-hidden mb-8 h-48 md:h-64 flex items-end"
          style={{ backgroundImage: `url(${farmHeroBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          <div className="relative z-10 p-6 md:p-8">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white">{t("dashboard.title")}</h1>
            <p className="text-white/80 mt-1">{t("dashboard.welcome")}</p>
          </div>
        </div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <StaggerItem key={f.path} className="h-full">
              <Link
                to={f.path}
                className="group bg-card border border-border rounded-xl p-6 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 block h-full"
              >
                <div className={`inline-flex rounded-xl p-3 mb-4 ${f.color}`}>
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-display font-semibold text-card-foreground mb-2">{t(f.titleKey)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(f.descKey)}</p>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* India Map Section */}
        <div className="mt-12">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-1">
            {t("dashboard.mapTitle")}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {t("dashboard.mapSubtitle")}
          </p>
          <IndiaMap onStateClick={handleStateClick} />
        </div>

        {/* State Agricultural Info Section */}
        <div className="mt-12">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-6">
            {t("dashboard.statesTitle")}
          </h2>
          <StateInfoCards highlightedState={highlightedState} />
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default Dashboard;
