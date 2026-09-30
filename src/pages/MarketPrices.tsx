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
    if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    if (data.length === 0) return <p className="text-center py-12 text-muted-foreground">{t("market.noData", "No recent data for this market/commodity")}</p>;

    // Local Search Filtering for quick filtering on top of server data
    const filteredData = isBrowseTab && searchQuery
      ? data.filter(p => 
          p.crop.toLowerCase().includes(searchQuery.toLowerCase()) || 
          p.market.toLowerCase().includes(searchQuery.toLowerCase()) || 
          (p.state && p.state.toLowerCase().includes(searchQuery.toLowerCase()))
        )
      : data;

    return (
      <div className="space-y-4">
        {isBrowseTab && (
          <div className="flex items-center justify-between">
             <div className="relative max-w-sm w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder={t("market.localSearch", "Search in results...")} 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  className="pl-9"
                />
             </div>
          </div>
        )}
        <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left px-6 py-3 text-sm font-semibold text-foreground">{t("market.crop", "Crop")}</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-foreground">{t("market.marketName", "Market")}</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-foreground">{t("market.state", "State")}</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-foreground cursor-pointer hover:text-primary" onClick={() => isBrowseTab && handleSort("date")}>
                  {t("market.arrivalDate", "Arrival Date")} {isBrowseTab && sort === "date" && <ArrowUpDown className="inline h-3 w-3" />}
                </th>
                <th className="text-right px-6 py-3 text-sm font-semibold text-foreground cursor-pointer hover:text-primary" onClick={() => isBrowseTab && handleSort("price_desc")}>
                  {t("market.price", "Price (₹/Q)")} {isBrowseTab && sort.startsWith("price") && <ArrowUpDown className="inline h-3 w-3" />}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((p, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{p.crop}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.market}</td>
                  <td className="px-6 py-4 text-muted-foreground">{p.state}</td>
                  <td className="px-6 py-4 text-muted-foreground text-sm">{p.arrival_date || "N/A"}</td>
                  <td className="px-6 py-4 text-right font-semibold text-primary">₹{p.price_per_quintal?.toLocaleString() || "N/A"}</td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                 <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">{t("market.noMatches")}</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {isBrowseTab && (
           <div className="flex items-center justify-between mt-4 bg-card border border-border p-3 rounded-xl shadow-sm">
              <span className="text-sm text-muted-foreground">Page {page}</span>
              <div className="flex gap-2">
                 <Button variant="outline" size="sm" onClick={() => { setPage(Math.max(1, page - 1)); viewCache.hasLoadedBrowse = false; }} disabled={page === 1}>
                    <ChevronLeft className="h-4 w-4 mr-1" /> {t("market.prev", "Prev")}
                 </Button>
                 <Button variant="outline" size="sm" onClick={() => { setPage(page + 1); viewCache.hasLoadedBrowse = false; }} disabled={data.length < 20}>
                    {t("market.next", "Next")} <ChevronRight className="h-4 w-4 ml-1" />
                 </Button>
              </div>
           </div>
        )}
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="animate-fade-in pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("market.title", "Live Market Prices")}</h1>
            <p className="text-sm sm:text-base text-muted-foreground">{t("market.subtitle", "Track live mandi prices powered by AGMARKNET")}</p>
          </div>
          {activeTab === "browse" && (
            <Button onClick={handleExport} variant="outline" className="shrink-0 gap-2">
              <Download className="h-4 w-4" /> {t("market.exportCsv", "Export CSV")}
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 grid grid-cols-2 md:flex md:w-auto h-auto p-1 bg-secondary rounded-xl">
            <TabsTrigger value="browse" className="py-2.5 rounded-lg">{t("market.tabBrowse", "Browse")}</TabsTrigger>
            <TabsTrigger value="trend" className="py-2.5 rounded-lg">{t("market.tabTrend", "Price Trend")}</TabsTrigger>
            <TabsTrigger value="nearest" className="py-2.5 rounded-lg">{t("market.tabNearest", "Nearest Mandi")}</TabsTrigger>
            <TabsTrigger value="compare" className="py-2.5 rounded-lg">{t("market.tabCompare", "Compare")}</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-4">
            <div className="bg-card border border-border p-4 rounded-xl shadow-sm mb-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground mb-3">{t("market.apiFilters", "Server API Filters (Apply before fetching)")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input placeholder={t("market.filterCommodity", "Filter by Commodity (e.g., Wheat)")} value={filters.commodity} onChange={(e) => setFilters({ ...filters, commodity: e.target.value })} />
                <Input placeholder={t("market.filterState", "Filter by State")} value={filters.state} onChange={(e) => setFilters({ ...filters, state: e.target.value })} />
                <div className="flex gap-2">
                  <Input placeholder={t("market.filterDistrict", "District")} value={filters.district} onChange={(e) => setFilters({ ...filters, district: e.target.value })} />
                  <Button onClick={handleSearchBrowse}><Search className="h-4 w-4 mr-2" />{t("market.fetch")}</Button>
                </div>
              </div>
            </div>
            {renderTable(prices, browseLoading, true)}
          </TabsContent>

          <TabsContent value="trend" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Input placeholder={t("market.filterCommodity", "Commodity")} value={trendCommodity} onChange={(e) => setTrendCommodity(e.target.value)} />
              <Input placeholder={t("market.marketOptional", "Market (Optional)")} value={trendMarket} onChange={(e) => setTrendMarket(e.target.value)} />
              <Button onClick={handleUpdateTrend}><RefreshCw className={`h-4 w-4 mr-2 ${trendLoading ? 'animate-spin' : ''}`} /> {t("market.updateChart", "Update Chart")}</Button>
            </div>

            <div className="bg-card border border-border rounded-xl shadow-card p-4 sm:p-6 h-[400px]">
              {trendLoading ? (
                <div className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
              ) : trendData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground">{t("market.noData", "No recent data for this market/commodity")}</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                      formatter={(val: number) => [`₹${val}`, 'Price']}
                    />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    <Line type="monotone" name={t("market.modalPrice", "Modal Price")} dataKey="modal_price" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" name={t("market.minPrice", "Min Price")} dataKey="min_price" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                    <Line type="monotone" name={t("market.maxPrice", "Max Price")} dataKey="max_price" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </TabsContent>

          <TabsContent value="nearest" className="space-y-4">
             <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                   <div className="bg-primary/20 p-2 rounded-lg">
                      <MapPin className="h-5 w-5 text-primary" />
                   </div>
                   <div>
                      <h3 className="font-semibold text-foreground">{t("market.detectedLocation", "Detected Location")}</h3>
                      <p className="text-sm text-muted-foreground">
                        {locationLoading ? t("dashboard.loadingLocation", "Locating...") : (location?.source === 'error' ? t("market.locationError", "Location Unknown") : `${location?.city || location?.district}, ${location?.state}`)}
                      </p>
                   </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                   <Input placeholder={t("market.filterState", "State Override")} value={nearestState} onChange={(e) => setNearestState(e.target.value)} className="w-full sm:w-32" />
                   <Input placeholder={t("market.filterDistrict", "District Override")} value={nearestDistrict} onChange={(e) => setNearestDistrict(e.target.value)} className="w-full sm:w-32" />
                   <Button onClick={handleUpdateNearest} variant="secondary">{t("market.update", "Update")}</Button>
                </div>
             </div>
             
             <h3 className="text-lg font-semibold mb-4">{t("market.nearbyMarkets", "Prices at Nearby Markets")}</h3>
             {renderTable(nearestPrices, nearestLoading)}
          </TabsContent>

          <TabsContent value="compare" className="space-y-4">
            <div className="bg-card border border-border p-4 rounded-xl shadow-sm mb-6">
               <p className="text-sm text-muted-foreground mb-4">{t("market.compareInstructions", "Enter a commodity and 2-4 markets separated by commas to compare current prices.")}</p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                     <label className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">{t("market.commodity", "Commodity")}</label>
                     <Input placeholder={t("market.placeholder.wheat")} value={compareCommodity} onChange={(e) => setCompareCommodity(e.target.value)} />
                  </div>
                  <div className="flex-[2]">
                     <label className="text-xs font-semibold uppercase text-muted-foreground mb-1 block">{t("market.marketsToCompare", "Markets (comma separated)")}</label>
                     <Input placeholder={t("market.placeholder.states")} value={compareMarketsStr} onChange={(e) => setCompareMarketsStr(e.target.value)} />
                  </div>
                  <div className="flex items-end">
                     <Button onClick={handleUpdateCompare} className="w-full sm:w-auto">{t("market.compareBtn", "Compare")}</Button>
                  </div>
               </div>
            </div>
            
            {compareData.length > 0 && !compareLoading && (
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {compareData.map((p, i) => (
                     <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-card relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                        <h4 className="font-display font-bold text-lg text-foreground mb-1">{p.market}</h4>
                        <p className="text-xs text-muted-foreground mb-4">{p.state}</p>
                        <div className="flex items-end gap-1">
                           <span className="text-2xl font-bold text-primary">₹{p.price_per_quintal?.toLocaleString() || "N/A"}</span>
                           <span className="text-sm text-muted-foreground mb-1">/Q</span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-border/50 flex justify-between text-xs text-muted-foreground">
                           <span>{t("market.modalPrice", "Modal Price")}</span>
                           <span className="font-medium text-foreground">₹{p.modal_price || "N/A"}</span>
                        </div>
                        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                           <span>{t("market.arrivalDate", "Arrival Date")}</span>
                           <span className="font-medium text-foreground">{p.arrival_date || "N/A"}</span>
                        </div>
                     </div>
                  ))}
               </div>
            )}
            
            {compareLoading && <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}
            {!compareLoading && compareData.length === 0 && (
               <div className="text-center py-12 bg-card/50 border border-border border-dashed rounded-xl text-muted-foreground">
                  {t("market.noData", "No recent data for this market/commodity")}
               </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default MarketPrices;
