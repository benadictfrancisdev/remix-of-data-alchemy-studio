import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { summarizeDataset } from "@/lib/statisticalSummarizer";
import { BookOpen, Loader2, AlertTriangle, TrendingDown, TrendingUp, Lightbulb, Download, RefreshCw } from "lucide-react";

interface AutoNarrativeEngineProps {
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
  columnTypes?: Record<string, string>;
}

interface NarrativeResult {
  executive_briefing: string;
  anomaly_chain: { anomaly: string; root_cause: string; segment: string; recommendation: string }[];
  key_metrics: { name: string; value: string; change: string; direction: "up" | "down" | "stable" }[];
  story_sections: { heading: string; content: string; priority: "high" | "medium" | "low" }[];
}

const AutoNarrativeEngine = ({ data, columns, datasetName, columnTypes }: AutoNarrativeEngineProps) => {
  const { user } = useAuth();
  const [result, setResult] = useState<NarrativeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const summary = summarizeDataset(data, columns);
      const { data: res, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "auto_narrative",
          data: data.slice(0, 50),
          columns,
          datasetName,
          userId: user?.id,
          dataSummary: JSON.stringify(summary),
        },
      });
      if (error) throw error;
      if (res?.error) throw new Error(res.error);
      setResult(res.result);
      toast.success("Executive briefing generated");
    } catch (e: any) {
      toast.error(e.message || "Failed to generate narrative");
    } finally {
      setLoading(false);
    }
  };

  const downloadText = () => {
    if (!result) return;
    const text = [
      `EXECUTIVE BRIEFING: ${datasetName}`,
      "=".repeat(50),
      result.executive_briefing,
      "",
      "KEY METRICS",
      "-".repeat(30),
      ...result.key_metrics.map(m => `${m.name}: ${m.value} (${m.change})`),
      "",
      ...result.story_sections.map(s => `## ${s.heading}\n${s.content}`),
      "",
      "ANOMALY CHAIN ANALYSIS",
      "-".repeat(30),
      ...result.anomaly_chain.map((a, i) => `${i + 1}. Anomaly: ${a.anomaly}\n   Root Cause: ${a.root_cause}\n   Segment: ${a.segment}\n   Action: ${a.recommendation}`),
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${datasetName}-executive-briefing.txt`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              AutoNarrative Engine
            </CardTitle>
            <div className="flex gap-2">
              {result && (
                <Button size="sm" variant="outline" onClick={downloadText}>
                  <Download className="w-3.5 h-3.5 mr-1" /> Export
                </Button>
              )}
              <Button size="sm" onClick={generate} disabled={loading}>
                {loading ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1" />}
                {result ? "Regenerate" : "Generate Briefing"}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Zero-prompt executive briefing: anomaly → root cause → segment drill → recommendation
          </p>
        </CardHeader>
      </Card>

      {result && (
        <>
          {/* Executive Briefing */}
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Executive Briefing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">{result.executive_briefing}</p>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {result.key_metrics.map((m, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="p-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{m.name}</p>
                  <p className="text-lg font-bold mt-1">{m.value}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {m.direction === "up" ? <TrendingUp className="w-3 h-3 text-green-500" /> : m.direction === "down" ? <TrendingDown className="w-3 h-3 text-red-500" /> : null}
                    <span className={`text-xs ${m.direction === "up" ? "text-green-500" : m.direction === "down" ? "text-red-500" : "text-muted-foreground"}`}>{m.change}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Story Sections */}
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Data Story</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[400px]">
                <div className="space-y-4">
                  {result.story_sections.map((s, i) => (
                    <div key={i}>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-medium">{s.heading}</h4>
                        <Badge variant="outline" className="text-[9px]">{s.priority}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{s.content}</p>
                      {i < result.story_sections.length - 1 && <Separator className="mt-3" />}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Anomaly Chain */}
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                Anomaly → Root Cause → Action Chain
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {result.anomaly_chain.map((a, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/30 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="text-[9px] bg-red-500/10 text-red-600 border-red-500/20 shrink-0">Anomaly</Badge>
                      <p className="text-xs">{a.anomaly}</p>
                    </div>
                    <div className="flex items-start gap-2 pl-4">
                      <Badge variant="outline" className="text-[9px] bg-orange-500/10 text-orange-600 border-orange-500/20 shrink-0">Root Cause</Badge>
                      <p className="text-xs text-muted-foreground">{a.root_cause}</p>
                    </div>
                    <div className="flex items-start gap-2 pl-4">
                      <Badge variant="outline" className="text-[9px] bg-blue-500/10 text-blue-600 border-blue-500/20 shrink-0">Segment</Badge>
                      <p className="text-xs text-muted-foreground">{a.segment}</p>
                    </div>
                    <div className="flex items-start gap-2 pl-4">
                      <Badge variant="outline" className="text-[9px] bg-green-500/10 text-green-600 border-green-500/20 shrink-0">Action</Badge>
                      <p className="text-xs text-muted-foreground">{a.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default AutoNarrativeEngine;
