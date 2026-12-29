import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Loader2 } from "lucide-react";
import { fieldsFor } from "@/lib/aiAssist";
import { forecastColumn } from "@/lib/forecast";
import { formatNumber } from "@/lib/format";
import { toast } from "sonner";
import type { DashboardTile } from "./DraggableTile";

interface PredictiveOverlayProps {
  tiles: DashboardTile[];
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
  onTilesUpdate: (tiles: DashboardTile[]) => void;
}

const PredictiveOverlay = ({ tiles, data, columns, datasetName, onTilesUpdate }: PredictiveOverlayProps) => {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const togglePredictions = useCallback(async () => {
    if (isActive) {
      // Remove prediction badges
      const cleaned = tiles.map(t => {
        const { config, ...rest } = t;
        const newConfig = config ? { ...config } : {};
        delete newConfig.forecast;
        return { ...rest, config: Object.keys(newConfig).length ? newConfig : undefined };
      });
      onTilesUpdate(cleaned);
      setIsActive(false);
      toast.success("Predictions hidden");
      return;
    }

    setIsLoading(true);
    try {
      // Projections are calculated in the browser from the full rows (straight-line trend); no AI is used.
      const kpiTiles = tiles.filter(t => t.type === "kpi" && t.column);
      const forecasts: Record<string, any> = {};
      const fields = fieldsFor(data, columns);
      const n = (v: number) => formatNumber(v, { maximumFractionDigits: 2 });
      for (const tile of kpiTiles.slice(0, 6)) {
        const res = forecastColumn(data, fields, tile.column as string, 1);
        if (res.ok === false) continue;
        const next = res.forecast.points[0];
        forecasts[tile.id] = {
          value: next.value, trend: res.forecast.direction, change: res.forecast.changePercent,
          text: res.forecast.basis === "month"
            ? `Projected total for ${next.period}: ${n(next.value)} (likely range ${n(next.lower)} to ${n(next.upper)}), from the monthly trend.`
            : `Projected next value: ${n(next.value)} (likely range ${n(next.lower)} to ${n(next.upper)}), from the trend in file order.`,
        };
      }
      if (!Object.keys(forecasts).length) {
        toast.info("No projection could be made: a figure tile needs a number column with at least 6 months or rows.");
        return;
      }

      const updated = tiles.map(t => {
        if (forecasts[t.id]) {
          return {
            ...t,
            config: { ...t.config, forecast: forecasts[t.id] },
          };
        }
        return t;
      });

      onTilesUpdate(updated);
      setIsActive(true);
      toast.success(`Added projections to ${Object.keys(forecasts).length} tiles`);
    } catch (err) {
      console.error("Prediction error:", err);
      toast.error("Failed to generate predictions");
    } finally {
      setIsLoading(false);
    }
  }, [isActive, tiles, data, columns, datasetName, onTilesUpdate]);

  return (
    <Button
      variant={isActive ? "default" : "outline"}
      size="sm"
      onClick={togglePredictions}
      disabled={isLoading || tiles.length === 0}
      className={`gap-1.5 shrink-0 ${isActive ? "bg-[hsl(var(--accent-cool))]" : ""}`}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
      <span className="hidden sm:inline">{isActive ? "Hide Predictions" : "Predictions"}</span>
    </Button>
  );
};

export default PredictiveOverlay;
