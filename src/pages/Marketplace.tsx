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
  New: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  Used: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  Refurbished: "bg-blue-500/15 text-blue-700 border-blue-500/30",
};

const ListingCard = ({ listing }: { listing: MarketplaceListing }) => {
  const mainImage = listing.images.length > 0
    ? listing.images[0]
    : null;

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
      className="group bg-card border border-border rounded-xl overflow-hidden shadow-card
        hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-12 w-12 text-muted-foreground/40" />
          </div>
        )}
        {/* Condition badge */}
        <span
          className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-semibold border
            ${conditionColors[listing.condition] || "bg-secondary text-secondary-foreground border-border"}`}
        >
          {listing.condition}
        </span>
        {/* Image count */}
        {listing.images.length > 1 && (
          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
            1/{listing.images.length}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-4 flex flex-col gap-2">
        <h3 className="font-display font-semibold text-card-foreground line-clamp-2 text-sm leading-snug group-hover:text-primary transition-colors">
          {listing.title}
        </h3>

        <p className="text-lg font-bold text-primary flex items-center gap-0.5">
          <IndianRupee className="h-4 w-4" />
          {listing.price.toLocaleString("en-IN")}
        </p>

        {/* Tags */}
        {listing.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {listing.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium
                  bg-primary/8 text-primary border border-primary/15"
              >
                {tag.name}
              </span>
            ))}
            {listing.tags.length > 3 && (
              <span className="text-[10px] text-muted-foreground">+{listing.tags.length - 3}</span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0" />
            {listing.district ? `${listing.district}, ${listing.state}` : listing.state}
          </span>
          <span>{timeAgo(listing.created_at)}</span>
        </div>
      </div>
    </Link>
  );
};

// ---------------------------------------------------------------------------
// Main Marketplace Page
// ---------------------------------------------------------------------------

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
      <PageTransition>
        {/* Hero / Header */}
        <div className="relative rounded-2xl overflow-hidden mb-6 bg-gradient-to-br from-primary/90 via-primary to-emerald-700 p-6 md:p-8">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
              backgroundSize: "32px 32px"
            }} />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-3">
                <Store className="h-7 w-7" />
                {t("marketplace.title")}
              </h1>
              <p className="text-white/80 mt-1 text-sm md:text-base">
                {t("marketplace.subtitle")}
              </p>
            </div>
            <Link
              to="/marketplace/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-primary font-semibold
                rounded-xl hover:bg-white/90 transition-colors shadow-lg text-sm shrink-0"
            >
              <Plus className="h-4 w-4" />
              {t("marketplace.sellSomething")}
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder={t("marketplace.searchPlaceholder")}
              value={searchText}
              onChange={(e) => { setSearchText(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm
                placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                focus:border-primary transition-all"
            />
            {searchText && (
              <button
                onClick={() => setSearchText("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Tag Cloud */}
        {allTags.length > 0 && (
          <div className="mb-4">
            <TagCloud allTags={allTags} selectedTags={selectedTags} onToggle={toggleTag} />
          </div>
        )}

        {/* Filter Row */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-card border border-border rounded-lg
              text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/30
              transition-all md:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            {t("marketplace.filters")}
            <ChevronDown className={`h-3 w-3 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
          </button>

          <div className={`flex flex-wrap gap-2 w-full md:w-auto ${filtersOpen ? "flex" : "hidden md:flex"}`}>
            {/* State dropdown */}
            <div className="relative">
              <select
                value={selectedState}
                onChange={(e) => { setSelectedState(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-3 pr-7 py-2 bg-card border border-border rounded-lg text-xs
                  font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                  focus:border-primary cursor-pointer min-w-[140px]"
              >
                <option value="">{t("marketplace.allStates")}</option>
                {states.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
            </div>

            {/* Price dropdown */}
            <div className="relative">
              <select
                value={priceRange}
                onChange={(e) => { setPriceRange(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-3 pr-7 py-2 bg-card border border-border rounded-lg text-xs
                  font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                  focus:border-primary cursor-pointer min-w-[120px]"
              >
                <option value="">{t("marketplace.anyPrice")}</option>
                <option value="0-500">₹0 – ₹500</option>
                <option value="500-2000">₹500 – ₹2,000</option>
                <option value="2000-5000">₹2,000 – ₹5,000</option>
                <option value="5000+">₹5,000+</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
            </div>

            {/* Condition dropdown */}
            <div className="relative">
              <select
                value={selectedCondition}
                onChange={(e) => { setSelectedCondition(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-3 pr-7 py-2 bg-card border border-border rounded-lg text-xs
                  font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                  focus:border-primary cursor-pointer min-w-[110px]"
              >
                <option value="">{t("marketplace.allConditions")}</option>
                <option value="New">New</option>
                <option value="Used">Used</option>
                <option value="Refurbished">Refurbished</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
            </div>

            {/* Sort dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="appearance-none pl-3 pr-7 py-2 bg-card border border-border rounded-lg text-xs
                  font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                  focus:border-primary cursor-pointer min-w-[130px]"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium
                text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              <X className="h-3 w-3" />
              Clear filters
            </button>
          )}

          {/* Results count */}
          <span className="ml-auto text-xs text-muted-foreground">
            {pagination.total} {pagination.total === 1 ? "listing" : "listings"}
          </span>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-primary/10 rounded-2xl p-4 mb-4">
              <ShoppingBag className="h-10 w-10 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-lg text-foreground mb-1">
              {hasFilters ? "No listings match your filters" : "No listings yet"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {hasFilters
                ? "Try adjusting your search or filters"
                : "Be the first to list something on the marketplace!"
              }
            </p>
            {hasFilters ? (
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium
                  hover:bg-primary/90 transition-colors"
              >
                Clear all filters
              </button>
            ) : (
              <Link
                to="/marketplace/new"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium
                  hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create a listing
              </Link>
            )}
          </div>
        ) : (
          <>
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {listings.map((listing) => (
                <StaggerItem key={listing.id}>
                  <ListingCard listing={listing} />
                </StaggerItem>
              ))}
            </StaggerContainer>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="px-3 py-1.5 bg-card border border-border rounded-lg text-xs font-medium
                    disabled:opacity-40 disabled:cursor-not-allowed hover:bg-secondary transition-colors"
                >
                  Previous
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                  .filter((p) => Math.abs(p - currentPage) <= 2 || p === 1 || p === pagination.pages)
                  .map((p, idx, arr) => {
                    // Insert ellipsis
                    const prev = arr[idx - 1];
                    const showEllipsis = prev && p - prev > 1;
                    return (
                      <span key={p} className="contents">
                        {showEllipsis && <span className="text-muted-foreground text-xs px-1">…</span>}
                        <button
                          onClick={() => setCurrentPage(p)}
                          className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors
                            ${p === currentPage
                              ? "bg-primary text-primary-foreground"
                              : "bg-card border border-border hover:bg-secondary"
                            }`}
                        >
                          {p}
                        </button>
                      </span>
                    );
                  })}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={currentPage >= pagination.pages}
                  className="px-3 py-1.5 bg-card border border-border rounded-lg text-xs font-medium
                    disabled:opacity-40 disabled:cursor-not-allowed hover:bg-secondary transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </PageTransition>
    </AppLayout>
  );
};

export default Marketplace;
