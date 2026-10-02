import { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search, Filter, Store, Plus, Tag, MapPin, IndianRupee,
  ChevronDown, X, Package, Loader2, ShoppingBag,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageTransition } from "@/components/ui/PageTransition";
import { StaggerContainer, StaggerItem } from "@/components/ui/StaggerContainer";
import {
  marketplaceService,
  type MarketplaceListing,
  type MarketplaceTag,
  type ListingFilters,
  type PaginatedListings,
} from "@/services/api";

// ---------------------------------------------------------------------------
// Tag Cloud Component
// ---------------------------------------------------------------------------

const TagCloud = ({
  allTags,
  selectedTags,
  onToggle,
}: {
  allTags: MarketplaceTag[];
  selectedTags: string[];
  onToggle: (name: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? allTags : allTags.slice(0, 12);

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((tag) => {
        const active = selectedTags.includes(tag.name);
        return (
          <button
            key={tag.id}
            onClick={() => onToggle(tag.name)}
            className={`
              inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium
              transition-all duration-200 border
              ${active
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-secondary/50 text-secondary-foreground border-border hover:bg-secondary hover:border-primary/30"
              }
            `}
          >
            <Tag className="h-3 w-3" />
            {tag.name}
            {active && <X className="h-3 w-3 ml-0.5" />}
          </button>
        );
      })}
      {allTags.length > 12 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium
            bg-muted text-muted-foreground hover:bg-muted/80 transition-colors border border-border"
        >
          {expanded ? "Show less" : `+${allTags.length - 12} more`}
        </button>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Listing Card
// ---------------------------------------------------------------------------

const conditionColors: Record<string, string> = {
  New: "bg-emerald-500 text-white",
  Used: "bg-amber-500 text-white",
  Refurbished: "bg-blue-500 text-white",
};

const ListingCard = ({ listing }: { listing: MarketplaceListing }) => {
  const mainImage = listing.images.length > 0 ? listing.images[0] : null;

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  };

  return (
    <Link
      to={`/marketplace/${listing.id}`}
      className="group block bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 hover:border-[#1A2E20]/30 dark:hover:border-white/30 transition-all duration-500 hover:-translate-y-2 shadow-sm hover:shadow-xl flex flex-col h-full"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-[#E8E4D9] dark:bg-[#131A15] overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-[#1A2E20]/20 dark:text-white/20" />
          </div>
        )}
        {/* Condition badge */}
        <span
          className={`absolute top-4 right-4 px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-md
            ${conditionColors[listing.condition] || "bg-[#1A2E20] text-white"}`}
        >
          {listing.condition}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 p-6 flex flex-col gap-4">
        <h3 className="font-display font-bold text-xl text-[#1A2E20] dark:text-[#E8E4D9] line-clamp-2 leading-tight group-hover:text-amber-700 dark:group-hover:text-amber-500 transition-colors">
          {listing.title}
        </h3>

        <div className="flex items-baseline gap-1 mt-auto">
          <span className="text-[#1A2E20] dark:text-[#E8E4D9] font-bold">₹</span>
          <p className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
            {listing.price.toLocaleString("en-IN")}
          </p>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#1A2E20]/10 dark:border-white/10 flex flex-col gap-2">
           <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2A4035]/70 dark:text-[#A0B0A5]/70 truncate">
             <MapPin className="h-3.5 w-3.5 shrink-0" />
             {listing.district ? `${listing.district}, ${listing.state}` : listing.state}
           </span>
           <span className="text-xs font-bold uppercase tracking-wider text-[#2A4035]/50 dark:text-[#A0B0A5]/50">
             Posted {timeAgo(listing.created_at)}
           </span>
        </div>
      </div>
    </Link>
  );
};

const Marketplace = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  // Data
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [allTags, setAllTags] = useState<MarketplaceTag[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 20 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    searchParams.get("tags") ? searchParams.get("tags")!.split(",") : []
  );
  const [selectedState, setSelectedState] = useState(searchParams.get("state") || "");
  const [selectedCondition, setSelectedCondition] = useState(searchParams.get("condition") || "");
  const [priceRange, setPriceRange] = useState(searchParams.get("price") || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "newest");
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get("page")) || 1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Load tags & states on mount
  useEffect(() => {
    marketplaceService.getTags().then((res) => setAllTags(res.data)).catch(() => {});
    marketplaceService.getStates().then((res) => setStates(res.data)).catch(() => {});
  }, []);


  // Build filters and fetch listings
  const fetchListings = useCallback(async () => {
    setLoading(true);
    const filters: ListingFilters = {
      q: searchText.trim() || undefined,
      tags: selectedTags.length > 0 ? selectedTags.join(",") : undefined,
      state: selectedState || undefined,
      condition: selectedCondition || undefined,
      sort: sortBy,
      page: currentPage,
      limit: 20,
    };

    // Price range
    if (priceRange === "0-500") { filters.min_price = 0; filters.max_price = 500; }
    else if (priceRange === "500-2000") { filters.min_price = 500; filters.max_price = 2000; }
    else if (priceRange === "2000-5000") { filters.min_price = 2000; filters.max_price = 5000; }
    else if (priceRange === "5000+") { filters.min_price = 5000; }

    try {
      const res = await marketplaceService.listListings(filters);
      setListings(res.data.items);
      setPagination({ total: res.data.total, page: res.data.page, pages: res.data.pages, limit: res.data.limit });
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }, [searchText, selectedTags, selectedState, selectedCondition, priceRange, sortBy, currentPage]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  // Sync filters to URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchText.trim()) params.set("q", searchText.trim());
    if (selectedTags.length) params.set("tags", selectedTags.join(","));
    if (selectedState) params.set("state", selectedState);
    if (selectedCondition) params.set("condition", selectedCondition);
    if (priceRange) params.set("price", priceRange);
    if (sortBy !== "newest") params.set("sort", sortBy);
    if (currentPage > 1) params.set("page", String(currentPage));
    setSearchParams(params, { replace: true });
  }, [searchText, selectedTags, selectedState, selectedCondition, priceRange, sortBy, currentPage, setSearchParams]);

  const toggleTag = (name: string) => {
    setSelectedTags((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchText("");
    setSelectedTags([]);
    setSelectedState("");
    setSelectedCondition("");
    setPriceRange("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasFilters = searchText || selectedTags.length > 0 || selectedState || selectedCondition || priceRange;

  return (
    <AppLayout>
      <PageTransition className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 flex flex-col md:flex-row md:items-end justify-between gap-12">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-amber-700 dark:text-amber-400 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Store className="h-4 w-4" /> B2B Marketplace
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("marketplace.title", "KrushiRaah Marketplace")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">
              {t("marketplace.subtitle", "Buy and sell agricultural products securely.")}
            </p>
          </div>
          <Link
            to="/marketplace/new"
            className="shrink-0 flex items-center justify-center px-8 py-5 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform shadow-md"
          >
            <Plus className="h-5 w-5 mr-3" /> {t("marketplace.sellSomething", "Create Listing")}
          </Link>
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-7xl mx-auto p-8 md:p-16">
          
          {/* SEARCH & FILTERS SECTION */}
          <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm mb-12 space-y-8">
            <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-[#2A4035]/50 dark:text-[#A0B0A5]/50" />
              <input
                type="text"
                placeholder={t("marketplace.searchPlaceholder", "Search marketplace...")}
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value); setCurrentPage(1); }}
                className="w-full pl-16 pr-12 py-5 bg-[#E8E4D9]/30 dark:bg-white/5 border-none rounded-none text-xl placeholder:text-[#2A4035]/50 dark:placeholder:text-[#A0B0A5]/50 focus:outline-none focus:ring-0 transition-all font-display"
              />
              {searchText && (
                <button
                  onClick={() => setSearchText("")}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-[#2A4035] dark:text-[#A0B0A5] hover:text-[#1A2E20] dark:hover:text-white"
                >
                  <X className="h-6 w-6" />
                </button>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("marketplace.allStates", "State")}</label>
                <div className="relative">
                  <select
                    value={selectedState}
                    onChange={(e) => { setSelectedState(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none pl-4 pr-10 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg text-[#1A2E20] dark:text-[#E8E4D9] focus:outline-none cursor-pointer"
                  >
                    <option value="">{t("marketplace.allStates", "All States")}</option>
                    {states.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 pointer-events-none" />
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("marketplace.anyPrice", "Price Range")}</label>
                <div className="relative">
                  <select
                    value={priceRange}
                    onChange={(e) => { setPriceRange(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none pl-4 pr-10 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg text-[#1A2E20] dark:text-[#E8E4D9] focus:outline-none cursor-pointer"
                  >
                    <option value="">{t("marketplace.anyPrice", "Any Price")}</option>
                    <option value="0-500">₹0 – ₹500</option>
                    <option value="500-2000">₹500 – ₹2,000</option>
                    <option value="2000-5000">₹2,000 – ₹5,000</option>
                    <option value="5000+">₹5,000+</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 pointer-events-none" />
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t("marketplace.allConditions", "Condition")}</label>
                <div className="relative">
                  <select
                    value={selectedCondition}
                    onChange={(e) => { setSelectedCondition(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none pl-4 pr-10 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg text-[#1A2E20] dark:text-[#E8E4D9] focus:outline-none cursor-pointer"
                  >
                    <option value="">{t("marketplace.allConditions", "Any Condition")}</option>
                    <option value="New">{t("marketplace.new", "New")}</option>
                    <option value="Used">{t("marketplace.used", "Used")}</option>
                    <option value="Refurbished">{t("marketplace.refurbished", "Refurbished")}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 pointer-events-none" />
                </div>
              </div>

              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20]/70 dark:text-[#E8E4D9]/70">{t('marketplace.sortBy')}</label>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                    className="w-full appearance-none pl-4 pr-10 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg text-[#1A2E20] dark:text-[#E8E4D9] focus:outline-none cursor-pointer"
                  >
                    <option value="newest">{t("marketplace.newestFirst", "Newest First")}</option>
                    <option value="price_asc">{t('marketplace.priceLowHigh')}</option>
                    <option value="price_desc">{t('marketplace.priceHighLow')}</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 pointer-events-none" />
                </div>
              </div>
            </div>

            {hasFilters && (
              <div className="pt-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider text-sm hover:bg-rose-500/20 transition-colors"
                >
                  <X className="h-4 w-4" />{t("marketplace.clearFilters", "Clear Filters")}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="h-px bg-[#1A2E20]/10 dark:bg-white/10 flex-1" />
            <span className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/60 dark:text-[#A0B0A5]/60">
              {pagination.total} {pagination.total === 1 ? "listing" : "listings"} found
            </span>
            <div className="h-px bg-[#1A2E20]/10 dark:bg-white/10 flex-1" />
          </div>

          {/* LISTINGS GRID */}
          {loading ? (
            <div className="flex items-center justify-center py-32">
              <Loader2 className="h-12 w-12 text-[#1A2E20] dark:text-[#E8E4D9] animate-spin" />
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center border border-dashed border-[#1A2E20]/20 dark:border-white/20 bg-white/30 dark:bg-[#0A100C]/30">
              <ShoppingBag className="h-16 w-16 text-[#2A4035]/40 dark:text-[#A0B0A5]/40 mb-6" />
              <h3 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9] mb-2">
                {hasFilters ? t("marketplace.noMatches", "No matches found") : t("marketplace.empty", "Marketplace is empty")}
              </h3>
              <p className="text-lg text-[#2A4035] dark:text-[#A0B0A5] mb-8">
                {hasFilters
                  ? t("marketplace.adjustSearch", "Try adjusting your search criteria.")
                  : t("marketplace.beFirst", "Be the first to list an item.")
                }
              </p>
              {hasFilters ? (
                <button
                  onClick={clearFilters}
                  className="px-8 py-4 bg-[#1A2E20] text-white font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform"
                >{t("marketplace.clearAllFilters", "Clear All Filters")}</button>
              ) : (
                <Link
                  to="/marketplace/new"
                  className="px-8 py-4 bg-[#1A2E20] text-white font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform inline-flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />{t("marketplace.createListing", "Create Listing")}
                </Link>
              )}
            </div>
          ) : (
            <>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {listings.map((listing) => (
                  <StaggerItem key={listing.id}>
                    <ListingCard listing={listing} />
                  </StaggerItem>
                ))}
              </StaggerContainer>

              {/* PAGINATION */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-16 pt-8 border-t border-[#1A2E20]/10 dark:border-white/10">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="px-6 py-3 border border-[#1A2E20]/20 dark:border-white/20 bg-white dark:bg-[#0A100C] text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-xs hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  >{t("common.previous", "Prev")}</button>
                  
                  <div className="flex gap-2">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                      .filter((p) => Math.abs(p - currentPage) <= 2 || p === 1 || p === pagination.pages)
                      .map((p, idx, arr) => {
                        const prev = arr[idx - 1];
                        const showEllipsis = prev && p - prev > 1;
                        return (
                          <span key={p} className="contents">
                            {showEllipsis && <span className="text-[#2A4035] dark:text-[#A0B0A5] px-2 self-end">…</span>}
                            <button
                              onClick={() => setCurrentPage(p)}
                              className={`w-12 h-12 flex items-center justify-center font-bold transition-colors ${
                                p === currentPage
                                  ? "bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20]"
                                  : "bg-white dark:bg-[#0A100C] border border-[#1A2E20]/20 dark:border-white/20 text-[#1A2E20] dark:text-[#E8E4D9] hover:border-[#1A2E20]"
                              }`}
                            >
                              {p}
                            </button>
                          </span>
                        );
                      })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
                    disabled={currentPage >= pagination.pages}
                    className="px-6 py-3 border border-[#1A2E20]/20 dark:border-white/20 bg-white dark:bg-[#0A100C] text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-xs hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  >{t("common.next", "Next")}</button>
                </div>
              )}
            </>
          )}
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default Marketplace;
