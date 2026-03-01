import { cn } from "@/lib/utils";
import { BarChart3, Rocket, FlaskConical } from "lucide-react";

export type CognitiveMode = "analyst" | "founder" | "scientist";

interface CognitiveModeSelectorProps {
  mode: CognitiveMode;
  onModeChange: (mode: CognitiveMode) => void;
  collapsed?: boolean;
}

const modes = [
  { 
    value: "analyst" as const, 
    label: "Analyst", 
    icon: BarChart3, 
    tagline: "Facts & Patterns",
    accent: "text-blue-500",
    bg: "bg-blue-500/10 border-blue-500/30",
    activeBg: "bg-blue-500/20 border-blue-500",
  },
  { 
    value: "founder" as const, 
    label: "Organization", 
    icon: Rocket, 
    tagline: "Decisions & Growth",
    accent: "text-orange-500",
    bg: "bg-orange-500/10 border-orange-500/30",
    activeBg: "bg-orange-500/20 border-orange-500",
  },
  { 
    value: "scientist" as const, 
    label: "Scientist", 
    icon: FlaskConical, 
    tagline: "Discovery & Rigor",
    accent: "text-emerald-500",
    bg: "bg-emerald-500/10 border-emerald-500/30",
    activeBg: "bg-emerald-500/20 border-emerald-500",
  },
];

const CognitiveModeSelector = ({ mode, onModeChange, collapsed }: CognitiveModeSelectorProps) => {
  if (collapsed) {
    return (
      <div className="flex flex-col gap-1 px-2">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.value;
          return (
            <button
              key={m.value}
              onClick={() => onModeChange(m.value)}
              className={cn(
                "p-2 rounded-md border transition-all duration-150",
                isActive ? m.activeBg : "border-transparent hover:bg-secondary/50"
              )}
              title={`${m.label}: ${m.tagline}`}
            >
              <Icon className={cn("w-4 h-4", isActive ? m.accent : "text-muted-foreground")} />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1">
        Cognitive Lens
      </span>
      <div className="flex flex-col gap-1">
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = mode === m.value;
          return (
            <button
              key={m.value}
              onClick={() => onModeChange(m.value)}
              className={cn(
                "flex items-center gap-2 px-2.5 py-2 rounded-md border text-left transition-all duration-150",
                isActive ? m.activeBg : "border-transparent hover:bg-secondary/50"
              )}
            >
              <Icon className={cn("w-4 h-4 shrink-0", isActive ? m.accent : "text-muted-foreground")} />
              <div className="flex-1 min-w-0">
                <p className={cn("text-xs font-medium", isActive ? "text-foreground" : "text-muted-foreground")}>
                  {m.label}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">{m.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CognitiveModeSelector;
