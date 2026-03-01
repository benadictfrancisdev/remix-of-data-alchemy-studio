import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Shield,
  Eye,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
  BarChart3,
  FileSearch,
  Brain,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface ExplanationResult {
  overall_confidence: number;
  methodology: string;
  data_quality_score: number;
  limitations: string[];
  assumptions: string[];
  evidence: Array<{
    claim: string;
    supporting_data: string;
    confidence: number;
    source_columns: string[];
  }>;
  bias_assessment: {
    potential_biases: string[];
    mitigation_strategies: string[];
    fairness_score: number;
  };
  reproducibility: {
    is_reproducible: boolean;
    steps: string[];
    dependencies: string[];
  };
  alternative_interpretations: Array<{
    interpretation: string;
    probability: number;
    reasoning: string;
  }>;
}

interface ExplainabilityTrustLayerProps {
  data: Record<string, unknown>[];
  columns: string[];
  datasetName: string;
  analysisResults?: Record<string, unknown>;
}

const ExplainabilityTrustLayer = ({ data, columns, datasetName, analysisResults }: ExplainabilityTrustLayerProps) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ExplanationResult | null>(null);

  const analyze = async () => {
    setIsAnalyzing(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "explainability_audit",
          data: data.slice(0, 200),
          columns,
          datasetName,
          analysisResults: analysisResults || {},
        },
      });
      if (error) throw error;
      setResult(res as ExplanationResult);
      toast.success("Explainability audit complete");
    } catch (err) {
      console.error(err);
      toast.error("Audit failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return "text-green-600";
    if (score >= 0.5) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <CardTitle className="text-base">Explainability & Trust Layer</CardTitle>
          </div>
          <Button size="sm" onClick={analyze} disabled={isAnalyzing}>
            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
            Audit
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!result ? (
          <div className="text-center py-8 text-muted-foreground">
            <Shield className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Run an audit to see how trustworthy and explainable your analysis is</p>
          </div>
        ) : (
          <Tabs defaultValue="trust">
            <TabsList className="mb-4">
              <TabsTrigger value="trust">Trust Scores</TabsTrigger>
              <TabsTrigger value="evidence">Evidence</TabsTrigger>
              <TabsTrigger value="bias">Bias & Fairness</TabsTrigger>
              <TabsTrigger value="alternatives">Alternatives</TabsTrigger>
            </TabsList>

            <TabsContent value="trust" className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-border text-center">
                  <p className="text-xs text-muted-foreground">Overall Confidence</p>
                  <p className={`text-2xl font-bold ${getConfidenceColor(result.overall_confidence)}`}>
                    {(result.overall_confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-border text-center">
                  <p className="text-xs text-muted-foreground">Data Quality</p>
                  <p className={`text-2xl font-bold ${getConfidenceColor(result.data_quality_score / 100)}`}>
                    {result.data_quality_score}%
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-border text-center">
                  <p className="text-xs text-muted-foreground">Fairness</p>
                  <p className={`text-2xl font-bold ${getConfidenceColor(result.bias_assessment.fairness_score / 100)}`}>
                    {result.bias_assessment.fairness_score}%
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-muted/50 border border-border">
                <h4 className="text-sm font-medium mb-1 flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5" /> Methodology
                </h4>
                <p className="text-xs text-muted-foreground">{result.methodology}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Limitations
                </h4>
                <ul className="space-y-1">
                  {result.limitations.map((l, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-destructive mt-0.5">•</span>{l}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Assumptions
                </h4>
                <ul className="space-y-1">
                  {result.assumptions.map((a, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>{a}
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="evidence">
              <ScrollArea className="h-[350px]">
                <div className="space-y-3">
                  {result.evidence.map((e, i) => (
                    <div key={i} className="p-3 rounded-lg border border-border">
                      <div className="flex items-start justify-between">
                        <p className="text-sm font-medium">{e.claim}</p>
                        <Badge variant={e.confidence > 0.7 ? "default" : "secondary"} className="text-[10px] ml-2">
                          {(e.confidence * 100).toFixed(0)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{e.supporting_data}</p>
                      <div className="flex gap-1 mt-2">
                        {e.source_columns.map(c => (
                          <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="bias" className="space-y-4">
              <div className="p-3 rounded-lg border border-border">
                <h4 className="text-sm font-medium mb-2">Potential Biases</h4>
                <ul className="space-y-1">
                  {result.bias_assessment.potential_biases.map((b, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <AlertTriangle className="w-3 h-3 mt-0.5 text-warning shrink-0" />{b}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-3 rounded-lg border border-border">
                <h4 className="text-sm font-medium mb-2">Mitigation Strategies</h4>
                <ul className="space-y-1">
                  {result.bias_assessment.mitigation_strategies.map((s, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                      <CheckCircle2 className="w-3 h-3 mt-0.5 text-primary shrink-0" />{s}
                    </li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="alternatives">
              <ScrollArea className="h-[350px]">
                <div className="space-y-3">
                  {result.alternative_interpretations.map((alt, i) => (
                    <div key={i} className="p-3 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium">{alt.interpretation}</p>
                        <Badge variant="outline" className="text-[10px]">{(alt.probability * 100).toFixed(0)}% likely</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{alt.reasoning}</p>
                      <Progress value={alt.probability * 100} className="h-1 mt-2" />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
};

export default ExplainabilityTrustLayer;
