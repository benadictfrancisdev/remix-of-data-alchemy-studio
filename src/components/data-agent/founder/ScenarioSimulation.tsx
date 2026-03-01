import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Loader2, Play, TrendingUp, TrendingDown, Minus, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { usePdfExport } from "@/hooks/usePdfExport";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, string>;
  datasetName: string;
}

const ScenarioSimulation = ({ data, columns, columnTypes, datasetName }: Props) => {
  const [loading, setLoading] = useState(false);
  const [variable, setVariable] = useState("");
  const [changePct, setChangePct] = useState([10]);
  const [results, setResults] = useState<any>(null);
  const { exportToPdf } = usePdfExport();

  const simulate = async () => {
    if (!variable) { toast.error("Select a variable"); return; }
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke("data-agent", {
        body: {
          action: "founder_simulate",
          data: data.slice(0, 200),
          columns,
          datasetName,
          variable,
          changePercent: changePct[0],
        },
      });
      if (error) throw error;
      setResults(result);
    } catch (e: any) {
      toast.error(e.message || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!results?.scenarios) return;
    exportToPdf({
      title: "Scenario Simulation Results",
      subtitle: `Variable: ${variable} | Change: ${changePct[0] > 0 ? "+" : ""}${changePct[0]}%`,
      datasetName,
      sections: [{
        title: "Scenarios",
        content: "",
        type: "table",
        tableData: {
          headers: ["Scenario", "Outcome", "Probability"],
          rows: results.scenarios.map((s: any) => [s.scenario || "", s.outcome || "", `${Math.round((s.probability ?? 0) * 100)}%`]),
        },
      }],
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Scenario Simulation</h2>
          <p className="text-sm text-muted-foreground">"What if?" analysis with predicted outcomes</p>
        </div>
        {results?.scenarios && (
          <Button variant="outline" size="sm" onClick={handleDownloadPdf}>
            <Download className="w-4 h-4 mr-2" />PDF
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Variable to Change</Label>
              <select
                className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={variable}
                onChange={(e) => setVariable(e.target.value)}
              >
                <option value="">Select column...</option>
                {columns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <Label>Change: {changePct[0] > 0 ? "+" : ""}{changePct[0]}%</Label>
              <Slider
                value={changePct}
                onValueChange={setChangePct}
                min={-50}
                max={50}
                step={5}
                className="mt-3"
              />
            </div>
          </div>
          <Button onClick={simulate} disabled={loading} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {loading ? "Simulating..." : "Run Simulation"}
          </Button>
        </CardContent>
      </Card>

      {results?.scenarios?.map((s: any, i: number) => (
        <Card key={i}>
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              {(s.probability ?? 0) > 0.6 ? (
                <TrendingUp className="w-5 h-5 text-green-500 mt-0.5" />
              ) : (s.probability ?? 0) < 0.3 ? (
                <TrendingDown className="w-5 h-5 text-red-500 mt-0.5" />
              ) : (
                <Minus className="w-5 h-5 text-yellow-500 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-medium text-foreground">{s.scenario}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.outcome}</p>
                <p className="text-xs text-muted-foreground mt-1">Probability: {Math.round((s.probability ?? 0) * 100)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ScenarioSimulation;
