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
import { useLocation } from "@/hooks/useLocation";

const InfoPanel = () => {
  const { t } = useLanguage();
  const { location, loading } = useLocation();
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
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex items-center gap-2 sm:gap-4 group cursor-default">
        <div className="bg-primary/10 rounded-lg p-1.5 sm:p-2.5 hidden sm:block transition-all duration-300 group-hover:bg-primary group-hover:shadow-[0_0_20px_hsl(var(--primary)/0.6)]">
          <Clock className="h-5 w-5 text-primary transition-colors duration-300 group-hover:text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
            <CalendarDays className="h-3 w-3 shrink-0" /> {dateStr}
          </p>
          <p className="text-sm sm:text-xl font-display font-bold text-card-foreground tabular-nums">{timeStr}</p>
        </div>
      </div>

      {/* Weather */}
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex items-center gap-2 sm:gap-4 group cursor-default">
        <div className="bg-accent/20 rounded-lg p-1.5 sm:p-2.5 hidden sm:block transition-all duration-300 group-hover:bg-accent group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.6)]">
          <Sun className="h-5 w-5 text-accent-foreground transition-colors duration-300 group-hover:text-accent-foreground dark:group-hover:text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] sm:text-xs text-muted-foreground flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" /> {loading ? t("dashboard.loadingLocation", "Locating...") : (location?.city || t("dashboard.location"))}
          </p>
          <p className="text-sm sm:text-lg font-display font-semibold text-card-foreground truncate">{t("dashboard.partlyCloudy")}</p>
        </div>
      </div>

      {/* Temp & Humidity */}
      <div className="bg-card border border-border rounded-xl p-2 sm:p-4 flex flex-row items-center justify-between gap-1 sm:gap-4">
        <div className="flex items-center gap-1 sm:gap-2 group cursor-default">
          <div className="bg-destructive/10 rounded-lg p-1.5 hidden sm:block transition-all duration-300 group-hover:bg-destructive group-hover:shadow-[0_0_20px_hsl(var(--destructive)/0.6)]">
            <Thermometer className="h-4 w-4 text-destructive transition-colors duration-300 group-hover:text-destructive-foreground" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("dashboard.temp")}</p>
            <p className="text-sm sm:text-lg font-bold text-card-foreground">{formatNum(28)}°C</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 group cursor-default">
          <div className="bg-primary/10 rounded-lg p-1.5 hidden sm:block transition-all duration-300 group-hover:bg-primary group-hover:shadow-[0_0_20px_hsl(var(--primary)/0.6)]">
            <Droplets className="h-4 w-4 text-primary transition-colors duration-300 group-hover:text-primary-foreground" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("dashboard.humidity")}</p>
            <p className="text-sm sm:text-lg font-bold text-card-foreground">{formatNum(65)}%</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 group cursor-default">
          <div className="bg-blue-500/10 rounded-lg p-1.5 hidden sm:block transition-all duration-300 group-hover:bg-blue-500 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.6)]">
            <CloudRain className="h-4 w-4 text-blue-500 transition-colors duration-300 group-hover:text-white" />
          </div>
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
    color: "bg-destructive/10 text-destructive group-hover:bg-destructive group-hover:text-destructive-foreground dark:group-hover:shadow-[0_0_20px_hsl(var(--destructive)/0.6)] transition-all duration-300",
  },
  {
    titleKey: "feature.crop.title",
    descKey: "feature.crop.desc",
    icon: Sprout,
    path: "/recommendation",
    color: "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground dark:group-hover:shadow-[0_0_20px_hsl(var(--primary)/0.6)] transition-all duration-300",
  },
  {
    titleKey: "feature.market.title",
    descKey: "feature.market.desc",
    icon: TrendingUp,
    path: "/market",
    color: "bg-accent/20 text-accent-foreground group-hover:bg-accent group-hover:text-accent-foreground dark:group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.6)] transition-all duration-300 dark:group-hover:text-white",
  },
  {
    titleKey: "feature.analysis.title",
    descKey: "feature.analysis.desc",
    icon: FlaskConical,
    path: "/analysis",
    color: "bg-cyan-500/10 text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white dark:group-hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] transition-all duration-300",
  },
  {
    titleKey: "feature.news.title",
    descKey: "feature.news.desc",
    icon: Bell,
    path: "/news",
    color: "bg-purple-500/10 text-purple-600 group-hover:bg-purple-500 group-hover:text-white dark:group-hover:shadow-[0_0_20px_rgba(168,85,247,0.6)] transition-all duration-300",
  },
  {
    titleKey: "feature.expert.title",
    descKey: "feature.expert.desc",
    icon: Headset,
    path: "/consultation",
    color: "bg-green-500/10 text-green-600 group-hover:bg-green-500 group-hover:text-white dark:group-hover:shadow-[0_0_20px_rgba(34,197,94,0.6)] transition-all duration-300",
  },
  {
    titleKey: "feature.marketplace.title",
    descKey: "feature.marketplace.desc",
    icon: Store,
    path: "/marketplace",
    color: "bg-orange-500/10 text-orange-600 group-hover:bg-orange-500 group-hover:text-white dark:group-hover:shadow-[0_0_20px_rgba(249,115,22,0.6)] transition-all duration-300",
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
