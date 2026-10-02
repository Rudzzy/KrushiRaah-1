import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Users,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  Search,
  LogOut,
  Loader2,
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Star,
  Phone,
  Globe,
  Briefcase,
  Store,
  IndianRupee,
  MapPin,
  Tag,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { setOperatorAuth } from "@/components/OperatorProtectedRoute";
import { expertService, queryService, marketplaceService, type MarketplaceListing } from "@/services/api";
import { useLanguage } from "@/contexts/LanguageContext";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Expert {
  id: number;
  name: string;
  phone: string;
  languages: string[];
  specialization: string[];
  rating: number;
  is_active: boolean;
  created_at: string;
}

interface Query {
  id: number;
  farmer_id: number;
  expert_id: number;
  problem_type: string;
  description: string;
  image_url: string;
  status: string;
  created_at: string;
  resolved_at: string | null;
  expert?: { id: number; name: string; phone: string } | null;
  farmer?: { id: number; email: string } | null;
}

const PROBLEM_TYPES = ["Crop", "Disease", "Fertilizer", "Soil", "Seeds", "Market"];
const AVAILABLE_LANGUAGES = [
  "Hindi", "English", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada",
  "Bengali", "Punjabi", "Odia", "Assamese", "Malayalam", "Urdu",
];
const SPECIALIZATIONS = ["Crop", "Disease", "Fertilizer", "Soil", "Seeds", "Market"];

