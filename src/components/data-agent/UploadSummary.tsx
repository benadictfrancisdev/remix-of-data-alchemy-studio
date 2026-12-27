import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { inferFields } from "@/lib/queryEngine";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { defaultDateOrder } from "@/lib/format";
import DatasetSettings from "./DatasetSettings";
import type { DatasetState } from "@/pages/DataAgent";

const TYPE_LABEL = { number: "Number", date: "Date", text: "Text" } as const;

/** After an upload: row count, detected column types, and the way on to a dashboard. */
export default function UploadSummary({ dataset, onUploadAnother }: { dataset: DatasetState; onUploadAnother: () => void }) {
  const navigate = useNavigate();
  const rows = dataset.cleanedData ?? dataset.rawData;
  const stored = useActiveDataset().dataset;
  const dateOrder = stored?.dateOrder ?? defaultDateOrder();
  const fields = useMemo(() => inferFields(dataset.columns, rows, dateOrder), [dataset.columns, rows, dateOrder]);
  const total = dataset.rowCount ?? rows.length;

  if (!dataset.columns.length) return (
    <section role="alert" className="mb-5 rounded-lg border border-destructive/40 bg-card p-5">
      <h2 className="flex items-center gap-2 text-base font-semibold"><AlertCircle className="h-4 w-4 text-destructive" />We couldn't read any columns in {dataset.name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Check that the first row holds column names, then upload the file again.</p>
      <Button className="mt-4" variant="outline" onClick={onUploadAnother}>Upload another file</Button>
    </section>
  );
  if (!rows.length) return (
    <section role="status" className="mb-5 rounded-lg border border-dashed border-border bg-card p-5">
      <h2 className="text-base font-semibold">{dataset.name} has no rows</h2>
      <p className="mt-1 text-sm text-muted-foreground">The column names were found, but there is no data under them, so there is nothing to chart yet.</p>
      <Button className="mt-4" variant="outline" onClick={onUploadAnother}>Upload another file</Button>
    </section>
  );

  return (
    <section aria-label="Upload summary" className="mb-5 rounded-lg border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold break-words">{dataset.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground"><span className="text-foreground font-medium tabular-nums">{total.toLocaleString()}</span> rows · <span className="text-foreground font-medium tabular-nums">{dataset.columns.length}</span> columns{total > rows.length ? ` · preview shows the first ${rows.length.toLocaleString()}` : ""}</p>
        </div>
        <Button variant="hero" onClick={() => navigate("/studio?auto=1")}><LayoutGrid className="h-4 w-4" />Create my dashboard</Button>
      </div>
      <h3 className="mt-4 text-xs font-medium text-muted-foreground">Detected column types</h3>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {fields.map(f => <li key={f.name}><Badge variant="secondary" className="font-normal max-w-full"><span className="truncate max-w-[14rem]">{f.name}</span><span className="ml-1.5 text-muted-foreground">{TYPE_LABEL[f.type]}</span></Badge></li>)}
      </ul>
      {stored && <DatasetSettings datasetId={stored.id} fields={fields} className="mt-4" />}
      <p className="mt-3 text-xs text-muted-foreground">Create my dashboard adds up to 4 key numbers and 4 charts, calculated from all {total.toLocaleString()} rows. Signed-in accounts use 1 AI credit to plan it; without AI it is built with local rules.</p>
    </section>
  );
}
