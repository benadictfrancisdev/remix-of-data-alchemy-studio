import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TrendingUp, Users, DollarSign, Settings2, Brain, Loader2, Target } from "lucide-react";
import { answerQuestion, fieldsFor } from "@/lib/aiAssist";
import { localDashboardTiles } from "@/lib/autoDashboard";
import { tileFromStudio } from "@/lib/powerbiLocal";
import { toast } from "sonner";
import type { DashboardTile } from "./DraggableTile";
import { POWER_BI_COLORS } from "./DraggableTile";

interface IntentDashboardBuilderProps {
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
  cognitiveMode?: string;
  onTilesGenerated: (tiles: DashboardTile[]) => void;
}

const INTENTS = [
  { id: "revenue_growth", label: "Revenue Growth", icon: TrendingUp, description: "Optimize revenue, conversion, and pricing", color: "from-[hsl(var(--success))] to-[hsl(var(--success))]" },
  { id: "retention", label: "Retention", icon: Users, description: "Reduce churn, improve engagement and loyalty", color: "from-[hsl(var(--accent-cool))] to-[hsl(var(--accent-cool))]" },
  { id: "cost_reduction", label: "Cost Reduction", icon: DollarSign, description: "Cut expenses, improve efficiency", color: "from-[hsl(var(--primary))] to-[hsl(var(--primary))]" },
  { id: "operational_efficiency", label: "Operations", icon: Settings2, description: "Streamline processes, reduce bottlenecks", color: "from-[hsl(var(--accent-cool))] to-[hsl(var(--success))]" },
  { id: "model_performance", label: "Model Performance", icon: Brain, description: "Track accuracy, precision, and model health", color: "from-[hsl(var(--accent-cool))] to-[hsl(var(--accent-cool))]" },
];

const IntentDashboardBuilder = ({ data, columns, datasetName, cognitiveMode, onTilesGenerated }: IntentDashboardBuilderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (intentId: string) => {
    setSelectedIntent(intentId);
    setIsGenerating(true);

    try {
      // Tiles are calculated from the rows with local rules; AI adds one chart chosen for the goal.
      const intent = INTENTS.find(i => i.id === intentId);
      const fields = fieldsFor(data, columns);
      const tiles: DashboardTile[] = localDashboardTiles("local", fields).flatMap((t, i) => {
        const tile = tileFromStudio({ ...t, id: `goal-${i}` }, data, fields, POWER_BI_COLORS[i % POWER_BI_COLORS.length]);
        return tile ? [{ ...tile, id: `intent-${i}-${Date.now()}` }] : [];
      });
      const answered = await answerQuestion(`Which single breakdown of this data is most useful for this goal: ${intent?.label} (${intent?.description})?`, data, columns);
      const chosen = answered.usedAI && answered.tile ? tileFromStudio(answered.tile, data, answered.fields, POWER_BI_COLORS[tiles.length % POWER_BI_COLORS.length]) : null;
      if (chosen && !tiles.some(t => t.title === chosen.title)) tiles.unshift({ ...chosen, id: `intent-ai-${Date.now()}`, size: "large" });
      if (tiles.length) {
        onTilesGenerated(tiles);
        setIsOpen(false);
        if (chosen) toast.success(`Built ${tiles.length} tiles for ${intent?.label}, led by "${chosen.title}"`);
        else toast.info(`Built ${tiles.length} tiles from your data. ${answered.usedAI ? "AI could not match this goal to your columns." : answered.note}`.trim());
      } else {
        toast.info("This data has no columns a dashboard can be built from.");
      }
    } catch (err) {
      console.error("Intent dashboard error:", err);
      toast.error("The dashboard could not be built. Try again.");
    } finally {
      setIsGenerating(false);
      setSelectedIntent(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
          <Target className="h-4 w-4" />
          <span className="hidden sm:inline">Intent Build</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            What outcome are you optimizing?
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2 mt-2">
          {INTENTS.map((intent) => (
            <Card
              key={intent.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedIntent === intent.id ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => !isGenerating && handleGenerate(intent.id)}
            >
              <CardContent className="p-3 flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${intent.color} text-foreground`}>
                  <intent.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{intent.label}</p>
                  <p className="text-xs text-muted-foreground">{intent.description}</p>
                </div>
                {isGenerating && selectedIntent === intent.id && (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                )}
                {cognitiveMode && (
                  <Badge variant="outline" className="text-[10px] shrink-0">
                    {cognitiveMode}
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IntentDashboardBuilder;
