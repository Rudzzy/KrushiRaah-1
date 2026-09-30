import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { farmService, type CropCycleCreateData } from "@/services/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const AddCropDialog = ({ open, onOpenChange, onSuccess }: Props) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<CropCycleCreateData>({
    crop_name: "",
    field_area_acres: 0,
    sowing_date: "",
    expected_harvest_date: "",
    season: "Kharif",
    state: "",
    district: "",
    notes: "",
  });

  const handleChange = (field: keyof CropCycleCreateData, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!form.crop_name.trim()) {
      toast.error(t("farm.cropNameRequired"));
      return;
    }

    setLoading(true);
    try {
      const payload: CropCycleCreateData = {
        ...form,
        sowing_date: form.sowing_date ? new Date(form.sowing_date).toISOString() : undefined,
        expected_harvest_date: form.expected_harvest_date
          ? new Date(form.expected_harvest_date).toISOString()
          : undefined,
      };
      await farmService.createCrop(payload);
      toast.success(t("farm.cropAdded"));
      onSuccess();
      onOpenChange(false);
      setForm({
        crop_name: "",
        field_area_acres: 0,
        sowing_date: "",
        expected_harvest_date: "",
        season: "Kharif",
        state: "",
        district: "",
        notes: "",
      });
    } catch {
      toast.error(t("farm.cropAddFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">{t("farm.addCrop")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div>
            <Label>{t("farm.cropName")}</Label>
            <Input
              placeholder={t("farm.cropNamePlaceholder")}
              value={form.crop_name}
              onChange={(e) => handleChange("crop_name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("farm.fieldArea")}</Label>
              <Input
                type="number"
                min={0}
                step={0.1}
                placeholder={t("farm.placeholder.25")}
                value={form.field_area_acres || ""}
                onChange={(e) => handleChange("field_area_acres", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label>{t("farm.season")}</Label>
              <Select value={form.season} onValueChange={(v) => handleChange("season", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kharif">{t("farm.kharif")}</SelectItem>
                  <SelectItem value="Rabi">{t("farm.rabi")}</SelectItem>
                  <SelectItem value="Zaid">{t("farm.zaid")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("farm.sowingDate")}</Label>
              <Input
                type="date"
                value={form.sowing_date || ""}
                onChange={(e) => handleChange("sowing_date", e.target.value)}
              />
            </div>
            <div>
              <Label>{t("farm.expectedHarvest")}</Label>
              <Input
                type="date"
                value={form.expected_harvest_date || ""}
                onChange={(e) => handleChange("expected_harvest_date", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("farm.state")}</Label>
              <Input
                placeholder={t("farm.statePlaceholder")}
                value={form.state}
                onChange={(e) => handleChange("state", e.target.value)}
              />
            </div>
            <div>
              <Label>{t("farm.district")}</Label>
              <Input
                placeholder={t("farm.districtPlaceholder")}
                value={form.district}
                onChange={(e) => handleChange("district", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>{t("farm.notes")}</Label>
            <Textarea
              placeholder={t("farm.notesPlaceholder")}
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={3}
            />
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("farm.addCrop")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
