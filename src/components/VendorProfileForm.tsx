import React, { useState, useEffect } from "react";
import { Store, User as UserIcon, Phone, MessageCircle, MapPin } from "lucide-react";
import type { VendorProfileOut } from "@/services/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface VendorProfileFormProps {
  initialData?: VendorProfileOut | null;
  states: string[];
  onSave: (data: { display_name: string; phone: string; whatsapp: string; state: string; district: string }) => void;
  saving: boolean;
  onCancel?: () => void;
}

export const VendorProfileForm = ({
  initialData,
  states,
  onSave,
  saving,
  onCancel,
}: VendorProfileFormProps) => {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");

  useEffect(() => {
    if (initialData) {
      setName(initialData.display_name || "");
      setPhone(initialData.phone || "");
      setWhatsapp(initialData.whatsapp || "");
      setState(initialData.state || "");
      setDistrict(initialData.district || "");
    }
  }, [initialData]);

  return (
    <div className="bg-card border border-primary/20 rounded-xl p-5 space-y-4 mb-6">
      <div className="flex items-center gap-2 text-primary mb-1">
        <Store className="h-5 w-5" />
        <h3 className="font-display font-semibold text-base">
          {initialData ? "Edit your vendor profile" : "Set up your vendor profile"}
        </h3>
      </div>
      <p className="text-xs text-muted-foreground">
        {initialData 
          ? "Update your contact details for buyers."
          : "Before listing items, we need a few details so buyers can reach you."}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Display Name *</label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("profile.placeholder.businessName")}
              className="w-full pl-9 pr-3 py-2.5 bg-background border border-border rounded-lg text-sm
                placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">Phone *</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full pl-9 pr-3 py-2.5 bg-background border border-border rounded-lg text-sm
                placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">WhatsApp (optional)</label>
          <div className="relative">
            <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder={t("profile.placeholder.sameAsPhone")}
              className="w-full pl-9 pr-3 py-2.5 bg-background border border-border rounded-lg text-sm
                placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-foreground mb-1 block">{t("marketplace.stateReq")}</label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          >
            <option value="">{t("marketplace.selectState")}</option>
            {states.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-foreground mb-1 block">District / City (optional)</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder={t("profile.placeholder.cities")}
              className="w-full pl-9 pr-3 py-2.5 bg-background border border-border rounded-lg text-sm
                placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30
                focus:border-primary"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onSave({ display_name: name, phone, whatsapp: whatsapp || phone, state, district })}
          disabled={saving || !name || !phone || !state}
          className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium
            hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : (initialData ? "Update Profile" : "Save Profile & Continue")}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium
              hover:bg-secondary/80 transition-colors"
          >{t("common.cancel")}</button>
        )}
      </div>
    </div>
  );
};