// ---------------------------------------------------------------------------
// Expert Form Dialog
// ---------------------------------------------------------------------------
const ExpertFormDialog = ({
  open,
  onClose,
  onSave,
  expert,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  expert?: Expert | null;
}) => {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [specialization, setSpecialization] = useState<string[]>([]);
  const [rating, setRating] = useState("0");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (expert) {
      setName(expert.name);
      setPhone(expert.phone);
      setLanguages(expert.languages);
      setSpecialization(expert.specialization);
      setRating(String(expert.rating));
    } else {
      setName("");
      setPhone("");
      setLanguages([]);
      setSpecialization([]);
      setRating("0");
    }
  }, [expert, open]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSave = async () => {
    if (!name.trim() || !phone.trim()) return;
    setSaving(true);
    await onSave({
      name: name.trim(),
      phone: phone.trim(),
      languages,
      specialization,
      rating: parseFloat(rating) || 0,
    });
    setSaving(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{expert ? "Edit Expert" : "Add Expert"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Expert name" />
          </div>

          <div className="space-y-2">
            <Label>Phone (with country code) *</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="919876543210" />
          </div>

          <div className="space-y-2">
            <Label>Rating (0–5)</Label>
            <Input type="number" min="0" max="5" step="0.1" value={rating} onChange={(e) => setRating(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Languages</Label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleItem(languages, setLanguages, lang)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                    languages.includes(lang)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-secondary/80"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Specialization</Label>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => toggleItem(specialization, setSpecialization, spec)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                    specialization.includes(spec)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary text-secondary-foreground border-border hover:bg-secondary/80"
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
          <Button onClick={handleSave} disabled={saving || !name.trim() || !phone.trim()}>
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            {expert ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
const OperatorDashboard = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"experts" | "queries" | "marketplace">("experts");

  // Expert state
  const [experts, setExperts] = useState<Expert[]>([]);
  const [expertSearch, setExpertSearch] = useState("");
  const [expertFormOpen, setExpertFormOpen] = useState(false);
  const [editingExpert, setEditingExpert] = useState<Expert | null>(null);
  const [loadingExperts, setLoadingExperts] = useState(false);

  // Query state
  const [queries, setQueries] = useState<Query[]>([]);
  const [queryStatusFilter, setQueryStatusFilter] = useState<string>("all");
  const [queryProblemFilter, setQueryProblemFilter] = useState<string>("all");
  const [expandedQuery, setExpandedQuery] = useState<number | null>(null);
  const [loadingQueries, setLoadingQueries] = useState(false);

  // Marketplace state
  const [mktListings, setMktListings] = useState<MarketplaceListing[]>([]);
  const [mktStatusFilter, setMktStatusFilter] = useState<string>("");
  const [loadingMkt, setLoadingMkt] = useState(false);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------
  const fetchExperts = useCallback(async () => {
    setLoadingExperts(true);
    try {
      const res = await expertService.list({ active_only: false });
      setExperts(res.data);
    } catch {
      toast({ title: "Failed to load experts", variant: "destructive" });
    }
    setLoadingExperts(false);
  }, [toast]);

  const fetchQueries = useCallback(async () => {
    setLoadingQueries(true);
    try {
      const params: any = {};
      if (queryStatusFilter !== "all") params.status = queryStatusFilter;
      if (queryProblemFilter !== "all") params.problem_type = queryProblemFilter;
      const res = await queryService.list(params);
      setQueries(res.data);
    } catch {
      toast({ title: "Failed to load queries", variant: "destructive" });
    }
    setLoadingQueries(false);
  }, [queryStatusFilter, queryProblemFilter, toast]);

  useEffect(() => {
    fetchExperts();
  }, [fetchExperts]);

  useEffect(() => {
    fetchQueries();
  }, [fetchQueries]);

  const fetchMktListings = useCallback(async () => {
    setLoadingMkt(true);
    try {
      const res = await marketplaceService.adminListAll(mktStatusFilter || undefined);
      setMktListings(res.data);
    } catch {
      toast({ title: "Failed to load marketplace listings", variant: "destructive" });
    }
    setLoadingMkt(false);
  }, [toast, mktStatusFilter]);

  useEffect(() => {
    if (activeTab === "marketplace") fetchMktListings();
  }, [activeTab, fetchMktListings]);

  // ---------------------------------------------------------------------------
  // Expert actions
  // ---------------------------------------------------------------------------
  const handleSaveExpert = async (data: any) => {
    try {
      if (editingExpert) {
        await expertService.update(editingExpert.id, data);
        toast({ title: "Expert updated" });
      } else {
        await expertService.create(data);
        toast({ title: "Expert added" });
      }
      setEditingExpert(null);
      fetchExperts();
    } catch {
      toast({ title: "Failed to save expert", variant: "destructive" });
    }
  };

  const handleDeleteExpert = async (id: number) => {
    try {
      await expertService.delete(id);
      toast({ title: "Expert deactivated" });
      fetchExperts();
    } catch {
      toast({ title: "Failed to delete expert", variant: "destructive" });
    }
  };

  const handleResolveQuery = async (id: number) => {
    try {
      await queryService.updateStatus(id, "resolved");
      toast({ title: "Query marked as resolved" });
      fetchQueries();
    } catch {
      toast({ title: "Failed to update query status", variant: "destructive" });
    }
  };

  const handleDeleteMktListing = async (id: number) => {
    if (!window.confirm("Delete this marketplace listing?")) return;
    try {
      await marketplaceService.adminDelete(id);
      toast({ title: "Listing deleted" });
      fetchMktListings();
    } catch {
      toast({ title: "Failed to delete listing", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    setOperatorAuth(false);
    navigate("/operator");
  };

  // Filtered experts
  const filteredExperts = experts.filter(
    (e) =>
      e.name.toLowerCase().includes(expertSearch.toLowerCase()) ||
      e.phone.includes(expertSearch)
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg p-1.5">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-foreground">{t('operator.panel')}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">{t('operator.logout')}</span>
          </button>
        </div>
      </header>

      {/* Tab Bar */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 flex gap-1">
          <button
            onClick={() => setActiveTab("experts")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "experts"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="h-4 w-4" />
            Experts ({experts.length})
          </button>
          <button
            onClick={() => setActiveTab("queries")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "queries"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            Queries ({queries.length})
          </button>
          <button
            onClick={() => setActiveTab("marketplace")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "marketplace"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Store className="h-4 w-4" />
            Marketplace ({mktListings.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* ===== EXPERTS TAB ===== */}
        {activeTab === "experts" && (
          <div className="space-y-4">
            {/* Actions bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search experts..."
                  value={expertSearch}
                  onChange={(e) => setExpertSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button
                onClick={() => {
                  setEditingExpert(null);
                  setExpertFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expert
              </Button>
            </div>

            {/* Loading */}
            {loadingExperts && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {/* Expert cards */}
            {!loadingExperts && filteredExperts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>{t('operator.noExperts')}</p>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredExperts.map((expert) => (
                <div
                  key={expert.id}
                  className={`bg-card border rounded-xl p-5 shadow-card transition-all hover:shadow-card-hover ${
                    !expert.is_active ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-card-foreground text-base">{expert.name}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Phone className="h-3 w-3" />
                        {expert.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!expert.is_active && (
                        <Badge variant="secondary" className="text-xs">Inactive</Badge>
                      )}
                      <div className="flex items-center gap-0.5 text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="text-xs font-medium">{expert.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="mb-2">
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                      <Globe className="h-3 w-3" /> Languages
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {expert.languages.map((l) => (
                        <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Specialization */}
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1">
                      <Briefcase className="h-3 w-3" /> Specialization
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {expert.specialization.map((s) => (
                        <Badge key={s} className="text-xs bg-primary/10 text-primary border-0">{s}</Badge>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-3 border-t border-border">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingExpert(expert);
                        setExpertFormOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5 mr-1" />{t("common.edit")}</Button>
                    {expert.is_active && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteExpert(expert.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        Deactivate
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Expert form dialog */}
            <ExpertFormDialog
              open={expertFormOpen}
              onClose={() => {
                setExpertFormOpen(false);
                setEditingExpert(null);
              }}
              onSave={handleSaveExpert}
              expert={editingExpert}
            />
          </div>
        )}

        {/* ===== QUERIES TAB ===== */}
        {activeTab === "queries" && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Select value={queryStatusFilter} onValueChange={setQueryStatusFilter}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('operator.allStatuses')}</SelectItem>
                  <SelectItem value="pending">{t('operator.pending')}</SelectItem>
                  <SelectItem value="resolved">{t('operator.resolved')}</SelectItem>
                </SelectContent>
              </Select>

              <Select value={queryProblemFilter} onValueChange={setQueryProblemFilter}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {PROBLEM_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Loading */}
            {loadingQueries && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {/* Empty */}
            {!loadingQueries && queries.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>{t("expert.noQueriesYet")}</p>
              </div>
            )}

            {/* Query list */}
            <div className="space-y-3">
              {queries.map((q) => (
                <div key={q.id} className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
                  {/* Summary row */}
                  <button
                    onClick={() => setExpandedQuery(expandedQuery === q.id ? null : q.id)}
                    className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="shrink-0">
                        {q.status === "resolved" ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <Clock className="h-5 w-5 text-amber-500" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-card-foreground truncate">
                          #{q.id} — {q.problem_type}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          Farmer: {q.farmer?.email || `ID ${q.farmer_id}`} → Expert: {q.expert?.name || `ID ${q.expert_id}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
                        variant={q.status === "resolved" ? "default" : "secondary"}
                        className={`text-xs ${q.status === "resolved" ? "bg-green-500/10 text-green-600 border-0" : "bg-amber-500/10 text-amber-600 border-0"}`}
                      >
                        {q.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground hidden sm:block">
                        {new Date(q.created_at).toLocaleDateString()}
                      </span>
                      {expandedQuery === q.id ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {/* Expanded details */}
                  {expandedQuery === q.id && (
                    <div className="px-5 pb-5 border-t border-border pt-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">{t("expert.problemType")}</span>{" "}
                          <span className="font-medium">{q.problem_type}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Created:</span>{" "}
                          <span className="font-medium">{new Date(q.created_at).toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Farmer:</span>{" "}
                          <span className="font-medium">{q.farmer?.email || `User #${q.farmer_id}`}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Expert:</span>{" "}
                          <span className="font-medium">{q.expert?.name || `Expert #${q.expert_id}`}</span>
                          {q.expert?.phone && (
                            <span className="text-xs text-muted-foreground ml-1">({q.expert.phone})</span>
                          )}
                        </div>
                        {q.resolved_at && (
                          <div className="sm:col-span-2">
                            <span className="text-muted-foreground">Resolved:</span>{" "}
                            <span className="font-medium">{new Date(q.resolved_at).toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      {q.description && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">{t("marketplace.description")}</p>
                          <p className="text-sm text-card-foreground bg-secondary/50 rounded-lg p-3">
                            {q.description}
                          </p>
                        </div>
                      )}

                      {q.image_url && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Attached Image</p>
                          <a
                            href={q.image_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            View Image
                          </a>
                        </div>
                      )}

                      {q.status === "pending" && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleResolveQuery(q.id)}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Mark as Resolved
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== MARKETPLACE TAB ===== */}
        {activeTab === "marketplace" && (
          <div className="space-y-4">
            {/* Filter bar */}
            <div className="flex items-center gap-3">
              <select
                value={mktStatusFilter}
                onChange={(e) => setMktStatusFilter(e.target.value)}
                className="px-3 py-2 bg-card border border-border rounded-lg text-sm"
              >
                <option value="">{t('operator.allStatuses')}</option>
                <option value="active">{t('operator.active')}</option>
                <option value="sold">{t("marketplace.sold")}</option>
                <option value="expired">{t('operator.expired')}</option>
              </select>
              <span className="text-xs text-muted-foreground ml-auto">
                {mktListings.length} listing{mktListings.length !== 1 ? "s" : ""}
              </span>
            </div>

            {loadingMkt && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {!loadingMkt && mktListings.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>{t('operator.noListings')}</p>
              </div>
            )}

            {!loadingMkt && mktListings.length > 0 && (
              <div className="space-y-3">
                {mktListings.map((listing) => {
                  const statusColor: Record<string, string> = {
                    active: "bg-emerald-500/15 text-emerald-700",
                    sold: "bg-red-500/15 text-red-700",
                    expired: "bg-gray-500/15 text-gray-500",
                  };
                  const mainImg = listing.images.length > 0 ? listing.images[0] : null;
                  return (
                    <div
                      key={listing.id}
                      className="bg-card border border-border rounded-xl overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row">
                        {/* Thumbnail */}
                        <div className="sm:w-28 sm:h-28 aspect-video sm:aspect-square shrink-0 bg-muted overflow-hidden">
                          {mainImg ? (
                            <img src={mainImg} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 p-3 flex flex-col gap-1.5 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <Badge className={`text-[10px] ${statusColor[listing.status] || ""}` }>
                                  {listing.status}
                                </Badge>
                                <span className="text-[10px] text-muted-foreground">
                                  ID: {listing.id}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm text-foreground truncate">
                                {listing.title}
                              </h4>
                            </div>
                            <p className="text-sm font-bold text-primary flex items-center gap-0.5 shrink-0">
                              <IndianRupee className="h-3.5 w-3.5" />
                              {listing.price.toLocaleString("en-IN")}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="flex items-center gap-0.5">
                              <MapPin className="h-3 w-3" />
                              {listing.state}
                            </span>
                            <span>Seller: {listing.vendor.display_name}</span>
                            {listing.tags.slice(0, 3).map((tag) => (
                              <span key={tag.id} className="px-1.5 py-0.5 bg-primary/8 text-primary rounded-full border border-primary/15 flex items-center gap-0.5">
                                <Tag className="h-2.5 w-2.5" />{tag.name}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2 mt-auto">
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteMktListing(listing.id)}
                              className="h-7 text-[11px]"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OperatorDashboard;
