import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";

interface Candidate {
  index: number;
  species: string;
  confidence: number;
}

interface LeafCandidatePickerProps {
  candidates: Candidate[];
  onSelect: (index: number) => void;
  onCancel: () => void;
}

export function LeafCandidatePicker({ candidates, onSelect, onCancel }: LeafCandidatePickerProps) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <h3 className="text-lg font-medium">{t("disease.multipleSpeciesDetected") || "Multiple plants detected"}</h3>
      <p className="text-sm text-muted-foreground">
        {t("disease.selectTargetPlant") || "We found multiple different plants in the image. Please select which one you want to analyze for diseases:"}
      </p>

      <div className="grid gap-3 mt-4">
        {candidates.map((c) => (
          <div
            key={c.index}
            onClick={() => setSelected(c.index)}
            className={`flex items-center justify-between p-3 border rounded-md cursor-pointer transition-colors ${
              selected === c.index ? "border-primary bg-primary/10" : "hover:border-primary/50 hover:bg-secondary/50"
            }`}
          >
            <div className="capitalize font-medium">{c.species}</div>
            <div className="text-xs text-muted-foreground">{Math.round(c.confidence * 100)}% match</div>
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={onCancel}>
          {t("common.cancel") || "Cancel"}
        </Button>
        <Button 
          disabled={selected === null}
          onClick={() => selected !== null && onSelect(selected)}
        >
          {t("common.analyze") || "Analyze"}
        </Button>
      </div>
    </div>
  );
}
