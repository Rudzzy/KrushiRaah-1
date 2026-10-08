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
  active: { label: "Active", color: "text-white", bg: "bg-emerald-500" },
  sold: { label: "Sold", color: "text-white", bg: "bg-rose-500" },
  expired: { label: "Expired", color: "text-[#A0B0A5]", bg: "bg-[#2A4035]" },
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
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO SECTION */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-amber-700 dark:text-amber-400 text-sm font-semibold uppercase tracking-wider mb-8 shadow-sm">
              <Store className="h-4 w-4" /> My Store
            </div>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-6 tracking-tight">
              {t("myListings.title", "My Listings")}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] max-w-2xl mx-auto font-medium leading-relaxed">
              {t("myListings.subtitle", "Manage your agricultural products and seller profile.")}
            </p>
            <Link
              to="/marketplace/new"
              className="mt-8 inline-flex items-center justify-center px-8 py-5 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform shadow-md"
            >
              <Plus className="h-5 w-5 mr-3" /> {t("myListings.newListing", "Create New Listing")}
            </Link>
          </div>
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-6xl mx-auto p-8 md:p-16 space-y-12">
          
          {/* VENDOR PROFILE */}
          {vendorProfile && (
            <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 shadow-sm">
              {editingProfile ? (
                <VendorProfileForm
                  initialData={vendorProfile}
                  states={states}
                  onSave={handleSaveProfile}
                  saving={profileSaving}
                  onCancel={() => setEditingProfile(false)}
                />
              ) : (
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h3 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9] mb-2 flex items-center gap-3">
                      <Store className="h-6 w-6 text-[#2A4035] dark:text-[#A0B0A5]" />
                      {vendorProfile.display_name}
                    </h3>
                    <p className="text-lg text-[#2A4035] dark:text-[#A0B0A5] font-medium">
                      {vendorProfile.district ? `${vendorProfile.district}, ` : ""}{vendorProfile.state} | {vendorProfile.phone}
                    </p>
                  </div>
                  <button
                    onClick={() => setEditingProfile(true)}
                    className="px-6 py-3 border border-[#1A2E20]/20 dark:border-white/20 text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-xs hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                  >
                    <Edit className="h-4 w-4 mr-2 inline" />{t("profile.editProfile", "Edit Profile")}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STATS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: t("myListings.active", "Active"), value: stats.active, border: "border-[#1A2E20]/10 dark:border-white/10" },
              { label: t("myListings.sold", "Sold"), value: stats.sold, border: "border-rose-500/20" },
              { label: t("myListings.expired", "Expired"), value: stats.expired, border: "border-amber-500/20" },
            ].map((stat) => (
              <div key={stat.label} className={`bg-white dark:bg-[#0A100C] border ${stat.border} p-8 text-center shadow-sm`}>
                <p className="font-display text-5xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-2">{stat.value}</p>
                <p className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* LISTINGS */}
          <div className="pt-8 border-t border-[#1A2E20]/10 dark:border-white/10">
            <h2 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9] mb-8">{t("myListings.title", "My Listings")}</h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-12 w-12 text-[#1A2E20] dark:text-[#E8E4D9] animate-spin" />
              </div>
            ) : listings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-[#1A2E20]/20 dark:border-white/20 bg-white/30 dark:bg-[#0A100C]/30">
                <Package className="h-16 w-16 text-[#2A4035]/40 dark:text-[#A0B0A5]/40 mb-6" />
                <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-2">
                  {t("myListings.noListings", "No Listings Yet")}
                </h3>
                <p className="text-[#2A4035] dark:text-[#A0B0A5] mb-8">
                  {t("myListings.noListingsDesc", "You haven't posted any products.")}
                </p>
                <Link
                  to="/marketplace/new"
                  className="px-8 py-4 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform inline-flex items-center gap-3 shadow-md"
                >
                  <Plus className="h-4 w-4" />{t("marketplace.createListing", "Create Listing")}
                </Link>
              </div>
            ) : (
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {listings.map((listing) => {
                  const sc = statusConfig[listing.status] || statusConfig.active;
                  const mainImage = listing.images.length > 0 ? listing.images[0] : null;
                  const isProcessing = actionId === listing.id;

                  return (
                    <StaggerItem key={listing.id}>
                      <div className="group bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 hover:border-[#1A2E20]/30 dark:hover:border-white/30 transition-all duration-300 shadow-sm flex flex-col h-full relative overflow-hidden">
                        
                        {/* Image */}
                        <div className="relative aspect-[16/9] bg-[#E8E4D9] dark:bg-[#131A15] overflow-hidden">
                          {mainImage ? (
                            <img src={mainImage} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-12 w-12 text-[#1A2E20]/20 dark:text-white/20" />
                            </div>
                          )}
                          <span className={`absolute top-4 right-4 px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-md ${sc.bg} ${sc.color}`}>
                            {sc.label}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6 flex flex-col">
                          <h3 className="font-display font-bold text-xl text-[#1A2E20] dark:text-[#E8E4D9] mb-2 truncate">
                            {listing.title}
                          </h3>
                          
                          <div className="flex items-baseline gap-1 mb-6">
                            <span className="text-[#1A2E20] dark:text-[#E8E4D9] font-bold">₹</span>
                            <p className="font-display text-3xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
                              {listing.price.toLocaleString("en-IN")}
                            </p>
                          </div>

                          <div className="mt-auto space-y-4">
                            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#2A4035]/70 dark:text-[#A0B0A5]/70">
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                {formatDate(listing.created_at)}
                              </span>
                            </div>

                            {/* Actions */}
                            <div className="pt-4 border-t border-[#1A2E20]/10 dark:border-white/10 flex flex-wrap items-center gap-2">
                              <Link
                                to={`/marketplace/${listing.id}`}
                                className="inline-flex items-center justify-center px-4 py-2 bg-[#E8E4D9] dark:bg-white/10 text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-[10px] hover:opacity-80 transition-opacity"
                              >
                                <Eye className="h-3 w-3 mr-1" />{t("common.view", "View")}
                              </Link>
                              <Link
                                to={`/marketplace/edit/${listing.id}`}
                                className="inline-flex items-center justify-center px-4 py-2 border border-[#1A2E20]/20 dark:border-white/20 text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-[10px] hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                              >
                                <Edit className="h-3 w-3 mr-1" />{t("common.edit", "Edit")}
                              </Link>
                              
                              {listing.status !== "expired" && (
                                <button
                                  onClick={() => handleStatusToggle(listing)}
                                  disabled={isProcessing}
                                  className="inline-flex items-center justify-center px-4 py-2 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-[10px] hover:opacity-90 transition-opacity disabled:opacity-50"
                                >
                                  {listing.status === "active" ? (
                                    <><CheckCircle className="h-3 w-3 mr-1" />{t("marketplace.markSold", "Sold")}</>
                                  ) : (
                                    <><RotateCcw className="h-3 w-3 mr-1" />{t("marketplace.reactivate", "Reactivate")}</>
                                  )}
                                </button>
                              )}
                              
                              <button
                                onClick={() => handleDelete(listing.id)}
                                disabled={isProcessing}
                                className="inline-flex items-center justify-center px-4 py-2 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider text-[10px] hover:bg-rose-500/20 transition-colors disabled:opacity-50 ml-auto"
                              >
                                <Trash2 className="h-3 w-3" />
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
          </div>
        </div>
      </div>
    </AppLayout>
  );
};


export default MyListings;
