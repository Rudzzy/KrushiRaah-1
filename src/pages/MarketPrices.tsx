import { useEffect, useState, useMemo } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { marketService } from "@/services/api";
import { Loader2, TrendingUp, Download, MapPin, Search, ArrowUpDown, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocation } from "@/hooks/useLocation";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts";

interface MarketPrice {
  crop: string;
  price_per_quintal: number;
  market: string;
  state?: string;
  district?: string;
  arrival_date?: string;
  modal_price?: number;
}

interface TrendData {
  date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
}

// Module-level cache to persist data when component unmounts
const viewCache = {
  prices: [] as MarketPrice[],
  trendData: [] as TrendData[],
  nearestPrices: [] as MarketPrice[],
  compareData: [] as MarketPrice[],
  filters: { state: "", district: "", commodity: "" },
  trendCommodity: "Wheat",
  trendMarket: "",
  nearestState: "",
  nearestDistrict: "",
  compareCommodity: "Wheat",
  compareMarketsStr: "Delhi, Punjab",
  page: 1,
  sort: "",
  activeTab: "browse",
  searchQuery: "",
  hasLoadedBrowse: false,
  hasLoadedTrend: false,
  hasLoadedNearest: false,
  hasLoadedCompare: false,
};

const MarketPrices = () => {
  const [activeTab, setActiveTab] = useState(viewCache.activeTab);
  const { toast } = useToast();
  const { t } = useLanguage();

  // Browse State
  const [prices, setPrices] = useState<MarketPrice[]>(viewCache.prices);
  const [browseLoading, setBrowseLoading] = useState(!viewCache.hasLoadedBrowse);
  const [filters, setFilters] = useState(viewCache.filters);
  const [sort, setSort] = useState<string>(viewCache.sort);
  const [page, setPage] = useState(viewCache.page);
  const [searchQuery, setSearchQuery] = useState(viewCache.searchQuery);

  // Trend State
  const [trendData, setTrendData] = useState<TrendData[]>(viewCache.trendData);
  const [trendLoading, setTrendLoading] = useState(!viewCache.hasLoadedTrend);
  const [trendCommodity, setTrendCommodity] = useState(viewCache.trendCommodity);
  const [trendMarket, setTrendMarket] = useState(viewCache.trendMarket);

  // Nearest State
  const { location, loading: locationLoading } = useLocation();
  const [nearestPrices, setNearestPrices] = useState<MarketPrice[]>(viewCache.nearestPrices);
  const [nearestLoading, setNearestLoading] = useState(!viewCache.hasLoadedNearest);
  const [nearestState, setNearestState] = useState(viewCache.nearestState);
  const [nearestDistrict, setNearestDistrict] = useState(viewCache.nearestDistrict);

  // Compare State
  const [compareCommodity, setCompareCommodity] = useState(viewCache.compareCommodity);
  const [compareMarketsStr, setCompareMarketsStr] = useState(viewCache.compareMarketsStr);
  const [compareData, setCompareData] = useState<MarketPrice[]>(viewCache.compareData);
  const [compareLoading, setCompareLoading] = useState(!viewCache.hasLoadedCompare);

  // Persist state to cache on unmount or change
  useEffect(() => {
    viewCache.prices = prices;
    viewCache.trendData = trendData;
    viewCache.nearestPrices = nearestPrices;
    viewCache.compareData = compareData;
    viewCache.filters = filters;
    viewCache.trendCommodity = trendCommodity;
    viewCache.trendMarket = trendMarket;
    viewCache.nearestState = nearestState;
    viewCache.nearestDistrict = nearestDistrict;
    viewCache.compareCommodity = compareCommodity;
    viewCache.compareMarketsStr = compareMarketsStr;
    viewCache.page = page;
    viewCache.sort = sort;
    viewCache.activeTab = activeTab;
    viewCache.searchQuery = searchQuery;
  }, [prices, trendData, nearestPrices, compareData, filters, trendCommodity, trendMarket, nearestState, nearestDistrict, compareCommodity, compareMarketsStr, page, sort, activeTab, searchQuery]);

  const fetchBrowse = async (force = false) => {
    if (!force && viewCache.hasLoadedBrowse) {
      setBrowseLoading(false);
      return;
    }
    setBrowseLoading(true);
    try {
      const res = await marketService.getPrices({ ...filters, sort, page, limit: 20 });
      setPrices(res.data);
      viewCache.hasLoadedBrowse = true;
    } catch {
      toast({ title: t("market.errorLoad", "Failed to load prices"), variant: "destructive" });
    } finally {
      setBrowseLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "browse") fetchBrowse();
  }, [activeTab, sort, page]);

  const handleSearchBrowse = () => {
    setPage(1); // Reset page on search
    fetchBrowse(true);
  };

  const fetchTrend = async (force = false) => {
    if (!trendCommodity) return;
    if (!force && viewCache.hasLoadedTrend) {
      setTrendLoading(false);
      return;
    }
    setTrendLoading(true);
    try {
      const res = await marketService.getTrend({ commodity: trendCommodity, market: trendMarket });
      setTrendData(res.data);
      viewCache.hasLoadedTrend = true;
    } catch {
      toast({ title: t("market.errorLoad", "Failed to load trend"), variant: "destructive" });
    } finally {
      setTrendLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "trend") fetchTrend();
  }, [activeTab]);

  const handleUpdateTrend = () => fetchTrend(true);

  const fetchNearest = async (force = false) => {
    if (!force && viewCache.hasLoadedNearest) {
      setNearestLoading(false);
      return;
    }
    setNearestLoading(true);
    try {
      const targetState = nearestState || location?.state;
      const targetDistrict = nearestDistrict || location?.district;
      const res = await marketService.getNearest({ state: targetState, district: targetDistrict });
      setNearestPrices(res.data);
      viewCache.hasLoadedNearest = true;
    } catch {
      toast({ title: t("market.errorLoad", "Failed to load nearby prices"), variant: "destructive" });
    } finally {
      setNearestLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "nearest" && !locationLoading) {
      if (!nearestState && location?.state) setNearestState(location.state);
      if (!nearestDistrict && location?.district) setNearestDistrict(location.district);
      fetchNearest();
    }
  }, [activeTab, locationLoading, location]);

  const handleUpdateNearest = () => fetchNearest(true);

  const fetchCompare = async (force = false) => {
    if (!compareCommodity || !compareMarketsStr) return;
    if (!force && viewCache.hasLoadedCompare) {
      setCompareLoading(false);
      return;
    }
    setCompareLoading(true);
    try {
      const res = await marketService.compareMarkets({ commodity: compareCommodity, markets: compareMarketsStr });
      setCompareData(res.data);
      viewCache.hasLoadedCompare = true;
    } catch {
      toast({ title: t("market.errorLoad", "Failed to compare markets"), variant: "destructive" });
    } finally {
      setCompareLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "compare") fetchCompare();
  }, [activeTab]);

  const handleUpdateCompare = () => fetchCompare(true);

  const handleExport = async () => {
    try {
      const res = await marketService.exportCsv({ ...filters, sort });
      const url = window.URL.createObjectURL(new Blob([res.data as unknown as BlobPart]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'market_prices.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast({ title: t("market.errorExport", "Failed to export CSV"), variant: "destructive" });
    }
  };

  const handleSort = (key: string) => {
    const newSort = sort === key ? "" : key;
    setSort(newSort);
    // Sort changes will trigger fetch automatically via useEffect
    viewCache.hasLoadedBrowse = false; // Force refetch on sort change
  };

  const renderTable = (data: MarketPrice[], loading: boolean, isBrowseTab = false) => {
    if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-[#1A2E20] dark:text-[#E8E4D9]" /></div>;
    if (data.length === 0) return <p className="text-center py-20 text-[#2A4035] dark:text-[#A0B0A5] text-lg font-medium">{t("market.noData", "No recent data for this market/commodity")}</p>;

    // Local Search Filtering for quick filtering on top of server data
    const filteredData = isBrowseTab && searchQuery
      ? data.filter(p => 
          p.crop.toLowerCase().includes(searchQuery.toLowerCase()) || 
          p.market.toLowerCase().includes(searchQuery.toLowerCase()) || 
          (p.state && p.state.toLowerCase().includes(searchQuery.toLowerCase()))
        )
      : data;

    return (
      <div className="space-y-6">
        {isBrowseTab && (
          <div className="flex items-center justify-between">
             <div className="relative max-w-md w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 dark:text-[#A0B0A5]/50" />
                <Input 
                  placeholder={t("market.localSearch", "Search in results...")} 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  className="pl-12 bg-white dark:bg-[#0A100C] border-[#1A2E20]/10 dark:border-white/10 h-14 text-lg shadow-sm focus:border-emerald-500 focus:ring-emerald-500 transition-colors"
                />
             </div>
          </div>
        )}
        <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-[#1A2E20]/10 dark:border-white/10 bg-[#E8E4D9]/30 dark:bg-white/5">
                <th className="text-left px-8 py-5 text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.crop", "Crop")}</th>
                <th className="text-left px-8 py-5 text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.marketName", "Market")}</th>
                <th className="text-left px-8 py-5 text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.state", "State")}</th>
                <th className="text-left px-8 py-5 text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70 cursor-pointer hover:text-emerald-600 transition-colors" onClick={() => isBrowseTab && handleSort("date")}>
                  {t("market.arrivalDate", "Arrival Date")} {isBrowseTab && sort === "date" && <ArrowUpDown className="inline h-3 w-3 ml-1" />}
                </th>
                <th className="text-right px-8 py-5 text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70 cursor-pointer hover:text-emerald-600 transition-colors" onClick={() => isBrowseTab && handleSort("price_desc")}>
                  {t("market.price", "Price (₹/Q)")} {isBrowseTab && sort.startsWith("price") && <ArrowUpDown className="inline h-3 w-3 ml-1" />}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((p, i) => (
                <tr key={i} className="border-b border-[#1A2E20]/10 dark:border-white/10 last:border-0 hover:bg-[#E8E4D9]/30 dark:hover:bg-white/5 transition-colors">
                  <td className="px-8 py-5 font-display text-xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{p.crop}</td>
                  <td className="px-8 py-5 text-lg font-medium text-[#2A4035] dark:text-[#A0B0A5]">{p.market}</td>
                  <td className="px-8 py-5 text-lg text-[#2A4035]/80 dark:text-[#A0B0A5]/80">{p.state}</td>
                  <td className="px-8 py-5 text-[#2A4035]/60 dark:text-[#A0B0A5]/60">{p.arrival_date || "N/A"}</td>
                  <td className="px-8 py-5 text-right font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400">₹{p.price_per_quintal?.toLocaleString() || "N/A"}</td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                 <tr>
                    <td colSpan={5} className="px-8 py-12 text-center text-[#2A4035] dark:text-[#A0B0A5] font-medium">{t("market.noMatches", "No matches found")}</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {isBrowseTab && (
           <div className="flex items-center justify-between mt-6 bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 px-6 py-4 shadow-sm">
              <span className="text-sm font-bold uppercase tracking-wider text-[#2A4035] dark:text-[#A0B0A5]">{t('marketPrices.page')}{page}</span>
              <div className="flex gap-4">
                 <button className="flex items-center text-sm font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] disabled:opacity-50 transition-opacity" onClick={() => { setPage(Math.max(1, page - 1)); viewCache.hasLoadedBrowse = false; }} disabled={page === 1}>
                    <ChevronLeft className="h-5 w-5 mr-1" /> {t("market.prev", "Prev")}
                 </button>
                 <button className="flex items-center text-sm font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] disabled:opacity-50 transition-opacity" onClick={() => { setPage(page + 1); viewCache.hasLoadedBrowse = false; }} disabled={data.length < 20}>
                    {t("market.next", "Next")} <ChevronRight className="h-5 w-5 ml-1" />
                 </button>
              </div>
           </div>
        )}
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 flex flex-col md:flex-row md:items-end justify-between gap-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-emerald-700 dark:text-emerald-400 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <TrendingUp className="h-4 w-4" /> Live Market Pulse
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("market.title", "Live Market Prices")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">
              {t("market.subtitle", "Track live mandi prices powered by AGMARKNET")}
            </p>
          </div>
          {activeTab === "browse" && (
            <button onClick={handleExport} className="shrink-0 flex items-center justify-center px-8 py-4 bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-sm hover:bg-[#1A2E20] dark:hover:bg-white hover:text-white dark:hover:text-[#1A2E20] transition-colors shadow-sm">
              <Download className="h-5 w-5 mr-3" /> {t("market.exportCsv", "Export CSV")}
            </button>
          )}
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-7xl mx-auto p-8 md:p-16">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-12 flex flex-wrap gap-2 md:gap-4 bg-transparent h-auto p-0 border-b border-[#1A2E20]/10 dark:border-white/10 w-full justify-start rounded-none pb-px">
              {['browse', 'trend', 'nearest', 'compare'].map(tab => (
                <TabsTrigger 
                  key={tab} 
                  value={tab} 
                  className={`px-6 py-4 text-sm font-bold uppercase tracking-wider rounded-none border-b-2 data-[state=active]:border-[#1A2E20] dark:data-[state=active]:border-white data-[state=active]:text-[#1A2E20] dark:data-[state=active]:text-white text-[#2A4035]/60 dark:text-[#A0B0A5]/60 data-[state=active]:bg-transparent bg-transparent shadow-none data-[state=active]:shadow-none transition-all`}
                >
                  {t(`market.tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`)}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="browse" className="space-y-8 animate-fade-in">
              <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-6 shadow-sm flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.filterCommodity", "Commodity")}</label>
                  <Input placeholder="e.g., Wheat" value={filters.commodity} onChange={(e) => setFilters({ ...filters, commodity: e.target.value })} className="bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.filterState", "State")}</label>
                  <Input placeholder="e.g., Maharashtra" value={filters.state} onChange={(e) => setFilters({ ...filters, state: e.target.value })} className="bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.filterDistrict", "District")}</label>
                  <div className="flex gap-4">
                    <Input placeholder="e.g., Pune" value={filters.district} onChange={(e) => setFilters({ ...filters, district: e.target.value })} className="flex-1 bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                    <button onClick={handleSearchBrowse} className="shrink-0 h-14 px-8 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center justify-center shadow-md">
                      <Search className="h-5 w-5 md:mr-2" /><span className="hidden md:inline">{t("market.fetch")}</span>
                    </button>
                  </div>
                </div>
              </div>
              {renderTable(prices, browseLoading, true)}
            </TabsContent>

            <TabsContent value="trend" className="space-y-8 animate-fade-in">
              <div className="flex flex-col md:flex-row gap-6 mb-8 bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-6 shadow-sm">
                <div className="flex-1 space-y-2">
                   <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.filterCommodity", "Commodity")}</label>
                   <Input placeholder="Wheat" value={trendCommodity} onChange={(e) => setTrendCommodity(e.target.value)} className="bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                </div>
                <div className="flex-[2] space-y-2">
                   <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.marketOptional", "Market (Optional)")}</label>
                   <div className="flex gap-4">
                      <Input placeholder="e.g., Azadpur" value={trendMarket} onChange={(e) => setTrendMarket(e.target.value)} className="flex-1 bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                      <button onClick={handleUpdateTrend} className="shrink-0 h-14 px-8 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center justify-center shadow-md">
                        <RefreshCw className={`h-5 w-5 md:mr-2 ${trendLoading ? 'animate-spin' : ''}`} /><span className="hidden md:inline">{t("market.updateChart", "Update Chart")}</span>
                      </button>
                   </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 shadow-sm p-8 h-[500px]">
                {trendLoading ? (
                  <div className="h-full flex items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-[#1A2E20] dark:text-[#E8E4D9]" /></div>
                ) : trendData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-[#2A4035] dark:text-[#A0B0A5] text-xl font-medium">{t("market.noData", "No recent data for this market/commodity")}</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(26, 46, 32, 0.1)" vertical={false} />
                      <XAxis dataKey="date" stroke="#2A4035" fontSize={14} tickLine={false} axisLine={false} dy={10} />
                      <YAxis stroke="#2A4035" fontSize={14} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} dx={-10} />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'var(--tw-colors-white)', borderColor: 'rgba(26, 46, 32, 0.1)', borderRadius: '0px', padding: '16px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                        itemStyle={{ color: '#1A2E20', fontWeight: 'bold', fontSize: '16px' }}
                        labelStyle={{ color: '#2A4035', marginBottom: '8px', textTransform: 'uppercase', fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.05em' }}
                        formatter={(val: number) => [`₹${val}`, 'Price']}
                      />
                      <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                      <Line type="monotone" name={t("market.modalPrice", "Modal Price")} dataKey="modal_price" stroke="#10b981" strokeWidth={4} dot={{ r: 6, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 8 }} />
                      <Line type="monotone" name={t("market.minPrice", "Min Price")} dataKey="min_price" stroke="#9ca3af" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                      <Line type="monotone" name={t("market.maxPrice", "Max Price")} dataKey="max_price" stroke="#6366f1" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </TabsContent>

            <TabsContent value="nearest" className="space-y-8 animate-fade-in">
               <div className="bg-emerald-900 text-white dark:bg-emerald-400 dark:text-[#0A100C] p-8 md:p-12 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                  <div className="flex items-start gap-6">
                     <div className="bg-white/20 dark:bg-black/10 p-4 rounded-full mt-1">
                        <MapPin className="h-8 w-8" />
                     </div>
                     <div>
                        <h3 className="font-bold uppercase tracking-widest text-sm opacity-80 mb-2">{t("market.detectedLocation", "Detected Location")}</h3>
                        <p className="font-display text-4xl md:text-5xl font-bold">
                          {locationLoading ? t("dashboard.loadingLocation", "Locating...") : (location?.source === 'error' ? t("market.locationError", "Location Unknown") : `${location?.city || location?.district}, ${location?.state}`)}
                        </p>
                     </div>
                  </div>
                  <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto bg-white/10 dark:bg-black/5 p-4 md:p-6 backdrop-blur-sm">
                     <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest opacity-80">{t("market.filterState", "State Override")}</label>
                       <Input value={nearestState} onChange={(e) => setNearestState(e.target.value)} className="w-full md:w-48 bg-white/20 dark:bg-black/10 border-none text-white dark:text-[#0A100C] h-12 text-lg placeholder:text-white/50 dark:placeholder:text-black/50" />
                     </div>
                     <div className="space-y-2">
                       <label className="text-[10px] font-bold uppercase tracking-widest opacity-80">{t("market.filterDistrict", "District Override")}</label>
                       <Input value={nearestDistrict} onChange={(e) => setNearestDistrict(e.target.value)} className="w-full md:w-48 bg-white/20 dark:bg-black/10 border-none text-white dark:text-[#0A100C] h-12 text-lg placeholder:text-white/50 dark:placeholder:text-black/50" />
                     </div>
                     <div className="space-y-2 flex items-end">
                       <button onClick={handleUpdateNearest} className="w-full h-12 px-8 bg-white dark:bg-[#0A100C] text-emerald-900 dark:text-emerald-400 font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform shadow-md">
                         {t("market.update", "Update")}
                       </button>
                     </div>
                  </div>
               </div>
               
               <div className="flex items-center gap-4 mb-6 mt-12">
                 <div className="h-px bg-[#1A2E20]/10 dark:bg-white/10 flex-1" />
                 <h3 className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{t("market.nearbyMarkets", "Prices at Nearby Markets")}</h3>
                 <div className="h-px bg-[#1A2E20]/10 dark:bg-white/10 flex-1" />
               </div>
               {renderTable(nearestPrices, nearestLoading)}
            </TabsContent>

            <TabsContent value="compare" className="space-y-8 animate-fade-in">
              <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-10 shadow-sm mb-12">
                 <div className="flex items-center gap-4 mb-8">
                   <div className="h-12 w-12 rounded-full bg-[#E8E4D9] dark:bg-white/5 flex items-center justify-center shrink-0">
                     <ArrowUpDown className="h-5 w-5 text-[#2A4035] dark:text-[#A0B0A5]" />
                   </div>
                   <div>
                     <h2 className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{t('marketPrices.comparison')}</h2>
                     <p className="text-sm text-[#2A4035] dark:text-[#A0B0A5]">{t("market.compareInstructions", "Enter a commodity and 2-4 markets separated by commas to compare current prices.")}</p>
                   </div>
                 </div>

                 <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.commodity", "Commodity")}</label>
                       <Input placeholder="e.g. Wheat" value={compareCommodity} onChange={(e) => setCompareCommodity(e.target.value)} className="bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg" />
                    </div>
                    <div className="flex-[2] space-y-2">
                       <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("market.marketsToCompare", "Markets (comma separated)")}</label>
                       <div className="flex gap-4">
                         <Input placeholder="e.g. Delhi, Punjab" value={compareMarketsStr} onChange={(e) => setCompareMarketsStr(e.target.value)} className="bg-[#E8E4D9]/30 dark:bg-white/5 border-none h-14 text-lg flex-1" />
                         <button onClick={handleUpdateCompare} className="shrink-0 h-14 px-10 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center justify-center shadow-md">
                           {t("market.compareBtn", "Compare")}
                         </button>
                       </div>
                    </div>
                 </div>
              </div>
              
              {compareData.length > 0 && !compareLoading && (
                 <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {compareData.map((p, i) => (
                       <div key={i} className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-md relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500">
                          <div className="absolute top-0 left-0 w-2 h-full bg-[#1A2E20] dark:bg-white" />
                          <div className="pl-4">
                            <h4 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9] mb-1">{p.market}</h4>
                            <p className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60 mb-8">{p.state}</p>
                            <div className="flex flex-col mb-8">
                               <span className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035] dark:text-[#A0B0A5] mb-2">{t("market.price")}</span>
                               <div className="flex items-baseline gap-1 text-emerald-700 dark:text-emerald-400">
                                 <span className="font-display text-5xl font-bold">₹{p.price_per_quintal?.toLocaleString() || "N/A"}</span>
                                 <span className="text-lg font-bold">/Q</span>
                               </div>
                            </div>
                            <div className="space-y-3 pt-6 border-t border-[#1A2E20]/10 dark:border-white/10">
                              <div className="flex justify-between items-center text-sm font-medium">
                                 <span className="text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("market.modalPrice", "Modal Price")}</span>
                                 <span className="text-[#1A2E20] dark:text-[#E8E4D9] font-bold text-base">₹{p.modal_price || "N/A"}</span>
                              </div>
                              <div className="flex justify-between items-center text-sm font-medium">
                                 <span className="text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("market.arrivalDate", "Arrival Date")}</span>
                                 <span className="text-[#1A2E20] dark:text-[#E8E4D9]">{p.arrival_date || "N/A"}</span>
                              </div>
                            </div>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
              
              {compareLoading && <div className="flex justify-center py-24"><Loader2 className="h-12 w-12 animate-spin text-[#1A2E20] dark:text-[#E8E4D9]" /></div>}
              {!compareLoading && compareData.length === 0 && (
                 <div className="text-center py-24 bg-white/50 dark:bg-[#0A100C]/50 border border-[#1A2E20]/10 dark:border-white/10 border-dashed text-[#2A4035] dark:text-[#A0B0A5] text-xl font-medium">
                    {t("market.noData", "No recent data for this market/commodity")}
                 </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
};

export default MarketPrices;
