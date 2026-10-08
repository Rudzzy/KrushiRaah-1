import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, IndianRupee, MapPin, Tag, Clock, Phone, MessageCircle,
  Edit, Trash2, CheckCircle, Package, Loader2, ChevronLeft, ChevronRight,
  User as UserIcon, Store,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { PageTransition } from "@/components/ui/PageTransition";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  marketplaceService,
  type MarketplaceListing,
} from "@/services/api";

const conditionColors: Record<string, string> = {
  New: "bg-emerald-500 text-white",
  Used: "bg-amber-500 text-white",
  Refurbished: "bg-blue-500 text-white",
};

const statusColors: Record<string, string> = {
  active: "bg-emerald-500 text-white",
  sold: "bg-rose-500 text-white",
  expired: "bg-[#2A4035] text-[#A0B0A5]",
};

const ListingDetail = () => {
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Check if current user owns this listing
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    marketplaceService
      .getListing(Number(id))
      .then((res) => {
        setListing(res.data);
        // Check ownership via vendor profile
        marketplaceService.getVendorProfile().then((vpRes) => {
          if (vpRes.data && res.data.vendor_id === vpRes.data.id) {
            setIsOwner(true);
          }
        }).catch(() => {});
      })
      .catch(() => setError("Listing not found."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!listing || !window.confirm("Are you sure you want to delete this listing?")) return;
    setDeleting(true);
    try {
      await marketplaceService.deleteListing(listing.id);
      navigate("/marketplace");
    } catch {
      alert("Failed to delete listing.");
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusToggle = async () => {
    if (!listing) return;
    const newStatus = listing.status === "active" ? "sold" : "active";
    setStatusUpdating(true);
    try {
      const res = await marketplaceService.updateListingStatus(listing.id, newStatus);
      setListing(res.data);
    } catch {
      alert("Failed to update status.");
    } finally {
      setStatusUpdating(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });
  };

  const whatsappLink = listing?.vendor.whatsapp
    ? `https://wa.me/${listing.vendor.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I'm interested in your listing: "${listing.title}" on KrushiRaah`)}`
    : null;

  if (loading) {
    return (
      <AppLayout>
        <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#E8E4D9] dark:bg-[#0F1612]">
          <Loader2 className="h-12 w-12 text-[#1A2E20] dark:text-[#E8E4D9] animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (error || !listing) {
    return (
      <AppLayout>
        <PageTransition className="w-full min-h-[calc(100vh-4rem)] bg-[#E8E4D9] dark:bg-[#0F1612] flex flex-col items-center justify-center py-20 text-center">
          <Package className="h-16 w-16 text-[#2A4035]/40 dark:text-[#A0B0A5]/40 mb-6" />
          <h2 className="font-display font-bold text-3xl text-[#1A2E20] dark:text-[#E8E4D9] mb-4">
            {error || "Listing not found"}
          </h2>
          <Link to="/marketplace" className="px-8 py-4 bg-[#1A2E20] text-white font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform">
            {t("marketplace.backToMarketplace", "Back to Marketplace")}
          </Link>
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageTransition className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] pb-24">
        
        {/* TOP NAVBAR */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-6 flex items-center bg-white dark:bg-[#0A100C]">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-xs hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> {t("common.back", "Back")}
          </button>
        </div>

        <div className="max-w-7xl mx-auto p-8 md:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-5 gap-12">
          
          {/* LEFT: IMAGE & DETAILS */}
          <div className="lg:col-span-3 space-y-12">
            
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="relative aspect-[4/3] bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 overflow-hidden shadow-sm">
                {listing.images.length > 0 ? (
                  <>
                    <img
                      src={listing.images[activeImage]}
                      alt={listing.title}
                      className="w-full h-full object-cover transition-all duration-700"
                    />
                    {listing.images.length > 1 && (
                      <>
                        <button
                          onClick={() => setActiveImage((i) => (i - 1 + listing.images.length) % listing.images.length)}
                          className="absolute left-4 top-1/2 -translate-y-1/2 bg-[#1A2E20]/50 hover:bg-[#1A2E20] text-white p-3 rounded-none transition-colors"
                        >
                          <ChevronLeft className="h-6 w-6" />
                        </button>
                        <button
                          onClick={() => setActiveImage((i) => (i + 1) % listing.images.length)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 bg-[#1A2E20]/50 hover:bg-[#1A2E20] text-white p-3 rounded-none transition-colors"
                        >
                          <ChevronRight className="h-6 w-6" />
                        </button>
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-black/30 p-2">
                          {listing.images.map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => setActiveImage(idx)}
                              className={`w-12 h-1.5 transition-all ${
                                idx === activeImage ? "bg-white" : "bg-white/40 hover:bg-white/70"
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center">
                    <Package className="h-16 w-16 text-[#2A4035]/20 dark:text-[#A0B0A5]/20 mb-4" />
                    <span className="text-sm font-bold uppercase tracking-wider text-[#2A4035]/40 dark:text-[#A0B0A5]/40">{t('marketplace.noImage')}</span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {listing.images.length > 1 && (
                <div className="flex gap-4">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-24 h-24 border-2 transition-all ${
                        idx === activeImage ? "border-[#1A2E20] dark:border-white shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Info */}
            <div className="space-y-8">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <span className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest ${conditionColors[listing.condition] || "bg-black text-white"}`}>
                    {listing.condition}
                  </span>
                  <span className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest ${statusColors[listing.status] || "bg-black text-white"}`}>
                    {listing.status}
                  </span>
                  <span className="text-[#2A4035] dark:text-[#A0B0A5] font-bold text-sm tracking-wide ml-auto">
                    {formatDate(listing.created_at)}
                  </span>
                </div>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] leading-tight mb-6">
                  {listing.title}
                </h1>
                <div className="flex items-baseline gap-2">
                  <span className="text-[#1A2E20] dark:text-[#E8E4D9] font-bold text-2xl">₹</span>
                  <p className="font-display text-5xl font-bold text-[#1A2E20] dark:text-[#E8E4D9]">
                    {listing.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {listing.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-6 border-t border-[#1A2E20]/10 dark:border-white/10">
                  {listing.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      to={`/marketplace?tags=${tag.name}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 text-[#1A2E20] dark:text-[#E8E4D9] text-xs font-bold uppercase tracking-wider hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                    >
                      <Tag className="h-3 w-3" />
                      {tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {listing.description && (
                <div className="pt-8 border-t border-[#1A2E20]/10 dark:border-white/10">
                  <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-6">{t("marketplace.description", "Description")}</h3>
                  <p className="text-lg text-[#2A4035] dark:text-[#A0B0A5] leading-relaxed whitespace-pre-line font-medium">
                    {listing.description}
                  </p>
                </div>
              )}

              {isOwner && (
                <div className="flex flex-wrap items-center gap-4 pt-12 border-t border-[#1A2E20]/10 dark:border-white/10">
                  <Link
                    to={`/marketplace/edit/${listing.id}`}
                    className="inline-flex items-center gap-2 px-6 py-3 border border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-sm hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                  >
                    <Edit className="h-4 w-4" />{t("common.edit", "Edit")}
                  </Link>
                  <button
                    onClick={handleStatusToggle}
                    disabled={statusUpdating}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#E8E4D9] dark:bg-white/10 text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-sm hover:opacity-80 transition-opacity disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {statusUpdating ? "Updating..." : listing.status === "active" ? "Mark as Sold" : "Re-activate"}
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider text-sm hover:bg-rose-500/20 transition-colors disabled:opacity-50 ml-auto"
                  >
                    <Trash2 className="h-4 w-4" />
                    {deleting ? "Deleting..." : "Delete Listing"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: SELLER INFO */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 sticky top-24 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <Store className="h-6 w-6 text-[#1A2E20] dark:text-[#E8E4D9]" />
                <h3 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] uppercase tracking-wider">
                  {t("marketplace.sellerInfo", "Seller Information")}
                </h3>
              </div>

              <div className="flex items-center gap-4 mb-8 p-6 bg-[#E8E4D9]/30 dark:bg-white/5 border border-[#1A2E20]/5 dark:border-white/5">
                <div className="bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] rounded-none p-4">
                  <UserIcon className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-display font-bold text-xl text-[#1A2E20] dark:text-[#E8E4D9] mb-1">{listing.vendor.display_name}</p>
                  <p className="text-sm font-bold uppercase tracking-widest text-[#2A4035]/70 dark:text-[#A0B0A5]/70 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {listing.vendor.district ? `${listing.vendor.district}, ${listing.vendor.state}` : listing.vendor.state}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <a
                  href={`tel:${listing.vendor.phone}`}
                  className="flex items-center justify-center gap-3 w-full px-8 py-5 border border-[#1A2E20] dark:border-white text-[#1A2E20] dark:text-white font-bold uppercase tracking-wider text-sm hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
                >
                  <Phone className="h-5 w-5" />
                  Call {listing.vendor.phone}
                </a>

                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full px-8 py-5 bg-[#25D366] text-white font-bold uppercase tracking-wider text-sm hover:bg-[#20BD5A] transition-colors shadow-md"
                  >
                    <MessageCircle className="h-5 w-5" /> {t("marketplace.messageWhatsApp", "WhatsApp Message")}
                  </a>
                )}
              </div>

              {listing.status === "active" && listing.expires_at && (
                <div className="mt-8 pt-6 border-t border-[#1A2E20]/10 dark:border-white/10 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#2A4035]/50 dark:text-[#A0B0A5]/50">
                    Listing Valid Until {formatDate(listing.expires_at)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default ListingDetail;
