import { describeScope, type AnalysisContext } from "@/lib/analysisContext";

export default function DatasetContextIndicator({ context }: { context: AnalysisContext }) {
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground py-2 break-words" data-dataset-version={context.fingerprint}>
      <span className="font-medium text-foreground">{context.datasetName}</span>
      <span>{describeScope(context)}</span>
      <span>· {context.provenance === "cloud" ? "Saved source" : "Browser copy"}</span>
    </div>
  );
}