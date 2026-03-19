import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { marketService } from "@/services/api";
import { Loader2, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MarketPrice {
  crop: string;
  price_per_quintal: number;
  market: string;
}

const MarketPrices = () => {
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await marketService.getPrices();
        setPrices(res.data);
      } catch {
        toast({ title: "Failed to load prices", description: "Ensure backend is running.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <AppLayout>
      <div className="animate-fade-in">
         <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">{t("market.title")}</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-8">{t("market.subtitle")}</p>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : prices.length === 0 ? (
          <p className="text-muted-foreground text-center py-16">{t("market.noPrices")}</p>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block bg-card border border-border rounded-xl shadow-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                     <th className="text-left px-6 py-3 text-sm font-semibold text-foreground">{t("market.crop")}</th>
                     <th className="text-left px-6 py-3 text-sm font-semibold text-foreground">{t("market.marketName")}</th>
                     <th className="text-right px-6 py-3 text-sm font-semibold text-foreground">{t("market.price")}</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.map((p, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">{p.crop}</td>
                      <td className="px-6 py-4 text-muted-foreground">{p.market}</td>
                      <td className="px-6 py-4 text-right font-semibold text-primary">₹{p.price_per_quintal.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {prices.map((p, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-4 shadow-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-semibold text-foreground">{p.crop}</span>
                    <TrendingUp className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{p.market}</span>
                    <span className="font-bold text-primary">₹{p.price_per_quintal.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default MarketPrices;
