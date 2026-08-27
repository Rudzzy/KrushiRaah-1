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
  "hsl(145, 63%, 42%)", "hsl(38, 92%, 50%)", "hsl(200, 80%, 50%)",
  "hsl(340, 75%, 55%)", "hsl(270, 60%, 55%)", "hsl(170, 60%, 40%)",
  "hsl(20, 80%, 55%)", "hsl(55, 80%, 45%)",
];

// ---------------------------------------------------------------------------
// KPI Card
// ---------------------------------------------------------------------------
const KpiCard = ({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: string | number; color: string;
}) => (
  <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 shadow-card hover:shadow-card-hover transition-shadow">
    <div className={`rounded-lg p-2.5 ${color}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground truncate">{label}</p>
      <p className="text-lg font-display font-bold text-card-foreground">{value}</p>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------
const EmptyState = ({ text }: { text: string }) => (
  <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
    <Sprout className="h-12 w-12 mb-3 opacity-30" />
    <p className="text-sm">{text}</p>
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
    <div className="space-y-6">
      {/* Export button */}
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="h-4 w-4 mr-1.5" /> {t("farm.exportCsv")}
        </Button>
      </div>

      {/* KPI Cards */}
      {sumLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <KpiCard icon={Wheat} label={t("farm.totalYield")} value={`${fmtNum(s?.total_yield_kg ?? 0)} kg`} color="bg-primary/10 text-primary" />
          <KpiCard icon={IndianRupee} label={t("farm.totalRevenue")} value={`₹${fmtNum(s?.total_revenue ?? 0)}`} color="bg-accent/20 text-accent-foreground" />
          <KpiCard icon={Sprout} label={t("farm.activeCrops")} value={s?.active_crops ?? 0} color="bg-green-500/10 text-green-600" />
          <KpiCard icon={TrendingUp} label={t("farm.totalCrops")} value={s?.total_crops ?? 0} color="bg-secondary text-secondary-foreground" />
          <KpiCard icon={Bug} label={t("farm.diseaseScans")} value={s?.total_diseases_detected ?? 0} color="bg-destructive/10 text-destructive" />
          <KpiCard icon={ShoppingBag} label={t("farm.itemsSold")} value={s?.total_sold ?? 0} color="bg-orange-500/10 text-orange-600" />
        </div>
      )}

      {/* Yield Timeline (Area Chart) */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
        <h3 className="font-display font-semibold text-foreground mb-4">{t("farm.yieldTimeline")}</h3>
        {tlLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : !timeline?.length ? (
          <EmptyState text={t("farm.noYieldData")} />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="yield_kg" name={t("farm.yieldKg")} stroke="hsl(145, 63%, 42%)" fill="hsl(145, 63%, 42%)" fillOpacity={0.15} strokeWidth={2} />
              <Area type="monotone" dataKey="revenue" name={t("farm.revenueInr")} stroke="hsl(38, 92%, 50%)" fill="hsl(38, 92%, 50%)" fillOpacity={0.1} strokeWidth={2} />
              <Legend />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom row: Crop Distribution + Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crop Distribution (Donut) */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
          <h3 className="font-display font-semibold text-foreground mb-4">{t("farm.cropDistribution")}</h3>
          {!cropDist?.length ? (
            <EmptyState text={t("farm.noCropData")} />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={cropDist}
                  dataKey="area_acres"
                  nameKey="crop_name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  label={({ crop_name, percentage }) => `${crop_name} ${percentage}%`}
                >
                  {cropDist.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Revenue Breakdown (Bar Chart) */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
          <h3 className="font-display font-semibold text-foreground mb-4">{t("farm.revenueVsExpenses")}</h3>
          {!revBreakdown?.length ? (
            <EmptyState text={t("farm.noRevenueData")} />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="crop_name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="revenue" name={t("farm.revenue")} fill="hsl(145, 63%, 42%)" radius={[4, 4, 0, 0]} />
                <Legend />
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
    if (s === "active") return "bg-green-500/10 text-green-700 border-green-200";
    if (s === "harvested") return "bg-blue-500/10 text-blue-700 border-blue-200";
    return "bg-red-500/10 text-red-700 border-red-200";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-foreground">{t("farm.yourCrops")}</h3>
        <Button size="sm" onClick={() => setAddCropOpen(true)}>
          <Plus className="h-4 w-4 mr-1" /> {t("farm.addCrop")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : !crops?.length ? (
        <EmptyState text={t("farm.noCropsYet")} />
      ) : (
        <div className="space-y-3">
          {(crops as CropCycleData[]).map((crop) => (
            <div key={crop.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
              {/* Crop header row */}
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-secondary/30 transition-colors"
                onClick={() => toggleExpand(crop.id)}
              >
                {expanded.has(crop.id)
                  ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                  : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                }
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-semibold text-card-foreground">{crop.crop_name}</span>
                    <Badge variant="outline" className={statusColor(crop.status)}>{crop.status}</Badge>
                    <Badge variant="secondary">{crop.season}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {crop.field_area_acres} acres · {t("farm.yieldKg")}: {crop.total_yield_kg.toLocaleString("en-IN")} kg · ₹{crop.total_revenue.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      setHarvestModal({ open: true, cropId: crop.id, cropName: crop.crop_name });
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCrop(crop.id);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Expanded: harvest entries */}
              {expanded.has(crop.id) && (
                <div className="border-t border-border bg-secondary/20 px-4 py-3">
                  {!crop.harvests?.length ? (
                    <p className="text-xs text-muted-foreground italic">{t("farm.noHarvests")}</p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("farm.harvests")}</p>
                      {crop.harvests.map((h) => (
                        <div key={h.id} className="flex items-center justify-between bg-card rounded-lg px-3 py-2 border border-border text-sm">
                          <div>
                            <span className="font-medium">{h.quantity_kg} kg</span>
                            <span className="text-muted-foreground ml-2">@ ₹{h.price_per_kg}/kg</span>
                            <span className="text-muted-foreground ml-2">= ₹{(h.quantity_kg * h.price_per_kg).toLocaleString("en-IN")}</span>
                            {h.quality_grade && <Badge variant="outline" className="ml-2 text-xs">{h.quality_grade}</Badge>}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {h.harvest_date ? new Date(h.harvest_date).toLocaleDateString("en-IN") : ""}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-destructive"
                              onClick={() => handleDeleteHarvest(h.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Disease Stats (Bar Chart) */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Bug className="h-5 w-5 text-destructive" /> {t("farm.diseaseHistory")}
          </h3>
          {!diseaseStats?.length ? (
            <EmptyState text={t("farm.noDiseaseData")} />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={diseaseStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis dataKey="disease_name" type="category" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={100} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name={t("farm.detections")} fill="hsl(0, 72%, 51%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Consultation Stats (Pie) */}
        <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
          <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Headset className="h-5 w-5 text-primary" /> {t("farm.consultationHistory")}
          </h3>
          {!consultStats?.length ? (
            <EmptyState text={t("farm.noConsultationData")} />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={consultStats}
                  dataKey="count"
                  nameKey="problem_type"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ problem_type, count }) => `${problem_type} (${count})`}
                >
                  {consultStats.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Marketplace Activity */}
      <div className="bg-card border border-border rounded-xl p-4 sm:p-6 shadow-card">
        <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-orange-500" /> {t("farm.marketplaceActivity")}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <p className="text-2xl font-display font-bold text-foreground">{ms?.total_listings ?? 0}</p>
            <p className="text-xs text-muted-foreground">{t("farm.totalListings")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-display font-bold text-green-600">{ms?.active_listings ?? 0}</p>
            <p className="text-xs text-muted-foreground">{t("farm.activeListings")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-display font-bold text-blue-600">{ms?.sold_listings ?? 0}</p>
            <p className="text-xs text-muted-foreground">{t("farm.soldListings")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-display font-bold text-muted-foreground">{ms?.expired_listings ?? 0}</p>
            <p className="text-xs text-muted-foreground">{t("farm.expiredListings")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-display font-bold text-accent-foreground">₹{(ms?.total_revenue ?? 0).toLocaleString("en-IN")}</p>
            <p className="text-xs text-muted-foreground">{t("farm.salesRevenue")}</p>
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

  return (
    <AppLayout>
      <PageTransition>
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">{t("farm.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("farm.subtitle")}</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-secondary">
            <TabsTrigger value="overview">{t("farm.overview")}</TabsTrigger>
            <TabsTrigger value="crops">{t("farm.cropLog")}</TabsTrigger>
            <TabsTrigger value="health">{t("farm.healthActivity")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab t={t} />
          </TabsContent>

          <TabsContent value="crops">
            <CropLogTab t={t} />
          </TabsContent>

          <TabsContent value="health">
            <HealthTab t={t} />
          </TabsContent>
        </Tabs>
      </PageTransition>
    </AppLayout>
  );
};

export default MyFarm;
