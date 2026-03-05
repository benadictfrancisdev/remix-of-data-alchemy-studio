import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import FeatureGate from "./FeatureGate";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, string>;
  datasetName: string;
}

interface KPIComparison {
  metric: string;
  current_val: number;
  prev_val: number;
  delta_pct: number;
  direction: "up" | "down" | "flat";
  business_context: string;
}

const KPIComparisonCards = ({ data, columns, columnTypes, datasetName }: Props) => {
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState<KPIComparison[]>([]);

  const numericColumns = useMemo(() =>
    columns.filter(c => columnTypes[c] === "numeric"), [columns, columnTypes]);

  const generate = async () => {
    setLoading(true);
    try {
      const kpiData = numericColumns.slice(0, 10).map(col => {
        const vals = data.map(r => Number(r[col])).filter(v => !isNaN(v));
        const half = Math.floor(vals.length / 2);
        const firstHalf = vals.slice(0, half);
        const secondHalf = vals.slice(half);
        const avg1 = firstHalf.reduce((a, b) => a + b, 0) / (firstHalf.length || 1);
        const avg2 = secondHalf.reduce((a, b) => a + b, 0) / (secondHalf.length || 1);
        return { column: col, prev_avg: avg1, current_avg: avg2 };
      });

      const { data: result, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "kpi_comparison",
          data: kpiData,
          columns: numericColumns,
          datasetName,
        },
      });
      if (error) throw error;
      const parsed = typeof result?.result === "string" ? JSON.parse(result.result) : result?.result;
      if (parsed?.cards) {
        setCards(parsed.cards);
        toast.success(`Generated ${parsed.cards.length} KPI comparison cards`);
      }
    } catch (e: any) {
      toast.error(e.message || "Failed to generate KPI cards");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureGate feature="KPI Comparison Cards" creditCost={1} requiredPlan="free">
      <div className="space-y-4">
        <Card className="linear-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              KPI Comparison Cards
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground mb-3">
              Generate contextual delta cards with business context narratives for all numeric metrics.
            </p>
            <Button size="sm" onClick={generate} disabled={loading} className="w-full">
              {loading ? <><Loader2 className="w-3 h-3 mr-2 animate-spin" /> Generating...</> : "Generate KPI Cards"}
            </Button>
          </CardContent>
        </Card>

        {cards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cards.map((card, i) => (
              <Card key={i} className="linear-card overflow-hidden">
                <CardContent className="p-4">
                  <p className="text-[10px] font-medium text-muted-foreground mb-1">{card.metric}</p>
                  <p className="text-xl font-bold text-foreground">
                    {card.current_val?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </p>
                  <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${
                    card.direction === "up" ? "text-green-500" : card.direction === "down" ? "text-red-500" : "text-muted-foreground"
                  }`}>
                    {card.direction === "up" ? <ArrowUpRight className="w-3 h-3" /> : card.direction === "down" ? <ArrowDownRight className="w-3 h-3" /> : null}
                    {card.delta_pct > 0 ? "+" : ""}{card.delta_pct?.toFixed(2)}%
                    <span className="text-muted-foreground ml-1 font-normal">vs prev</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">{card.business_context}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </FeatureGate>
  );
};

export default KPIComparisonCards;
