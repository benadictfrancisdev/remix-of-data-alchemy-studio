import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Activity, Loader2, RefreshCw, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, string>;
  datasetName: string;
}

interface KPI {
  name: string;
  formula: string;
  value: string;
  change_pct: number;
  direction: "up" | "down" | "stable";
  health: "healthy" | "warning" | "critical";
  source_columns: string[];
  explanation: string;
}

interface KPITreeNode {
  name: string;
  value: string;
  children?: KPITreeNode[];
}

interface KPIResult {
  summary: string;
  kpis: KPI[];
  kpi_tree: KPITreeNode[];
  formula_discoveries: { formula: string; description: string; confidence: number }[];
  health_alerts: { kpi: string; alert: string; severity: "critical" | "warning" | "info" }[];
  recommendations: string[];
}

const KPIIntelligenceLayer = ({ data, columns, columnTypes, datasetName }: Props) => {
  const { user } = useAuth();
  const [result, setResult] = useState<KPIResult | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "kpi_intelligence",
          data: data.slice(0, 200),
          columns,
          columnTypes,
          datasetName,
          userId: user?.id,
        },
      });
      if (error) throw error;
      if (res?.error) throw new Error(typeof res.error === "string" ? res.error : "AI service error");
      if (res?.error) throw new Error(res.error);
      setResult(res);
      toast.success("KPI Intelligence generated");
    } catch (e: any) {
      toast.error(e.message || "Failed to generate KPI intelligence");
    } finally {
      setLoading(false);
    }
  };

  const healthIcon = (h: string) => {
    if (h === "healthy") return <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />;
    if (h === "warning") return <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />;
    return <AlertTriangle className="w-3.5 h-3.5 text-red-500" />;
  };

  const renderTree = (nodes: KPITreeNode[], depth = 0) => (
    <div className={`space-y-1 ${depth > 0 ? "ml-4 pl-3 border-l border-border/50" : ""}`}>
      {nodes.map((node, i) => (
        <div key={i}>
          <div className="flex items-center gap-2 py-1">
            <span className="text-xs font-medium">{node.name}</span>
            {node.value && <Badge variant="outline" className="text-[9px]">{node.value}</Badge>}
          </div>
          {node.children && renderTree(node.children, depth + 1)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                KPI Intelligence Layer
              </CardTitle>
              <CardDescription className="mt-1">
                Auto-discovers KPIs from raw columns — builds formula tree, monitors health, alerts on deviation
              </CardDescription>
            </div>
            <Button size="sm" onClick={run} disabled={loading}>
              {loading ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1" />}
              {result ? "Refresh" : "Discover KPIs"}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {result && (
        <>
          {/* Summary */}
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <p className="text-sm text-foreground/90 leading-relaxed">{result.summary}</p>
            </CardContent>
          </Card>

          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {result.kpis?.map((kpi, i) => (
              <Card key={i} className={`border-border/50 ${kpi.health === "critical" ? "border-red-500/30" : kpi.health === "warning" ? "border-yellow-500/30" : ""}`}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider truncate">{kpi.name}</p>
                    {healthIcon(kpi.health)}
                  </div>
                  <p className="text-lg font-bold">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {kpi.direction === "up" ? <TrendingUp className="w-3 h-3 text-green-500" /> : kpi.direction === "down" ? <TrendingDown className="w-3 h-3 text-red-500" /> : null}
                    <span className={`text-xs ${kpi.direction === "up" ? "text-green-500" : kpi.direction === "down" ? "text-red-500" : "text-muted-foreground"}`}>
                      {kpi.change_pct >= 0 ? "+" : ""}{kpi.change_pct?.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 truncate" title={kpi.formula}>
                    Formula: {kpi.formula}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.explanation}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* KPI Tree */}
          {result.kpi_tree?.length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">KPI Dependency Tree</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-[300px]">
                  {renderTree(result.kpi_tree)}
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Formula Discoveries */}
          {result.formula_discoveries?.length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Auto-Discovered Formulas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {result.formula_discoveries.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg border text-xs">
                      <code className="font-mono text-primary bg-primary/5 px-2 py-0.5 rounded shrink-0">{f.formula}</code>
                      <span className="text-muted-foreground flex-1">{f.description}</span>
                      <Badge variant="outline" className="text-[9px] shrink-0">{Math.round(f.confidence * 100)}%</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Health Alerts */}
          {result.health_alerts?.length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  Health Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {result.health_alerts.map((a, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs p-2 rounded border">
                      <Badge variant={a.severity === "critical" ? "destructive" : a.severity === "warning" ? "default" : "secondary"} className="text-[9px] shrink-0">{a.severity}</Badge>
                      <span className="font-medium shrink-0">{a.kpi}:</span>
                      <span className="text-muted-foreground">{a.alert}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {result.recommendations.map((r, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs">
                      <ArrowRight className="w-3 h-3 mt-0.5 text-primary shrink-0" />
                      <span className="text-muted-foreground">{r}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default KPIIntelligenceLayer;
