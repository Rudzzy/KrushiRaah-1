import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Store, Plus, Package, IndianRupee, Edit, Trash2, CheckCircle,
  RotateCcw, Loader2, Eye, Tag, MapPin, Clock,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { PageTransition } from "@/components/ui/PageTransition";
import { StaggerContainer, StaggerItem } from "@/components/ui/StaggerContainer";
import {
  marketplaceService,
  type MarketplaceListing,
  type VendorProfileOut,
} from "@/services/api";
import { VendorProfileForm } from "@/components/VendorProfileForm";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  active: { label: "Active", color: "text-emerald-700", bg: "bg-emerald-500/15 border-emerald-500/30" },
  sold: { label: "Sold", color: "text-red-700", bg: "bg-red-500/15 border-red-500/30" },
  expired: { label: "Expired", color: "text-gray-500", bg: "bg-gray-500/15 border-gray-500/30" },
};

const MyListings = () => {
  const { t } = useLanguage();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<number | null>(null);

  // Vendor Profile State
  const [vendorProfile, setVendorProfile] = useState<VendorProfileOut | null>(null);
  const [states, setStates] = useState<string[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [listRes, vpRes, statesRes] = await Promise.all([
        marketplaceService.getMyListings(),
        marketplaceService.getVendorProfile(),
        marketplaceService.getStates(),
      ]);
      setListings(listRes.data);
      if (vpRes.data) setVendorProfile(vpRes.data);
      setStates(statesRes.data);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this listing?")) return;
    setActionId(id);
    try {
      await marketplaceService.deleteListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert("Failed to delete.");
    } finally {
      setActionId(null);
    }
  };

  const handleStatusToggle = async (listing: MarketplaceListing) => {
    const newStatus = listing.status === "active" ? "sold" : "active";
    setActionId(listing.id);
    try {
      const res = await marketplaceService.updateListingStatus(listing.id, newStatus);
      setListings((prev) => prev.map((l) => (l.id === listing.id ? res.data : l)));
    } catch {
      alert("Failed to update status.");
    } finally {
      setActionId(null);
    }
  };

  const stats = {
    active: listings.filter((l) => l.status === "active").length,
    sold: listings.filter((l) => l.status === "sold").length,
    expired: listings.filter((l) => l.status === "expired").length,
  };

  const handleSaveProfile = async (data: any) => {
    setProfileSaving(true);
    try {
      const res = await marketplaceService.upsertVendorProfile(data);
      setVendorProfile(res.data);
      setEditingProfile(false);
    } catch {
      alert("Failed to save profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <AppLayout>
      <PageTransition>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl md:text-2xl font-display font-bold text-foreground flex items-center gap-2">
              <Store className="h-6 w-6 text-primary" />
              {t("myListings.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {t("myListings.subtitle")}
            </p>
          </div>
          <Link
            to="/marketplace/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground
              rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
            {t("myListings.newListing")}
          </Link>
        </div>

        {/* Vendor Profile Section */}
        {vendorProfile && (
          <div className="mb-6">
            {editingProfile ? (
              <VendorProfileForm
                initialData={vendorProfile}
                states={states}
                onSave={handleSaveProfile}
                saving={profileSaving}
                onCancel={() => setEditingProfile(false)}
              />
            ) : (
              <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-display font-semibold text-foreground flex items-center gap-2 mb-1">
                    <Store className="h-4 w-4 text-primary" />
                    {vendorProfile.display_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {vendorProfile.district ? `${vendorProfile.district}, ` : ""}{vendorProfile.state} | {vendorProfile.phone}
                  </p>
                </div>
                <button
                  onClick={() => setEditingProfile(true)}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium
                    hover:bg-secondary/80 transition-colors inline-flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Edit Profile
                </button>
              </div>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: t("myListings.active"), value: stats.active, color: "text-emerald-600", bg: "bg-emerald-500/10" },
            { label: t("myListings.sold"), value: stats.sold, color: "text-red-600", bg: "bg-red-500/10" },
            { label: t("myListings.expired"), value: stats.expired, color: "text-gray-500", bg: "bg-gray-500/10" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Listings */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-primary/10 rounded-2xl p-4 mb-4">
              <Package className="h-10 w-10 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-lg text-foreground mb-1">
              {t("myListings.noListings")}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t("myListings.noListingsDesc")}
            </p>
            <Link
              to="/marketplace/new"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium
                hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Create a listing
            </Link>
          </div>
        ) : (
          <StaggerContainer className="space-y-3">
            {listings.map((listing) => {
              const sc = statusConfig[listing.status] || statusConfig.active;
              const mainImage = listing.images.length > 0 ? listing.images[0] : null;
              const isProcessing = actionId === listing.id;

              return (
                <StaggerItem key={listing.id}>
                  <div className="bg-card border border-border rounded-xl overflow-hidden
                    hover:shadow-card transition-shadow">
                    <div className="flex flex-col sm:flex-row">
                      {/* Image */}
                      <div className="sm:w-36 sm:h-auto aspect-video sm:aspect-square shrink-0 bg-muted overflow-hidden">
                        {mainImage ? (
                          <img src={mainImage} alt={listing.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="h-8 w-8 text-muted-foreground/30" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-4 flex flex-col gap-2 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${sc.bg} ${sc.color}`}>
                                {sc.label}
                              </span>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <Clock className="h-3 w-3" />
                                {formatDate(listing.created_at)}
                              </span>
                            </div>
                            <h3 className="font-semibold text-foreground truncate text-sm">
                              {listing.title}
                            </h3>
                          </div>
                          <p className="text-lg font-bold text-primary flex items-center gap-0.5 shrink-0">
                            <IndianRupee className="h-4 w-4" />
                            {listing.price.toLocaleString("en-IN")}
                          </p>
                        </div>

                        {/* Tags & Location */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {listing.district ? `${listing.district}, ${listing.state}` : listing.state}
                          </span>
                          {listing.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag.id}
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-primary/8
                                text-primary rounded-full border border-primary/15"
                            >
                              <Tag className="h-2.5 w-2.5" />
                              {tag.name}
                            </span>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-auto pt-2">
                          <Link
                            to={`/marketplace/${listing.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-secondary
                              text-secondary-foreground rounded-lg text-[11px] font-medium
                              hover:bg-secondary/80 transition-colors"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Link>
                          <Link
                            to={`/marketplace/edit/${listing.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-secondary
                              text-secondary-foreground rounded-lg text-[11px] font-medium
                              hover:bg-secondary/80 transition-colors"
                          >
                            <Edit className="h-3 w-3" />
                            Edit
                          </Link>
                          {listing.status !== "expired" && (
                            <button
                              onClick={() => handleStatusToggle(listing)}
                              disabled={isProcessing}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-primary/10
                                text-primary rounded-lg text-[11px] font-medium
                                hover:bg-primary/20 transition-colors disabled:opacity-50"
                            >
                              {listing.status === "active" ? (
                                <><CheckCircle className="h-3 w-3" /> Mark Sold</>
                              ) : (
                                <><RotateCcw className="h-3 w-3" /> Re-activate</>
                              )}
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(listing.id)}
                            disabled={isProcessing}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-destructive/10
                              text-destructive rounded-lg text-[11px] font-medium
                              hover:bg-destructive/20 transition-colors disabled:opacity-50 ml-auto"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </PageTransition>
    </AppLayout>
  );
};

export default MyListings;
