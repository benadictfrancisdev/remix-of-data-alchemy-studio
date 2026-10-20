export type DataRow = Record<string, unknown>;

/** Content identity, not a security hash. Includes every retained value, not just row edges. */
export function fingerprintRows(columns: string[], rows: DataRow[]): string {
  let a = 2166136261;
  let b = 5381;
  const add = (text: string) => {
    for (let i = 0; i < text.length; i++) {
      a = Math.imul(a ^ text.charCodeAt(i), 16777619);
      b = Math.imul(b, 33) ^ text.charCodeAt(i);
    }
  };
  add(JSON.stringify(columns));
  for (const row of rows) add(JSON.stringify(row));
  return `${rows.length}-${(a >>> 0).toString(16)}-${(b >>> 0).toString(16)}`;
}

export interface AnalysisContext {
  datasetId: string | null;
  datasetName: string;
  fingerprint: string;
  originalRowCount: number | null;
  availableRowCount: number;
  analyzedRowCount: number;
  sampled: boolean;
  state: "raw" | "cleaned";
  columns: string[];
  filters: unknown;
  provenance: "local" | "cloud";
}

export function createAnalysisContext(input: {
  id?: string; name: string; columns: string[]; rows: DataRow[];
  rowCount?: number | null; state?: "raw" | "cleaned";
  analyzedRowCount?: number; filters?: unknown; provenance?: "local" | "cloud";
}): AnalysisContext {
  const original = input.rowCount ?? null;
  const analyzed = input.analyzedRowCount ?? input.rows.length;
  return {
    datasetId: input.id ?? null, datasetName: input.name,
    fingerprint: fingerprintRows(input.columns, input.rows),
    originalRowCount: original, availableRowCount: input.rows.length,
    analyzedRowCount: analyzed,
    sampled: original !== null && input.rows.length < original,
    state: input.state ?? "raw", columns: input.columns,
    filters: input.filters ?? null, provenance: input.provenance ?? "local",
  };
}

export const contextKey = (context: AnalysisContext) =>
  JSON.stringify([context.datasetId, context.fingerprint, context.state, context.filters]);

export function describeScope(context: AnalysisContext): string {
  const original = context.originalRowCount === null ? "total unavailable" : `${context.originalRowCount.toLocaleString()} original`;
  return `${context.analyzedRowCount.toLocaleString()} analyzed · ${original} · ${context.state === "cleaned" ? "Cleaned" : "Raw"}${context.sampled ? " · Sample / subset" : ""}${context.analyzedRowCount < context.availableRowCount ? " · Filtered / limited" : ""}`;
}