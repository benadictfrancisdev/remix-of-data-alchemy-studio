import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { updateDatasetSettings } from "@/lib/datasetLibrary";
import { parseDateValue, type DateOrder } from "@/lib/dates";
import { CURRENCIES, CURRENCY_LABEL, defaultCurrency, defaultDateOrder, formatDate, isCurrency } from "@/lib/format";
import type { FieldInfo } from "@/lib/queryEngine";

/**
 * Per-dataset choices: the currency its money is in, and, only when its dates can be read
 * two ways, whether the day or the month comes first.
 */
export default function DatasetSettings({ datasetId, fields, className = "" }: { datasetId: string; fields: FieldInfo[]; className?: string }) {
  const dataset = useActiveDataset().library.find(d => d.id === datasetId);
  const [error, setError] = useState("");
  if (!dataset) return null;

  const save = (patch: { currency?: (typeof CURRENCIES)[number]; dateOrder?: DateOrder }) => {
    try { updateDatasetSettings(datasetId, patch); setError(""); }
    catch { setError("This choice could not be saved because your browser's storage for this site is full. Remove an older dataset and try again."); }
  };

  const currency = dataset.currency ?? defaultCurrency();
  const ambiguous = fields.filter(f => f.type === "date" && f.ambiguousDates);
  const order = dataset.dateOrder ?? defaultDateOrder();
  const example = ambiguous[0]?.dateExample;
  const reading = (o: DateOrder) => (example ? formatDate(parseDateValue(example, o), { day: "numeric", month: "long", year: "numeric" }) : "");

  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start ${className}`} data-testid="dataset-settings">
      <label className="grid gap-1.5 text-sm sm:w-56">
        <span className="text-xs font-medium text-muted-foreground">Currency for this dataset</span>
        <Select value={currency} onValueChange={v => { if (isCurrency(v)) save({ currency: v }); }}>
          <SelectTrigger aria-label="Currency for this dataset"><SelectValue /></SelectTrigger>
          <SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{CURRENCY_LABEL[c]}</SelectItem>)}</SelectContent>
        </Select>
      </label>

      {ambiguous.length > 0 && (
        <fieldset className="min-w-0 flex-1 rounded-md border border-border p-3 text-sm">
          <legend className="px-1 text-xs font-medium text-muted-foreground">How should dates be read?</legend>
          <p className="text-muted-foreground">
            Dates like <span className="font-medium text-foreground">{example}</span> in {ambiguous.map(f => f.name).join(", ")} could mean two different days.
            {!dataset.dateOrder && " Until you choose, your browser's usual order is used."}
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-6">
            {(["dmy", "mdy"] as const).map(o => (
              <label key={o} className="flex items-center gap-2">
                <input type="radio" name={`date-order-${datasetId}`} className="h-4 w-4 accent-[hsl(var(--primary))]" checked={order === o} onChange={() => save({ dateOrder: o })} />
                <span>{o === "dmy" ? "Day first" : "Month first"} <span className="text-muted-foreground">({reading(o)})</span></span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error && <p role="alert" className="basis-full text-sm text-destructive">{error}</p>}
    </div>
  );
}
