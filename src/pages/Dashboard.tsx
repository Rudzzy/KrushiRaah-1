import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight, Sun, MapPin, TrendingUp, ScanSearch, Droplets, CloudRain, Headset, Sprout, Globe, Map, Activity, Store, Newspaper, Tractor } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useEffect } from "react";
import { PageTransition } from "@/components/ui/PageTransition";
import { useLocation } from "@/hooks/useLocation";
import { motion } from "framer-motion";

const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.7, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

const IntelligenceGrid = () => {
  const { t } = useLanguage();
  const { location, loading } = useLocation();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Manual formatting for Date/Time to ensure all 22 languages translate perfectly without browser Intl fallbacks
  const weekdayStr = t(`date.weekday.${now.getDay()}`);
  const monthStr = t(`date.month.${now.getMonth()}`);
  const dayNum = now.getDate();
  const dateStr = t("date.format")
    .replace("{weekday}", weekdayStr)
    .replace("{month}", monthStr)
    .replace("{day}", dayNum.toString());

  const hours24 = now.getHours();
  const hours12 = hours24 % 12 || 12;
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours24 >= 12 ? "PM" : "AM";
  const timeStr = `${hours12.toString().padStart(2, '0')}:${minutes} ${ampm}`;

  return (
    <div className="min-h-[calc(100vh-4rem)] relative w-full overflow-hidden bg-[#E8E4D9] dark:bg-[#0F1612] flex flex-col items-center transition-colors duration-700">
      
      {/* Background Color */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E8E4D9] via-[#FAF9F6] to-[#E8E4D9] dark:from-[#0F1612] dark:via-[#131A15] dark:to-[#0F1612] transition-colors duration-700" />

      {/* LAYER 3: Content - Full Bleed Grid */}
      <div className="relative z-10 w-full flex flex-col">
        
        {/* ROW 1: Unified Hero Header */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 flex flex-col xl:flex-row justify-between xl:items-end gap-16 transition-colors duration-700 bg-white/20 dark:bg-black/20">
          
          {/* Left: Time and Greeting */}
          <FadeIn className="flex flex-col justify-end">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-[#E8E4D9] text-sm font-semibold shadow-sm backdrop-blur-md mb-12 w-fit">
              <MapPin className="h-4 w-4" /> {loading ? t("dashboard.locating") : location?.city || t("dashboard.defaultLocation")}
            </div>
            <h1 className="font-display text-7xl md:text-[8rem] font-bold text-[#1A2E20] dark:text-[#E8E4D9] tracking-tighter leading-none mb-4">
              {timeStr}
            </h1>
            <p className="text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium">{dateStr}</p>
            <p className="text-[#2A4035] dark:text-[#A0B0A5] font-bold tracking-widest uppercase text-sm mt-8">{t('dashboard.greeting')}</p>
          </FadeIn>

          {/* Right: Massive Weather Data */}
          <FadeIn delay={0.1} className="flex flex-col xl:items-end xl:text-right">
            <Sun className="h-16 w-16 text-amber-500 mb-8" />
            <div className="flex items-baseline gap-4 mb-4">
              <span className="font-display text-8xl md:text-[10rem] font-bold text-[#1A2E20] dark:text-[#E8E4D9] tracking-tighter leading-none">28°</span>
            </div>
            <p className="text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium mb-10">{t('dashboard.weather.optimal')}</p>
            
            <div className="flex gap-4 md:gap-6">
              <div className="bg-white dark:bg-white/5 border border-[#1A2E20]/10 dark:border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center min-w-[140px] shadow-sm">
                <Droplets className="h-6 w-6 text-blue-600 dark:text-blue-400 mb-3" />
                <span className="text-sm font-medium text-[#2A4035] dark:text-[#A0B0A5] mb-1">{t("dashboard.weather.humidity")}</span>
                <span className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">65%</span>
              </div>
              <div className="bg-white dark:bg-white/5 border border-[#1A2E20]/10 dark:border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center min-w-[140px] shadow-sm">
                <CloudRain className="h-6 w-6 text-blue-600 dark:text-blue-400 mb-3" />
                <span className="text-sm font-medium text-[#2A4035] dark:text-[#A0B0A5] mb-1">{t("dashboard.weather.rainProb")}</span>
                <span className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">10%</span>
              </div>
            </div>
          </FadeIn>
        </div>

        

        {/* ROW 2: Atlas (Satellite) */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group bg-[#2A4035] dark:bg-[#0A100C] text-white hover:bg-[#1A2E20] dark:hover:bg-black transition-colors duration-700">
          <Link to="/atlas" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.2} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300 mb-6">
                  <Globe className="h-5 w-5" /> {t('dashboard.atlas.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-white mb-6">{t('dashboard.atlas.title')}</h3>
                <p className="text-xl text-white/70 font-medium leading-relaxed">{t('dashboard.atlas.desc')}</p>
              </div>
              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full bg-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-xl">
                  <Map className="h-8 w-8 text-white" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 3: AI Scanner */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group">
          <Link to="/disease" className="block w-full p-8 md:p-16 lg:p-24 bg-[#1A2E20] dark:bg-[#0A100C] text-white hover:bg-[#122216] dark:hover:bg-black transition-colors duration-700 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-12">
            <FadeIn delay={0.3} className="relative z-10 w-full flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-emerald-300 text-sm font-semibold uppercase tracking-wider mb-10 border border-emerald-400/20">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> {t('dashboard.disease.label')}
                  </div>
                  <h3 className="font-display text-5xl md:text-6xl font-bold leading-[1.1] mb-6">
                    {t('dashboard.disease.title1')}<br/>{t('dashboard.disease.title2')}<br/><span className="text-emerald-400">{t('dashboard.disease.title3')}</span>
                  </h3>
                  <p className="text-white/70 text-xl font-medium max-w-md">
                    {t('dashboard.disease.desc')}
                  </p>
                </div>

              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full bg-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-xl shadow-emerald-900/50">
                  <ScanSearch className="h-10 w-10 text-white" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 4: Crop Recommendation */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group bg-[#FAF9F6] dark:bg-[#131A15] hover:bg-white dark:hover:bg-[#1A2E20]/30 transition-colors duration-700">
          <Link to="/recommendation" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.4} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-500 mb-6">
                  <Sprout className="h-5 w-5" /> {t('dashboard.crop.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.crop.title')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.crop.desc')}</p>
              </div>
              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full border-2 border-amber-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-white transition-all duration-500 text-amber-600 dark:text-amber-500">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 5: Market Data */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group hover:bg-white/40 dark:hover:bg-black/20 transition-colors duration-700">
          <Link to="/market" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.5}>
              <div className="flex flex-col md:flex-row justify-between md:items-end mb-16 gap-8">
                <div>
                  <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-6">
                    <TrendingUp className="h-5 w-5" /> {t('dashboard.market.label')}
                  </div>
                  <h3 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{t('dashboard.market.title')}</h3>
                </div>
                <div className="text-lg font-bold text-[#2A4035] dark:text-[#A0B0A5] group-hover:text-[#1A2E20] dark:group-hover:text-white flex items-center shrink-0">
                  {t('dashboard.market.viewAll')} <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-2 transition-transform" />
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {[t('dashboard.market.wheat'), t('dashboard.market.cotton'), t('dashboard.market.soybean'), t('dashboard.market.maize')].map((crop, i) => (
                    <div key={crop} className="bg-white dark:bg-white/5 border border-[#1A2E20]/10 dark:border-white/10 rounded-2xl p-6 group-hover:shadow-md transition-shadow duration-500">
                      <p className="text-lg text-[#2A4035] dark:text-[#A0B0A5] font-medium mb-2">{crop}</p>
                      <p className="font-display text-4xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">₹{(2000 + i * 400).toLocaleString()}</p>
                      <p className="text-sm text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <TrendingUp className="h-4 w-4" /> +2.{i}%
                      </p>
                    </div>
                  ))}
                </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 6: Analysis & Soil Health */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group hover:bg-white/40 dark:hover:bg-black/20 transition-colors duration-700">
          <Link to="/analysis" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.6} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-6">
                  <Activity className="h-5 w-5" /> {t('dashboard.analysis.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.analysis.title')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.analysis.desc')}</p>
              </div>
              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full border-2 border-blue-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 text-blue-600 dark:text-blue-400">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 7: News & Schemes */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group bg-[#FAF9F6] dark:bg-transparent hover:bg-white dark:hover:bg-white/5 transition-colors duration-700">
          <Link to="/schemes" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.7} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 mb-6">
                  <Newspaper className="h-5 w-5" /> {t('dashboard.news.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.news.title')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.news.desc')}</p>
              </div>
              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full border-2 border-purple-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all duration-500 text-purple-600 dark:text-purple-400">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>
        {/* ROW 8: Marketplace */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group bg-[#1A2E20] dark:bg-[#131A15] text-white hover:bg-[#122216] dark:hover:bg-[#0A100C] transition-colors duration-700">
          <Link to="/marketplace" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={0.9} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#E8E4D9]/70 mb-6">
                  <Store className="h-5 w-5" /> {t('dashboard.market.commerceLabel')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-white mb-6">{t('dashboard.market.marketplaceTitle')}</h3>
                <p className="text-xl text-white/70 font-medium leading-relaxed">{t('dashboard.market.marketplaceDesc')}</p>
              </div>
              <div className="shrink-0">
                <div className="inline-flex items-center justify-center px-8 py-5 rounded-full bg-white text-[#1A2E20] text-lg font-bold group-hover:scale-105 transition-transform duration-500 shadow-xl">
                  {t('dashboard.market.browseMarket')} <ChevronRight className="h-5 w-5 ml-2" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 9: {t('dashboard.market.myListingsTitle')} */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 group bg-[#FAF9F6] dark:bg-transparent hover:bg-white dark:hover:bg-white/5 transition-colors duration-700">
          <Link to="/my-listings" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={1.0} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 mb-6">
                  <Store className="h-5 w-5" /> {t('dashboard.market.commerceLabel')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.market.myListingsTitle')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.market.myListingsDesc')}</p>
              </div>
              <div className="shrink-0">
                <div className="h-20 w-20 rounded-full border-2 border-rose-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-rose-600 group-hover:text-white transition-all duration-500 text-rose-600 dark:text-rose-400">
                  <ChevronRight className="h-8 w-8" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

        {/* ROW 10: My Farm (Management) */}
        <div className="w-full group hover:bg-white/40 dark:hover:bg-black/20 transition-colors duration-700 border-b border-[#1A2E20]/10 dark:border-white/10">
          <Link to="/my-farm" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={1.1} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-6">
                  <Tractor className="h-5 w-5" /> {t('dashboard.farm.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.farm.title')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.farm.desc')}</p>
              </div>
              <div className="shrink-0">
                <div className="inline-flex items-center justify-center px-8 py-5 rounded-full border-2 border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white text-lg font-bold group-hover:scale-105 group-hover:bg-[#1A2E20] dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-[#1A2E20] transition-all duration-500">
                  {t('dashboard.farm.goTo')} <ChevronRight className="h-5 w-5 ml-2" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>


        {/* ROW 12: Advisory */}
        <div className="w-full group hover:bg-white/40 dark:hover:bg-black/20 transition-colors duration-700 border-b border-[#1A2E20]/10 dark:border-white/10">
          <Link to="/consultation" className="block w-full p-8 md:p-16 lg:p-24">
            <FadeIn delay={1.2} className="flex flex-col md:flex-row md:items-center justify-between gap-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5] mb-6">
                  <Headset className="h-5 w-5" /> {t('dashboard.expert.label')}
                </div>
                <h3 className="font-display text-5xl md:text-6xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t('dashboard.expert.title')}</h3>
                <p className="text-xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">{t('dashboard.expert.desc')}</p>
              </div>
              
              <div className="shrink-0">
                <div className="inline-flex items-center justify-center px-8 py-5 rounded-full bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] text-lg font-bold group-hover:scale-105 transition-transform duration-500 shadow-xl">
                  {t('dashboard.expert.contact')} <ChevronRight className="h-5 w-5 ml-2" />
                </div>
              </div>
            </FadeIn>
          </Link>
        </div>

      </div>
    </div>
  );
};

const Dashboard = () => {
  return (
    <AppLayout>
      <PageTransition>
        <IntelligenceGrid />
      </PageTransition>
    </AppLayout>
  );
};

export default Dashboard;
