import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";

interface Prediction {
  label: string;
  confidence: number;
}

interface TopPredictionsChartProps {
  predictions: Prediction[];
}

export function TopPredictionsChart({ predictions }: TopPredictionsChartProps) {
  const { t } = useLanguage();

  if (!predictions || predictions.length === 0) return null;

  // Calculate "Other" if the top 3 don't add up to 100%
  const totalConf = predictions.reduce((sum, p) => sum + p.confidence, 0);
  const data = [...predictions];
  if (totalConf < 0.99) {
    data.push({
      label: t("disease.otherProbabilities") || "Other",
      confidence: 1 - totalConf
    });
  }

  // Multiply by 100 for display
  const chartData = data.map(d => ({
    name: d.label,
    value: Math.round(d.confidence * 100)
  }));

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#9ca3af"];

  return (
    <div className="w-full h-48 mt-4">
      <h4 className="text-sm font-medium mb-2">{t("disease.modelProbabilities") || "Model Probabilities"}</h4>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={70}
            fill="#8884d8"
            paddingAngle={2}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value: number) => [`${value}%`, "Probability"]}
            contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
