import { cn } from "@/lib/utils";
import { BarChart3, Rocket, FlaskConical } from "lucide-react";

export type CognitiveMode = "analyst" | "founder" | "scientist";

interface CognitiveModeSelectorProps {
  mode: CognitiveMode;
  onModeChange: (mode: CognitiveMode) => void;
  collapsed?: boolean;
  layout?: "vertical" | "horizontal";
}

const modes = [
  { 
    value: "analyst" as const, 
    label: "Analyst", 
    icon: BarChart3, 
    tagline: "Facts & Patterns",
    activeGlow: "0 0 20px rgba(0,102,255,0.4), 0 0 40px rgba(0,102,255,0.15)",
    activeBorder: "rgba(0,102,255,0.7)",
    activeBg: "rgba(0,102,255,0.12)",
    iconColor: "#0066ff",
  },
  { 
    value: "founder" as const, 
    label: "Organization", 
    icon: Rocket, 
    tagline: "Decisions & Growth",
    activeGlow: "0 0 20px rgba(255,102,0,0.4), 0 0 40px rgba(255,102,0,0.15)",
    activeBorder: "rgba(255,102,0,0.7)",
    activeBg: "rgba(255,102,0,0.12)",
    iconColor: "#ff6600",
  },
  { 
    value: "scientist" as const, 
    label: "Scientist", 
    icon: FlaskConical, 
    tagline: "Discovery & Rigor",
    activeGlow: "0 0 20px rgba(0,200,255,0.4), 0 0 40px rgba(0,200,255,0.15)",
    activeBorder: "rgba(0,200,255,0.7)",
    activeBg: "rgba(0,200,255,0.12)",
    iconColor: "#00c8ff",
  },
];

const CognitiveModeSelector = ({ mode, onModeChange, collapsed, layout = "horizontal" }: CognitiveModeSelectorProps) => {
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
              className="p-2 rounded-lg border transition-all duration-200"
              style={{
                borderColor: isActive ? m.activeBorder : "transparent",
                background: isActive ? m.activeBg : "transparent",
                boxShadow: isActive ? m.activeGlow : "none",
              }}
              title={`${m.label}: ${m.tagline}`}
            >
              <Icon className="w-4 h-4" style={{ color: isActive ? m.iconColor : "hsl(var(--muted-foreground))" }} />
            </button>
          );
        })}
      </div>
    );
  }

  // Horizontal layout — used above the upload panel
  if (layout === "horizontal") {
    return (
      <div className="w-full mb-4">
        <div className="flex items-center gap-1 mb-2">
          <span className="sf-mono text-muted-foreground uppercase tracking-wider">Cognitive Lens</span>
        </div>
        <div className="flex gap-2 sm:gap-3">
          {modes.map((m) => {
            const Icon = m.icon;
            const isActive = mode === m.value;
            return (
              <button
                key={m.value}
                onClick={() => onModeChange(m.value)}
                className={cn(
                  "flex-1 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-all duration-200 btn-shimmer",
                  "hover:translate-y-[-2px]"
                )}
                style={{
                  borderColor: isActive ? m.activeBorder : "hsl(var(--border))",
                  background: isActive ? m.activeBg : "hsl(var(--card) / 0.6)",
                  boxShadow: isActive ? m.activeGlow : "none",
                  backdropFilter: "blur(12px)",
                }}
              >
                <Icon 
                  className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" 
                  style={{ color: isActive ? m.iconColor : "hsl(var(--muted-foreground))" }} 
                />
                <div className="text-left min-w-0">
                  <p className={cn(
                    "text-xs sm:text-sm font-semibold truncate",
                    isActive ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {m.label}
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground truncate hidden sm:block">
                    {m.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Vertical layout (sidebar fallback)
  return (
    <div className="space-y-1">
      <span className="sf-mono text-muted-foreground uppercase tracking-wider px-1">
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
              className="flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left transition-all duration-200"
              style={{
                borderColor: isActive ? m.activeBorder : "transparent",
                background: isActive ? m.activeBg : "transparent",
                boxShadow: isActive ? m.activeGlow : "none",
              }}
            >
              <Icon className="w-4 h-4 shrink-0" style={{ color: isActive ? m.iconColor : "hsl(var(--muted-foreground))" }} />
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