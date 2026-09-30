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
  New: "bg-emerald-500/15 text-emerald-700 border-emerald-500/30",
  Used: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  Refurbished: "bg-blue-500/15 text-blue-700 border-blue-500/30",
};

const statusColors: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-700",
  sold: "bg-red-500/15 text-red-700",
  expired: "bg-gray-500/15 text-gray-500",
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
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (error || !listing) {
    return (
      <AppLayout>
        <PageTransition>
          <div className="flex flex-col items-center justify-center py-20">
            <Package className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h2 className="font-display font-semibold text-lg mb-2">{error || "Listing not found"}</h2>
            <Link to="/marketplace" className="text-primary text-sm hover:underline">{t("marketplace.backToMarketplace")}</Link>
          </div>
        </PageTransition>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageTransition>
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground
            transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />{t("common.back")}</button>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Images + Details */}
          <div className="lg:col-span-3 space-y-5">
            {/* Image Gallery */}
            <div className="relative bg-card border border-border rounded-xl overflow-hidden">
              {listing.images.length > 0 ? (
                <div className="relative aspect-[4/3]">
                  <img
                    src={listing.images[activeImage]}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                  {listing.images.length > 1 && (
                    <>
                      <button
                        onClick={() => setActiveImage((i) => (i - 1 + listing.images.length) % listing.images.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70
                          text-white rounded-full p-1.5 transition-colors"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setActiveImage((i) => (i + 1) % listing.images.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70
                          text-white rounded-full p-1.5 transition-colors"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                        {listing.images.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveImage(idx)}
                            className={`w-2 h-2 rounded-full transition-all ${
                              idx === activeImage ? "bg-white scale-125" : "bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="aspect-[4/3] flex items-center justify-center bg-muted">
                  <Package className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}

              {/* Thumbnail strip */}
              {listing.images.length > 1 && (
                <div className="flex gap-2 p-3 bg-muted/50">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all shrink-0
                        ${idx === activeImage ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border
                      ${conditionColors[listing.condition] || ""}`}>
                      {listing.condition}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold
                      ${statusColors[listing.status] || ""}`}>
                      {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                    </span>
                  </div>
                  <h1 className="text-xl md:text-2xl font-display font-bold text-foreground">
                    {listing.title}
                  </h1>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-primary flex items-center gap-0.5 shrink-0">
                  <IndianRupee className="h-6 w-6" />
                  {listing.price.toLocaleString("en-IN")}
                </p>
              </div>

              {/* Tags */}
              {listing.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {listing.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      to={`/marketplace?tags=${tag.name}`}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
                        bg-primary/8 text-primary border border-primary/15 hover:bg-primary/15 transition-colors"
                    >
                      <Tag className="h-3 w-3" />
                      {tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Location + Date */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {listing.district ? `${listing.district}, ${listing.state}` : listing.state}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  Posted {formatDate(listing.created_at)}
                </span>
              </div>

              {/* Description */}
              {listing.description && (
                <div>
                  <h3 className="font-display font-semibold text-sm text-foreground mb-1">{t("marketplace.description")}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                    {listing.description}
                  </p>
                </div>
              )}

              {/* Owner actions */}
              {isOwner && (
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <Link
                    to={`/marketplace/edit/${listing.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-secondary text-secondary-foreground
                      rounded-lg text-xs font-medium hover:bg-secondary/80 transition-colors"
                  >
                    <Edit className="h-3.5 w-3.5" />{t("common.edit")}</Link>
                  <button
                    onClick={handleStatusToggle}
                    disabled={statusUpdating}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-primary/10 text-primary
                      rounded-lg text-xs font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    {statusUpdating ? "Updating..." : listing.status === "active" ? "Mark as Sold" : "Re-activate"}
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-destructive/10 text-destructive
                      rounded-lg text-xs font-medium hover:bg-destructive/20 transition-colors disabled:opacity-50 ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Seller Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-xl p-5 space-y-4 sticky top-20">
              <h3 className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
                <Store className="h-4 w-4 text-primary" />{t("marketplace.sellerInfo")}</h3>

              <div className="flex items-center gap-3">
                <div className="bg-primary/10 rounded-full p-2.5">
                  <UserIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{listing.vendor.display_name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {listing.vendor.district ? `${listing.vendor.district}, ${listing.vendor.state}` : listing.vendor.state}
                  </p>
                </div>
              </div>

              {/* Contact buttons */}
              <div className="space-y-2">
                <a
                  href={`tel:${listing.vendor.phone}`}
                  className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-secondary
                    text-secondary-foreground rounded-xl text-sm font-medium hover:bg-secondary/80
                    transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  Call {listing.vendor.phone}
                </a>

                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2.5
                      bg-[#25D366] text-white rounded-xl text-sm font-medium
                      hover:bg-[#20BD5A] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />{t("marketplace.messageWhatsApp")}</a>
                )}
              </div>

              {/* Expiry info */}
              {listing.status === "active" && listing.expires_at && (
                <p className="text-[11px] text-muted-foreground text-center">
                  This listing expires on {formatDate(listing.expires_at)}
                </p>
              )}
            </div>
          </div>
        </div>
      </PageTransition>
    </AppLayout>
  );
};

export default ListingDetail;
