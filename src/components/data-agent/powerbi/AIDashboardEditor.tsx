import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Send, RotateCcw } from "lucide-react";
import { answerQuestion, fieldsFor } from "@/lib/aiAssist";
import { exampleQuestions } from "@/lib/askPlan";
import { tileFromStudio } from "@/lib/powerbiLocal";
import { POWER_BI_COLORS } from "./DraggableTile";
import { toast } from "sonner";
import type { DashboardTile } from "./DraggableTile";

interface AIDashboardEditorProps {
  tiles: DashboardTile[];
  onTilesUpdate: (tiles: DashboardTile[]) => void;
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
}

const AIDashboardEditor = ({ tiles, onTilesUpdate, data, columns, datasetName }: AIDashboardEditorProps) => {
  const [instruction, setInstruction] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  // Starter requests written from this dataset's own columns.
  const SUGGESTED_COMMANDS = useMemo(() => exampleQuestions(fieldsFor(data, columns)), [data, columns]);

  const handleApply = async (cmd?: string) => {
    const command = cmd || instruction.trim();
    if (!command || tiles.length === 0) return;
    setIsProcessing(true);

    try {
      // AI turns the request into a query definition; the browser calculates the new tile from the rows.
      const answered = await answerQuestion(command, data, columns);
      const added = answered.tile ? tileFromStudio(answered.tile, data, answered.fields, POWER_BI_COLORS[tiles.length % POWER_BI_COLORS.length]) : null;
      if (added) {
        onTilesUpdate([...tiles, { ...added, id: `${added.id}-${Date.now()}` }]);
        setCommandHistory(prev => [command, ...prev.filter(c => c !== command)].slice(0, 5));
        if (answered.usedAI) toast.success(`Added "${added.title}"`);
        else toast.info(`Added "${added.title}". ${answered.note}`.trim());
        setInstruction("");
      } else {
        toast.info(answered.tile ? "That result cannot be drawn as a tile here." : answered.text.split("\n")[0], { description: "Describe a chart to add, such as a total by category. Resize, edit or remove tiles with the controls on each tile." });
      }
    } catch (err) {
      console.error("AI edit error:", err);
      toast.error("That chart could not be added. Try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20">
        <Sparkles className="h-4 w-4 text-primary shrink-0" />
        <Input
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Describe a chart to add, e.g. total sales by region"
          className="h-8 text-sm border-none bg-transparent focus-visible:ring-0"
          onKeyDown={(e) => e.key === "Enter" && !isProcessing && handleApply()}
          disabled={isProcessing}
        />
        <Button
          size="sm"
          onClick={() => handleApply()}
          disabled={isProcessing || !instruction.trim() || tiles.length === 0}
          className="shrink-0 gap-1"
        >
          {isProcessing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
          Apply
        </Button>
      </div>

      {/* Suggested commands */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_COMMANDS.map((cmd) => (
          <Badge
            key={cmd}
            variant="outline"
            className="cursor-pointer hover:bg-primary/10 hover:border-primary/40 transition-colors text-[10px] px-2 py-0.5"
            onClick={() => !isProcessing && handleApply(cmd)}
          >
            {cmd}
          </Badge>
        ))}
      </div>

      {/* Command history */}
      {commandHistory.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <RotateCcw className="h-3 w-3 text-muted-foreground shrink-0" />
          {commandHistory.map((cmd, i) => (
            <Badge
              key={`${cmd}-${i}`}
              variant="secondary"
              className="cursor-pointer hover:bg-primary/10 text-[10px] px-2 py-0.5"
              onClick={() => { setInstruction(cmd); }}
            >
              {cmd.length > 30 ? cmd.slice(0, 30) + "…" : cmd}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default AIDashboardEditor;
