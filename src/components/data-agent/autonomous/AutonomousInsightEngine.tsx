import { useState, useEffect, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  Zap,
  TrendingUp,
  AlertTriangle,
  Link2,
  BarChart3,
  RefreshCw,
  Pause,
  Play,
  Loader2,
  Lightbulb,
  Eye,
  Clock,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface Insight {
  id: string;
  type: "trend" | "anomaly" | "correlation" | "summary" | "prediction" | "opportunity";
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  confidence: number;
  timestamp: Date;
  dataPoints?: string[];
  actionable?: string;
}

interface AutonomousInsightEngineProps {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, "numeric" | "categorical" | "date">;
  datasetName: string;
  onInsightAction?: (insight: Insight) => void;
}

const AutonomousInsightEngine = ({ data, columns, columnTypes, datasetName, onInsightAction }: AutonomousInsightEngineProps) => {
  const { user } = useAuth();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analysisPhase, setAnalysisPhase] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastDataHash = useRef("");

  const dataHash = JSON.stringify(data.slice(0, 5));

  const generateInsights = useCallback(async () => {
    if (isGenerating || data.length === 0) return;
    setIsGenerating(true);
    setIsRunning(true);
    setProgress(0);

    const phases = [
      "Scanning data patterns...",
      "Detecting anomalies...",
      "Analyzing correlations...",
      "Identifying trends...",
      "Generating predictions...",
      "Compiling insights...",
    ];

    for (let i = 0; i < phases.length; i++) {
      setAnalysisPhase(phases[i]);
      setProgress(((i + 1) / phases.length) * 100);
      await new Promise(r => setTimeout(r, 300));
    }

    try {
      const { data: result, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "autonomous_insights",
          data: data.slice(0, 200),
          columns,
          datasetName,
          existingInsights: insights.slice(0, 5).map(i => i.title),
        },
      });

      if (error) throw error;
      if (result?.error) throw new Error(typeof result.error === "string" ? result.error : "AI service error");

      const newInsights: Insight[] = (result?.insights || []).map((i: any, idx: number) => ({
        id: `insight-${Date.now()}-${idx}`,
        type: i.type || "summary",
        title: i.title || "Insight",
        description: i.description || "",
        severity: i.severity || "medium",
        confidence: i.confidence || 0.7,
        timestamp: new Date(),
        dataPoints: i.data_points || [],
        actionable: i.actionable || null,
      }));

      setInsights(prev => [...newInsights, ...prev].slice(0, 50));

      // Save to business context memory
      if (user && newInsights.length > 0) {
        try {
          await supabase.from("business_context_memory").insert(
            newInsights.slice(0, 3).map(i => ({
              user_id: user.id,
              context_type: "insight" as const,
              dataset_name: datasetName,
              title: i.title,
              content: { description: i.description, type: i.type, severity: i.severity, confidence: i.confidence },
              importance: i.severity,
              tags: [i.type, datasetName],
            }))
          );
        } catch { /* non-critical */ }
      }

      lastDataHash.current = dataHash;
    } catch (err) {
      console.error("Autonomous insight error:", err);
      toast.error("Failed to generate insights");
    } finally {
      setIsGenerating(false);
      setIsRunning(false);
      setProgress(100);
    }
  }, [data, columns, datasetName, isGenerating, insights, user, dataHash]);

  // Auto-mode: regenerate when data changes
  useEffect(() => {
    if (autoMode && dataHash !== lastDataHash.current && !isGenerating) {
      const timer = setTimeout(() => generateInsights(), 2000);
      return () => clearTimeout(timer);
    }
  }, [autoMode, dataHash, isGenerating, generateInsights]);

  // Auto-refresh interval
  useEffect(() => {
    if (autoMode) {
      intervalRef.current = setInterval(() => {
        if (!isGenerating) generateInsights();
      }, 60000); // every 60s
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoMode, isGenerating, generateInsights]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "trend": return <TrendingUp className="w-4 h-4" />;
      case "anomaly": return <AlertTriangle className="w-4 h-4" />;
      case "correlation": return <Link2 className="w-4 h-4" />;
      case "prediction": return <Eye className="w-4 h-4" />;
      case "opportunity": return <Lightbulb className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-destructive/10 text-destructive border-destructive/20";
      case "medium": return "bg-warning/10 text-warning border-warning/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Autonomous Insight Engine</CardTitle>
            {isRunning && (
              <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Analyzing
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Auto</span>
              <Switch checked={autoMode} onCheckedChange={setAutoMode} />
            </div>
            <Button size="sm" variant="outline" onClick={generateInsights} disabled={isGenerating}>
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              <span className="ml-1 hidden sm:inline">Analyze</span>
            </Button>
          </div>
        </div>
        {isRunning && (
          <div className="mt-2 space-y-1">
            <Progress value={progress} className="h-1" />
            <p className="text-xs text-muted-foreground">{analysisPhase}</p>
          </div>
        )}
      </CardHeader>
      <CardContent>
        {insights.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Click "Analyze" or enable Auto mode to start generating insights</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-3">
              {insights.map(insight => (
                <div
                  key={insight.id}
                  className={`p-3 rounded-lg border ${getSeverityColor(insight.severity)} cursor-pointer hover:shadow-sm transition-shadow`}
                  onClick={() => onInsightAction?.(insight)}
                >
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5">{getTypeIcon(insight.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{insight.title}</span>
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                          {Math.round(insight.confidence * 100)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{insight.description}</p>
                      {insight.actionable && (
                        <p className="text-xs mt-1 text-primary font-medium">
                          → {insight.actionable}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-[10px]">{insight.type}</Badge>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {insight.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default AutonomousInsightEngine;
