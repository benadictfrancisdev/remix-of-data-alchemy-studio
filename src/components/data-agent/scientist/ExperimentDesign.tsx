import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Beaker } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  data: Record<string, unknown>[];
  columns: string[];
  columnTypes: Record<string, string>;
  datasetName: string;
}

const ExperimentDesign = ({ data, columns, columnTypes, datasetName }: Props) => {
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [results, setResults] = useState<any>(null);

  const design = async () => {
    if (!description.trim()) { toast.error("Describe the experiment"); return; }
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke("data-agent", {
        body: { action: "scientist_experiment", data: data.slice(0, 200), columns, datasetName, description },
      });
      if (error) throw error;
      setResults(result);
    } catch (e: any) {
      toast.error(e.message || "Design failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Experiment Design</h2>
        <p className="text-sm text-muted-foreground">A/B test setup, sample size calculator, power analysis</p>
      </div>

      <Card>
        <CardContent className="pt-4 space-y-3">
          <div>
            <Label>Experiment Description</Label>
            <Input
              placeholder="e.g., Test if new pricing increases conversion rate"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button onClick={design} disabled={loading} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Beaker className="w-4 h-4 mr-2" />}
            {loading ? "Designing..." : "Design Experiment"}
          </Button>
        </CardContent>
      </Card>

      {results && (
        <>
          <Card>
            <CardHeader><CardTitle className="text-sm">Experiment Plan</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{results.design_summary}</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {results.sample_size && (
                  <div><p className="text-xs text-muted-foreground">Sample Size</p><p className="text-sm font-bold text-foreground">{results.sample_size}</p></div>
                )}
                {results.power && (
                  <div><p className="text-xs text-muted-foreground">Statistical Power</p><p className="text-sm font-bold text-foreground">{(results.power * 100).toFixed(0)}%</p></div>
                )}
                {results.duration && (
                  <div><p className="text-xs text-muted-foreground">Duration</p><p className="text-sm font-bold text-foreground">{results.duration}</p></div>
                )}
              </div>
            </CardContent>
          </Card>

          {results.groups && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.groups.map((g: any, i: number) => (
                <Card key={i}>
                  <CardContent className="pt-4">
                    <p className="text-sm font-medium text-foreground">{g.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{g.description}</p>
                    <p className="text-xs text-primary mt-1">Size: {g.size}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {results.biases && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Potential Biases</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-1">
                  {results.biases.map((b: string, i: number) => (
                    <li key={i} className="text-sm text-muted-foreground">⚠ {b}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default ExperimentDesign;
