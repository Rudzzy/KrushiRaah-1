import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { farmService, type HarvestCreateData } from "@/services/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  cropCycleId: number;
  cropName: string;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export const AddHarvestDialog = ({ open, cropCycleId, cropName, onOpenChange, onSuccess }: Props) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<HarvestCreateData>({
    harvest_date: new Date().toISOString().split("T")[0],
    quantity_kg: 0,
    quality_grade: "B",
    price_per_kg: 0,
    buyer_name: "",
    notes: "",
  });

  const handleChange = (field: keyof HarvestCreateData, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (form.quantity_kg <= 0) {
      toast.error(t("farm.quantityRequired"));
      return;
    }

    setLoading(true);
    try {
      const payload: HarvestCreateData = {
        ...form,
        harvest_date: form.harvest_date ? new Date(form.harvest_date).toISOString() : undefined,
      };
      await farmService.createHarvest(cropCycleId, payload);
      toast.success(t("farm.harvestAdded"));
      onSuccess();
      onOpenChange(false);
      setForm({
        harvest_date: new Date().toISOString().split("T")[0],
        quantity_kg: 0,
        quality_grade: "B",
        price_per_kg: 0,
        buyer_name: "",
        notes: "",
      });
    } catch {
      toast.error(t("farm.harvestAddFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">
            {t("farm.addHarvest")} — {cropName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div>
            <Label>{t("farm.harvestDate")}</Label>
            <Input
              type="date"
              value={form.harvest_date || ""}
              onChange={(e) => handleChange("harvest_date", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("farm.quantityKg")}</Label>
              <Input
                type="number"
                min={0}
                step={0.5}
                placeholder={t("farm.placeholder.500")}
                value={form.quantity_kg || ""}
                onChange={(e) => handleChange("quantity_kg", parseFloat(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label>{t("farm.pricePerKg")}</Label>
              <Input
                type="number"
                min={0}
                step={0.5}
                placeholder={t("farm.placeholder.25_int")}
                value={form.price_per_kg || ""}
                onChange={(e) => handleChange("price_per_kg", parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("farm.qualityGrade")}</Label>
              <Select value={form.quality_grade} onValueChange={(v) => handleChange("quality_grade", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A — {t("farm.gradeA")}</SelectItem>
                  <SelectItem value="B">B — {t("farm.gradeB")}</SelectItem>
                  <SelectItem value="C">C — {t("farm.gradeC")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t("farm.buyerName")}</Label>
              <Input
                placeholder={t("farm.buyerPlaceholder")}
                value={form.buyer_name}
                onChange={(e) => handleChange("buyer_name", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>{t("farm.notes")}</Label>
            <Textarea
              placeholder={t("farm.notesPlaceholder")}
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={2}
            />
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("farm.addHarvest")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
