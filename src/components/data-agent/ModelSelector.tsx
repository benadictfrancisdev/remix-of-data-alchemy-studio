import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MODEL_MODES, type ModelMode, getModelMode, setModelMode, subscribeModelMode } from "@/lib/aiModels";

/**
 * Reasoning-mode switcher. Applies to every AI action in the workspace.
 */
export default function ModelSelector({ className }: { className?: string }) {
  const [mode, setMode] = useState<ModelMode>("auto");

  useEffect(() => {
    setMode(getModelMode());
    return subscribeModelMode(setMode);
  }, []);

  const handleChange = (value: string) => {
    setModelMode(value as ModelMode);
    setMode(value as ModelMode);
  };

  return (
    <Select value={mode} onValueChange={handleChange}>
      <SelectTrigger
        className={`h-8 min-w-[132px] text-xs rounded-full ${className ?? ""}`}
        aria-label="AI reasoning mode"
      >
        <Sparkles className="w-3.5 h-3.5 mr-1.5 shrink-0 text-primary" aria-hidden="true" />
        <SelectValue placeholder="Reasoning mode" />
      </SelectTrigger>
      <SelectContent align="end">
        {MODEL_MODES.map((m) => (
          <SelectItem key={m.id} value={m.id} className="text-xs">
            <span className="flex flex-col">
              <span className="font-medium">{m.label}</span>
              <span className="text-[11px] text-muted-foreground">
                {m.tagline} · {m.credits}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
