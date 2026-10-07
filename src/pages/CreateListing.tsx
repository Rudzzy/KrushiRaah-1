import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Plus, X, Upload, Loader2, Tag, Image as ImageIcon, Store,
  IndianRupee, MapPin, Phone, MessageCircle, User as UserIcon,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { PageTransition } from "@/components/ui/PageTransition";
import {
  marketplaceService,
  uploadService,
  type MarketplaceTag,
  type VendorProfileOut,
} from "@/services/api";
import { VendorProfileForm } from "@/components/VendorProfileForm";
import { useLanguage } from "@/contexts/LanguageContext";

// ---------------------------------------------------------------------------
// Tag Input Component
// ---------------------------------------------------------------------------

const TagInput = ({
  allTags,
  selectedTags,
  onChange,
}: {
  allTags: MarketplaceTag[];
  selectedTags: string[];
  onChange: (tags: string[]) => void;
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = allTags.filter(
    (t) => t.name.includes(query.toLowerCase()) && !selectedTags.includes(t.name)
  );

  const addTag = (name: string) => {
    const normalized = name.trim().toLowerCase();
    if (normalized && !selectedTags.includes(normalized)) {
      onChange([...selectedTags, normalized]);
    }
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const removeTag = (name: string) => {
    onChange(selectedTags.filter((t) => t !== name));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim()) {
      e.preventDefault();
      addTag(query);
    }
    if (e.key === "Backspace" && !query && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  return (
    <div className="relative">
      <div
        className="flex flex-wrap items-center gap-1.5 p-2 bg-card border border-border rounded-xl
          focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary transition-all min-h-[44px]"
        onClick={() => inputRef.current?.focus()}
      >
        {selectedTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary
              rounded-full text-xs font-medium border border-primary/20"
          >
            <Tag className="h-3 w-3" />
            {tag}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
              className="hover:text-destructive transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder={selectedTags.length === 0 ? "Type to add tags..." : "Add more..."}
          className="flex-1 min-w-[120px] bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Dropdown */}
      {open && (query || filtered.length > 0) && (
        <div className="absolute z-20 mt-1 w-full bg-card border border-border rounded-xl shadow-lg
          max-h-48 overflow-auto">
          {filtered.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => addTag(tag.name)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground
                hover:bg-secondary transition-colors text-left"
            >
              <Tag className="h-3 w-3 text-muted-foreground" />
              {tag.name}
            </button>
          ))}
          {query.trim() && !allTags.some((t) => t.name === query.trim().toLowerCase()) && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => addTag(query)}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-primary
                hover:bg-primary/5 transition-colors text-left font-medium"
            >
              <Plus className="h-3 w-3" />
              Create tag: "{query.trim().toLowerCase()}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Image Uploader Component
// ---------------------------------------------------------------------------

const ImageUploader = ({
  images,
  onChange,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
}) => {
  const { t } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || images.length >= 3) return;

    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      onChange([...images, res.data.image_url]);
    } catch {
      alert("Failed to upload image.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3">
        {images.map((url, idx) => (
          <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-border group">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-1 right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5
                opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {images.length < 3 && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="w-24 h-24 rounded-xl border-2 border-dashed border-border hover:border-primary/40
              flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary
              transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Upload className="h-5 w-5" />
                <span className="text-[10px]">{t("common.upload")}</span>
              </>
            )}
          </button>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
      />
      <p className="text-[11px] text-muted-foreground">{t("marketplace.upTo3Images")}</p>
    </div>
  );
};



// ---------------------------------------------------------------------------
// Main Create/Edit Listing Page
// ---------------------------------------------------------------------------

const CreateListing = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  // Data
  const [allTags, setAllTags] = useState<MarketplaceTag[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [vendorProfile, setVendorProfile] = useState<VendorProfileOut | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("New");
  const [listingState, setListingState] = useState("");
  const [district, setDistrict] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Load initial data
  useEffect(() => {
    const load = async () => {
      try {
        const tagsRes = await marketplaceService.getTags();
        setAllTags(tagsRes.data);
      } catch (err) {
        console.error("Failed to load tags:", err);
      }
      
      try {
        const statesRes = await marketplaceService.getStates();
        setStates(statesRes.data);
      } catch (err) {
        console.error("Failed to load states:", err);
      }

      try {
        const vpRes = await marketplaceService.getVendorProfile();
        if (vpRes.data) {
          setVendorProfile(vpRes.data);
          setListingState(vpRes.data.state);
          setDistrict(vpRes.data.district);
        }
      } catch (err) {
        console.error("Failed to load vendor profile:", err);
      }
      
      setProfileLoading(false);
    };
    load();
  }, []);

  // If editing, load existing listing
  useEffect(() => {
    if (!isEdit || !id) return;
    marketplaceService.getListing(Number(id)).then((res) => {
      const l = res.data;
      setTitle(l.title);
      setDescription(l.description);
      setPrice(String(l.price));
      setCondition(l.condition);
      setListingState(l.state);
      setDistrict(l.district);
      setImages(l.images);
      setSelectedTags(l.tags.map((t) => t.name));
    }).catch(() => {
      alert("Failed to load listing.");
      navigate("/marketplace");
    });
  }, [isEdit, id, navigate]);

  const handleSaveProfile = async (data: {
    display_name: string; phone: string; whatsapp: string; state: string; district: string;
  }) => {
    setProfileSaving(true);
    try {
      const res = await marketplaceService.upsertVendorProfile(data);
      setVendorProfile(res.data);
      if (!listingState) setListingState(res.data.state);
      if (!district) setDistrict(res.data.district);
    } catch {
      alert("Failed to save profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !price || !listingState) {
      alert("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        condition,
        state: listingState,
        district,
        images,
        tag_names: selectedTags,
      };

      if (isEdit && id) {
        await marketplaceService.updateListing(Number(id), payload);
        navigate(`/marketplace/${id}`);
      } else {
        const res = await marketplaceService.createListing(payload);
        navigate(`/marketplace/${res.data.id}`);
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      alert(detail || "Failed to save listing.");
    } finally {
      setSubmitting(false);
    }
  };

  if (profileLoading) {
    return (
      <AppLayout>
        <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#E8E4D9] dark:bg-[#0F1612]">
          <Loader2 className="h-12 w-12 text-[#1A2E20] dark:text-[#E8E4D9] animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="w-full bg-[#E8E4D9] dark:bg-[#0F1612] min-h-[calc(100vh-4rem)] flex flex-col items-center pb-24">
        
        {/* HERO SECTION */}
        <div className="w-full border-b border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-16 lg:p-24 bg-white/20 dark:bg-black/20">
          <div className="max-w-4xl mx-auto flex flex-col items-start">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-white/10 border border-[#1A2E20]/10 dark:border-white/10 text-[#2A4035] dark:text-[#A0B0A5] text-sm font-semibold uppercase tracking-wider mb-8 hover:bg-[#1A2E20] hover:text-white dark:hover:bg-white dark:hover:text-[#1A2E20] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> {t("common.back", "Back")}
            </button>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-[#1A2E20] dark:text-[#E8E4D9] mb-4 tracking-tight">
              {isEdit ? "Edit Listing" : "Create Listing"}
            </h1>
            <p className="text-xl md:text-2xl text-[#2A4035] dark:text-[#A0B0A5] font-medium leading-relaxed">
              {isEdit ? "Update your product details below." : "Sell your agricultural products to buyers."}
            </p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="w-full max-w-4xl mx-auto p-8 md:p-16 space-y-12">
          
          {/* Vendor Profile Requirement */}
          {!vendorProfile && (
            <div className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8">
              <h2 className="font-display font-bold text-2xl text-[#1A2E20] dark:text-[#E8E4D9] mb-6 border-b border-[#1A2E20]/10 dark:border-white/10 pb-4">
                Vendor Profile Required
              </h2>
              <VendorProfileForm states={states} onSave={handleSaveProfile} saving={profileSaving} />
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-white dark:bg-[#0A100C] border border-[#1A2E20]/10 dark:border-white/10 p-8 md:p-12 space-y-10">
            
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.titleReq", "Title *")}</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("marketplace.placeholder.title", "e.g. 50kg Organic Wheat")}
                maxLength={200}
                className="w-full px-6 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg placeholder:text-[#2A4035]/50 dark:placeholder:text-[#A0B0A5]/50 focus:outline-none focus:ring-0 transition-all font-display"
              />
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.description", "Description")}</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your product details..."
                rows={5}
                maxLength={2000}
                className="w-full px-6 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg placeholder:text-[#2A4035]/50 dark:placeholder:text-[#A0B0A5]/50 focus:outline-none focus:ring-0 transition-all font-display resize-y"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t('marketplace.priceLabel')}</label>
                <div className="relative">
                  <IndianRupee className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-[#2A4035]/50 dark:text-[#A0B0A5]/50" />
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    min={1}
                    step="0.01"
                    className="w-full pl-14 pr-6 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg font-bold placeholder:text-[#2A4035]/50 dark:placeholder:text-[#A0B0A5]/50 focus:outline-none focus:ring-0 transition-all font-display"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.conditionReq", "Condition *")}</label>
                <div className="flex bg-[#E8E4D9]/30 dark:bg-white/5 p-1 h-[60px]">
                  {["New", "Used", "Refurbished"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCondition(c)}
                      className={`flex-1 flex items-center justify-center font-bold uppercase tracking-wider text-xs transition-all ${
                        condition === c
                          ? "bg-white dark:bg-[#1A2E20] text-[#1A2E20] dark:text-white shadow-sm"
                          : "text-[#2A4035]/60 dark:text-[#A0B0A5]/60 hover:text-[#1A2E20] dark:hover:text-white"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.stateReq", "State *")}</label>
                <select
                  value={listingState}
                  onChange={(e) => setListingState(e.target.value)}
                  className="w-full px-6 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg text-[#1A2E20] dark:text-[#E8E4D9] focus:outline-none cursor-pointer"
                >
                  <option value="">{t("marketplace.selectState", "Select State")}</option>
                  {states.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.districtCity", "District/City")}</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder={t("marketplace.placeholder.city", "City")}
                  className="w-full px-6 py-4 bg-[#E8E4D9]/30 dark:bg-white/5 border-none text-lg placeholder:text-[#2A4035]/50 dark:placeholder:text-[#A0B0A5]/50 focus:outline-none focus:ring-0 transition-all font-display"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.tags", "Tags")}</label>
              <div className="p-4 bg-[#E8E4D9]/30 dark:bg-white/5">
                <TagInput allTags={allTags} selectedTags={selectedTags} onChange={setSelectedTags} />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A2E20] dark:text-[#E8E4D9] block">{t("marketplace.productImages", "Images")}</label>
              <div className="p-6 border-2 border-dashed border-[#1A2E20]/20 dark:border-white/20">
                <ImageUploader images={images} onChange={setImages} />
              </div>
            </div>

            <div className="pt-8 border-t border-[#1A2E20]/10 dark:border-white/10 flex flex-col md:flex-row items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-full md:w-auto px-8 py-4 border border-[#1A2E20]/20 dark:border-white/20 text-[#1A2E20] dark:text-[#E8E4D9] font-bold uppercase tracking-wider text-sm hover:bg-white dark:hover:bg-[#1A2E20] transition-colors"
              >{t("common.cancel", "Cancel")}</button>
              
              <button
                type="submit"
                disabled={submitting || !vendorProfile || !title.trim() || !price || !listingState}
                className="w-full md:w-auto px-10 py-4 bg-[#1A2E20] dark:bg-white text-white dark:text-[#1A2E20] font-bold uppercase tracking-wider text-sm hover:scale-105 transition-transform flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none shadow-md"
              >
                {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                {isEdit ? "Save Changes" : "Publish Listing"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
};

export default CreateListing;
