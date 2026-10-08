import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import {
  Wheat, TrendingUp, IndianRupee, Sprout, Bug, ShoppingBag,
  Plus, Download, Trash2, ChevronDown, ChevronRight, Loader2,
  PackageCheck, Headset,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageTransition } from "@/components/ui/PageTransition";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AddCropDialog } from "@/components/AddCropDialog";
import { AddHarvestDialog } from "@/components/AddHarvestDialog";
import { toast } from "sonner";
import {
  analyticsService, farmService,
  type CropCycleData, type FarmSummary, type TimelinePoint,
  type RevenueBreakdownItem, type DiseaseStatsItem, type CropDistributionItem,
  type ConsultationStatsItem, type MarketplaceStatsOut,
} from "@/services/api";

const CHART_COLORS = [
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#3b82f6", // blue-500
  "#ec4899", // pink-500
  "#8b5cf6", // violet-500
  "#14b8a6", // teal-500
  "#f43f5e", // rose-500
];

// ---------------------------------------------------------------------------
// KPI Card
// ---------------------------------------------------------------------------
const KpiCard = ({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: string | number; color?: string;
}) => (
  <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-6 flex flex-col items-start gap-4 shadow-sm hover:border-[#1A2E20]/30 transition-colors">
    <div className="rounded-none bg-[#E8E4D9]/50 dark:bg-white/5 p-3">
      <Icon className="h-6 w-6 text-[#1A2E20] dark:text-[#E8E4D9]" />
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70 truncate mb-1">{label}</p>
      <p className="text-3xl font-display font-bold text-[#1A2E20] dark:text-[#E8E4D9]">{value}</p>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Empty State
// ---------------------------------------------------------------------------
const EmptyState = ({ text }: { text: string }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-[#1A2E20]/10 dark:border-white/10 bg-[#E8E4D9]/30 dark:bg-white/5">
    <Sprout className="h-12 w-12 mb-4 text-[#1A2E20]/20 dark:text-white/20" />
    <p className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60">{text}</p>
  </div>
);

// ---------------------------------------------------------------------------
// Overview Tab
// ---------------------------------------------------------------------------
const OverviewTab = ({ t }: { t: (k: string) => string }) => {
  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ["farm-summary"],
    queryFn: () => analyticsService.getSummary().then((r) => r.data),
  });
  const { data: timeline, isLoading: tlLoading } = useQuery({
    queryKey: ["yield-timeline"],
    queryFn: () => analyticsService.getYieldTimeline(12).then((r) => r.data),
  });
  const { data: revBreakdown } = useQuery({
    queryKey: ["revenue-breakdown"],
    queryFn: () => analyticsService.getRevenueBreakdown().then((r) => r.data),
  });
  const { data: cropDist } = useQuery({
    queryKey: ["crop-distribution"],
    queryFn: () => analyticsService.getCropDistribution().then((r) => r.data),
  });

  const handleExport = async () => {
    try {
      const resp = await analyticsService.exportCsv("all");
      const blob = new Blob([resp.data], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `krushiraah_farm_data.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t("farm.exportSuccess"));
    } catch {
      toast.error(t("farm.exportFailed"));
    }
  };

  const fmtNum = (n: number) => n.toLocaleString("en-IN");
  const s = summary as FarmSummary | undefined;

  return (
    <div className="space-y-12">
      <div className="flex justify-end">
        <button onClick={handleExport} className="inline-flex items-center gap-2 px-6 py-3 border border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-[10px] hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors">
          <Download className="h-3 w-3" /> {t("farm.exportCsv")}
        </button>
      </div>

      {sumLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32 bg-[#E8E4D9]/50 dark:bg-white/5 rounded-none" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <KpiCard icon={Wheat} label={t("farm.totalYield")} value={`${fmtNum(s?.total_yield_kg ?? 0)} kg`} />
          <KpiCard icon={IndianRupee} label={t("farm.totalRevenue")} value={`₹${fmtNum(s?.total_revenue ?? 0)}`} />
          <KpiCard icon={Sprout} label={t("farm.activeCrops")} value={s?.active_crops ?? 0} />
          <KpiCard icon={TrendingUp} label={t("farm.totalCrops")} value={s?.total_crops ?? 0} />
          <KpiCard icon={Bug} label={t("farm.diseaseScans")} value={s?.total_diseases_detected ?? 0} />
          <KpiCard icon={ShoppingBag} label={t("farm.itemsSold")} value={s?.total_sold ?? 0} />
        </div>
      )}

      <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
        <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8">{t("farm.yieldTimeline")}</h3>
        {tlLoading ? (
          <Skeleton className="h-72 w-full bg-[#E8E4D9]/50 dark:bg-white/5 rounded-none" />
        ) : !timeline?.length ? (
          <EmptyState text={t("farm.noYieldData")} />
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2E2020" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" />
              <YAxis tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" />
              <Tooltip
                contentStyle={{
                  background: "var(--tw-colors-white)",
                  border: "1px solid #1A2E2020",
                  borderRadius: "0",
                  fontSize: 12,
                  fontWeight: "bold",
                  color: "#1A2E20"
                }}
              />
              <Area type="monotone" dataKey="yield_kg" name={t("farm.yieldKg")} stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={3} />
              <Area type="monotone" dataKey="revenue" name={t("farm.revenueInr")} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={3} />
              <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "12px", fontWeight: "bold" }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
          <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8">{t("farm.cropDistribution")}</h3>
          {!cropDist?.length ? (
            <EmptyState text={t("farm.noCropData")} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={cropDist}
                  dataKey="area_acres"
                  nameKey="crop_name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  label={({ crop_name, percentage }) => `${crop_name} ${percentage}%`}
                >
                  {cropDist.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--tw-colors-white)",
                    border: "1px solid #1A2E2020",
                    borderRadius: "0",
                    fontSize: 12,
                    fontWeight: "bold",
                    color: "#1A2E20"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
          <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8">{t("farm.revenueVsExpenses")}</h3>
          {!revBreakdown?.length ? (
            <EmptyState text={t("farm.noRevenueData")} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1A2E2020" />
                <XAxis dataKey="crop_name" tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" />
                <YAxis tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" />
                <Tooltip
                  contentStyle={{
                    background: "var(--tw-colors-white)",
                    border: "1px solid #1A2E2020",
                    borderRadius: "0",
                    fontSize: 12,
                    fontWeight: "bold",
                    color: "#1A2E20"
                  }}
                />
                <Bar dataKey="revenue" name={t("farm.revenue")} fill="#10b981" radius={[0, 0, 0, 0]} />
                <Legend wrapperStyle={{ paddingTop: "20px", fontSize: "12px", fontWeight: "bold" }} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Crop Log Tab
// ---------------------------------------------------------------------------
const CropLogTab = ({ t }: { t: (k: string) => string }) => {
  const queryClient = useQueryClient();
  const [addCropOpen, setAddCropOpen] = useState(false);
  const [harvestModal, setHarvestModal] = useState<{ open: boolean; cropId: number; cropName: string }>({
    open: false, cropId: 0, cropName: "",
  });
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const { data: crops, isLoading } = useQuery({
    queryKey: ["farm-crops"],
    queryFn: () => farmService.listCrops().then((r) => r.data),
  });

  const refreshAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["farm-crops"] });
    queryClient.invalidateQueries({ queryKey: ["farm-summary"] });
    queryClient.invalidateQueries({ queryKey: ["yield-timeline"] });
    queryClient.invalidateQueries({ queryKey: ["revenue-breakdown"] });
    queryClient.invalidateQueries({ queryKey: ["crop-distribution"] });
  }, [queryClient]);

  const toggleExpand = (id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleDeleteCrop = async (id: number) => {
    try {
      await farmService.deleteCrop(id);
      toast.success(t("farm.cropDeleted"));
      refreshAll();
    } catch {
      toast.error(t("farm.deleteFailed"));
    }
  };

  const handleDeleteHarvest = async (id: number) => {
    try {
      await farmService.deleteHarvest(id);
      toast.success(t("farm.harvestDeleted"));
      refreshAll();
    } catch {
      toast.error(t("farm.deleteFailed"));
    }
  };

  const statusColor = (s: string) => {
    if (s === "active") return "bg-emerald-500 text-white";
    if (s === "harvested") return "bg-[#2A4035] text-white";
    return "bg-rose-500 text-white";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2E20]/10 dark:border-white/10 pb-6">
        <h3 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9]">{t("farm.yourCrops")}</h3>
        <button onClick={() => setAddCropOpen(true)} className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-xs hover:scale-105 transition-transform shadow-md">
          <Plus className="h-4 w-4" /> {t("farm.addCrop")}
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 bg-[#E8E4D9]/50 dark:bg-white/5 rounded-none" />)}
        </div>
      ) : !crops?.length ? (
        <EmptyState text={t("farm.noCropsYet")} />
      ) : (
        <div className="space-y-4">
          {(crops as CropCycleData[]).map((crop) => (
            <div key={crop.id} className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 shadow-sm transition-all duration-300 hover:border-[#1A2E20]/30">
              
              <div
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-6 cursor-pointer hover:bg-[#E8E4D9]/20 transition-colors"
                onClick={() => toggleExpand(crop.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9]">{crop.crop_name}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${statusColor(crop.status)}`}>{crop.status}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-[#E8E4D9] dark:bg-white/10 text-[#2A4035] dark:text-[#A0B0A5]">{crop.season}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">
                    <span>{crop.field_area_acres} Acres</span>
                    <span>•</span>
                    <span>{t("farm.yieldKg")}: {crop.total_yield_kg.toLocaleString("en-IN")} kg</span>
                    <span>•</span>
                    <span>₹{crop.total_revenue.toLocaleString("en-IN")}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 mt-4 sm:mt-0">
                  <button
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-[10px] hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHarvestModal({ open: true, cropId: crop.id, cropName: crop.crop_name });
                    }}
                  >
                    <Plus className="h-3 w-3" /> Add Harvest
                  </button>
                  <button
                    className="p-2 text-rose-500 hover:bg-rose-500/10 transition-colors border border-transparent hover:border-rose-500/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCrop(crop.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="ml-2 text-[#1A2E20]/40 dark:text-[#E8E4D9]/40">
                    {expanded.has(crop.id) ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
                  </div>
                </div>
              </div>

              {expanded.has(crop.id) && (
                <div className="border-t border-[#1A2E20]/10 dark:border-white/10 bg-[#E8E4D9]/30 dark:bg-white/5 p-6">
                  {!crop.harvests?.length ? (
                    <p className="text-xs font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60 text-center py-4">{t("farm.noHarvests")}</p>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A2E20]/50 dark:text-[#E8E4D9]/50 mb-4">{t("farm.harvests")}</p>
                      {crop.harvests.map((h) => (
                        <div key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-[#0A100C] border border-[#1A2E20]/5 p-4 shadow-sm gap-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-display font-bold text-lg text-[#1A2E20] dark:text-[#E8E4D9]">{h.quantity_kg} kg</span>
                            <span className="text-[#2A4035]/70 dark:text-[#A0B0A5]/70 font-medium text-sm">@ ₹{h.price_per_kg}/kg</span>
                            <span className="text-[#1A2E20] dark:text-[#E8E4D9] font-bold text-lg">= ₹{(h.quantity_kg * h.price_per_kg).toLocaleString("en-IN")}</span>
                            {h.quality_grade && <span className="px-2 py-0.5 bg-[#E8E4D9] text-[#1A2E20] text-[10px] font-bold uppercase tracking-wider">{h.quality_grade}</span>}
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60">
                              {h.harvest_date ? new Date(h.harvest_date).toLocaleDateString("en-IN") : ""}
                            </span>
                            <button
                              className="text-rose-500 hover:text-rose-700 transition-colors"
                              onClick={() => handleDeleteHarvest(h.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AddCropDialog open={addCropOpen} onOpenChange={setAddCropOpen} onSuccess={refreshAll} />
      <AddHarvestDialog
        open={harvestModal.open}
        cropCycleId={harvestModal.cropId}
        cropName={harvestModal.cropName}
        onOpenChange={(open) => setHarvestModal((prev) => ({ ...prev, open }))}
        onSuccess={refreshAll}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Health & Activity Tab
// ---------------------------------------------------------------------------
const HealthTab = ({ t }: { t: (k: string) => string }) => {
  const { data: diseaseStats } = useQuery({
    queryKey: ["disease-stats"],
    queryFn: () => analyticsService.getDiseaseStats().then((r) => r.data),
  });
  const { data: consultStats } = useQuery({
    queryKey: ["consultation-stats"],
    queryFn: () => analyticsService.getConsultationStats().then((r) => r.data),
  });
  const { data: mktStats } = useQuery({
    queryKey: ["marketplace-stats-farm"],
    queryFn: () => analyticsService.getMarketplaceStats().then((r) => r.data),
  });

  const ms = mktStats as MarketplaceStatsOut | undefined;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Disease Stats */}
        <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
          <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8 flex items-center gap-3">
            <Bug className="h-6 w-6 text-[#1A2E20]/50 dark:text-white/50" /> {t("farm.diseaseHistory")}
          </h3>
          {!diseaseStats?.length ? (
            <EmptyState text={t("farm.noDiseaseData")} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={diseaseStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1A2E2020" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" />
                <YAxis dataKey="disease_name" type="category" tick={{ fontSize: 11, fill: '#1A2E2080' }} stroke="#1A2E2040" width={100} />
                <Tooltip
                  contentStyle={{
                    background: "var(--tw-colors-white)",
                    border: "1px solid #1A2E2020",
                    borderRadius: "0",
                    fontSize: 12,
                    fontWeight: "bold",
                    color: "#1A2E20"
                  }}
                />
                <Bar dataKey="count" name={t("farm.detections")} fill="#f43f5e" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Consultation Stats */}
        <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
          <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8 flex items-center gap-3">
            <Headset className="h-6 w-6 text-[#1A2E20]/50 dark:text-white/50" /> {t("farm.consultationHistory")}
          </h3>
          {!consultStats?.length ? (
            <EmptyState text={t("farm.noConsultationData")} />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={consultStats}
                  dataKey="count"
                  nameKey="problem_type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ problem_type, count }) => `${problem_type} (${count})`}
                >
                  {consultStats.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--tw-colors-white)",
                    border: "1px solid #1A2E2020",
                    borderRadius: "0",
                    fontSize: 12,
                    fontWeight: "bold",
                    color: "#1A2E20"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Marketplace Activity */}
      <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
        <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8 flex items-center gap-3">
          <PackageCheck className="h-6 w-6 text-[#1A2E20]/50 dark:text-white/50" /> {t("farm.marketplaceActivity")}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="border border-[#1A2E20]/10 p-6 text-center">
            <p className="text-4xl font-display font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{ms?.total_listings ?? 0}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("farm.totalListings")}</p>
          </div>
          <div className="border border-[#1A2E20]/10 p-6 text-center bg-[#1A2E20] text-white">
            <p className="text-4xl font-display font-bold text-white mb-2">{ms?.active_listings ?? 0}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">{t("farm.activeListings")}</p>
          </div>
          <div className="border border-[#1A2E20]/10 p-6 text-center">
            <p className="text-4xl font-display font-bold text-[#2A4035] dark:text-[#A0B0A5] mb-2">{ms?.sold_listings ?? 0}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("farm.soldListings")}</p>
          </div>
          <div className="border border-[#1A2E20]/10 p-6 text-center opacity-70">
            <p className="text-4xl font-display font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{ms?.expired_listings ?? 0}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("farm.expiredListings")}</p>
          </div>
          <div className="border border-[#1A2E20]/10 p-6 text-center bg-[#E8E4D9] dark:bg-white/10">
            <p className="text-3xl font-display font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">₹{(ms?.total_revenue ?? 0).toLocaleString("en-IN")}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{t("farm.salesRevenue")}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------
const MyFarm = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <AppLayout>
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("farm.title")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed max-w-2xl mx-auto">
              {t("farm.subtitle")}
            </p>
          </div>
        </div>

        {/* TABS & CONTENT */}
        <div className="w-full max-w-7xl mx-auto p-8 md:p-12 lg:p-16">
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16 border-b border-[#1A2E20]/10 dark:border-white/10 pb-4">
            <button
              onClick={() => setActiveTab("overview")}
              className={`pb-4 px-6 font-display font-bold text-xl uppercase tracking-wider transition-all border-b-4 ${activeTab === 'overview' ? 'border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white' : 'border-transparent text-[#2A4035]/60 dark:text-[#A0B0A5]/60 hover:text-[#1A2E20] dark:hover:text-white'}`}
            >
              {t("farm.overview")}
            </button>
            <button
              onClick={() => setActiveTab("crops")}
              className={`pb-4 px-6 font-display font-bold text-xl uppercase tracking-wider transition-all border-b-4 ${activeTab === 'crops' ? 'border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white' : 'border-transparent text-[#2A4035]/60 dark:text-[#A0B0A5]/60 hover:text-[#1A2E20] dark:hover:text-white'}`}
            >
              {t("farm.cropLog")}
            </button>
            <button
              onClick={() => setActiveTab("health")}
              className={`pb-4 px-6 font-display font-bold text-xl uppercase tracking-wider transition-all border-b-4 ${activeTab === 'health' ? 'border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white' : 'border-transparent text-[#2A4035]/60 dark:text-[#A0B0A5]/60 hover:text-[#1A2E20] dark:hover:text-white'}`}
            >
              {t("farm.healthActivity")}
            </button>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {activeTab === "overview" && <OverviewTab t={t} />}
            {activeTab === "crops" && <CropLogTab t={t} />}
            {activeTab === "health" && <HealthTab t={t} />}
          </div>
        </div>

      </div>
    </AppLayout>
  );
};

export default MyFarm;
