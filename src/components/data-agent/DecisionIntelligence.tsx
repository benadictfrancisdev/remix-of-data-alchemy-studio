import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Loader2, Target, TrendingUp, AlertTriangle, CheckCircle2, ArrowRight, Zap, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useDataMemory } from "@/hooks/useDataMemory";
import { usePdfExport } from "@/hooks/usePdfExport";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, string>;
  datasetName: string;
}

interface Decision {
  recommendation: string;
  reasoning: string;
  estimated_impact: string;
  impact_score: number;
  priority: "critical" | "high" | "medium" | "low";
  category: string;
  action_template: string;
  evidence: string[];
  timeline: string;
}

interface DecisionResult {
  decisions: Decision[];
  summary: string;
  data_quality_note: string;
}

const priorityColors: Record<string, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-orange-500/20 text-orange-700 dark:text-orange-300",
  medium: "bg-primary/20 text-primary",
  low: "bg-muted text-muted-foreground",
};

const DecisionIntelligence = ({ data, columns, columnTypes, datasetName }: Props) => {
  const { user } = useAuth();
  const { saveMemory, getContextForPrompt } = useDataMemory(datasetName);
  const { exportToPdf } = usePdfExport();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DecisionResult | null>(null);

  const analyze = async () => {
    setLoading(true);
    try {
      const memoryContext = getContextForPrompt();
      const { data: res, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "decision_intelligence",
          data: data.slice(0, 200),
          columns,
          columnTypes,
          datasetName,
          userId: user?.id,
          businessContext: memoryContext,
        },
      });
      if (error) throw error;
      if (res?.error) throw new Error(res.error);

      setResult(res);

      // Save to memory
      if (res?.decisions) {
        await saveMemory({
          contextType: "decision_intelligence",
          title: `Decision analysis for ${datasetName}`,
          content: { decisionsCount: res.decisions.length, topDecision: res.decisions[0]?.recommendation },
          tags: ["decisions", "actions"],
          importance: "high",
        });
      }
    } catch (e: any) {
      toast.error(e.message || "Decision analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!result) return;
    exportToPdf({
      title: "Decision Intelligence Report",
      datasetName,
      sections: [
        { title: "Summary", content: result.summary, type: "text" },
        {
          title: "Ranked Decisions",
          content: "",
          type: "table",
          tableData: {
            headers: ["Priority", "Recommendation", "Impact", "Timeline"],
            rows: result.decisions.map((d) => [d.priority.toUpperCase(), d.recommendation, d.estimated_impact, d.timeline]),
          },
        },
      ],
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Decision Intelligence
              </CardTitle>
              <CardDescription>AI recommends ranked actions based on your data patterns</CardDescription>
            </div>
            <div className="flex gap-2">
              {result && (
                <Button variant="outline" size="sm" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-1" /> Export
                </Button>
              )}
              <Button onClick={analyze} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Zap className="w-4 h-4 mr-1" />}
                {loading ? "Analyzing..." : "Generate Decisions"}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {result && (
        <>
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-muted-foreground">{result.summary}</p>
              {result.data_quality_note && (
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {result.data_quality_note}
                </p>
              )}
            </CardContent>
          </Card>

          <ScrollArea className="h-[500px]">
            <div className="space-y-3">
              {result.decisions.map((d, i) => (
                <Card key={i} className="border-l-4" style={{ borderLeftColor: d.priority === "critical" ? "hsl(var(--destructive))" : d.priority === "high" ? "#f97316" : "hsl(var(--primary))" }}>
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={priorityColors[d.priority]}>{d.priority}</Badge>
                          <Badge variant="outline">{d.category}</Badge>
                          <span className="text-xs text-muted-foreground">{d.timeline}</span>
                        </div>
                        <h4 className="font-semibold text-sm">{d.recommendation}</h4>
                      </div>
                      <div className="text-right min-w-[80px]">
                        <div className="text-xs text-muted-foreground">Impact</div>
                        <Progress value={d.impact_score} className="h-2 mt-1" />
                        <div className="text-xs font-medium mt-0.5">{d.impact_score}%</div>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">{d.reasoning}</p>

                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="text-xs font-medium mb-1 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3" /> Action Template
                      </div>
                      <p className="text-xs text-muted-foreground">{d.action_template}</p>
                    </div>

                    {d.evidence.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {d.evidence.map((e, j) => (
                          <span key={j} className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{e}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
                      <TrendingUp className="w-3 h-3" /> {d.estimated_impact}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </>
      )}
    </div>
  );
};

export default DecisionIntelligence;
