import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface ConfidenceBadgeProps {
  band: "green" | "yellow" | "gray" | string;
  className?: string;
}

export function ConfidenceBadge({ band, className }: ConfidenceBadgeProps) {
  const { t } = useLanguage();

  const getBandStyles = () => {
    switch (band) {
      case "green":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800";
      case "yellow":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800";
      case "gray":
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700";
    }
  };

  const getLabel = () => {
    switch (band) {
      case "green":
        return t("disease.confidence.green");
      case "yellow":
        return t("disease.confidence.yellow");
      case "gray":
      default:
        return t("disease.confidence.gray");
    }
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        getBandStyles(),
        className
      )}
    >
      {getLabel()}
    </span>
  );
}
