import type { DataRow } from "./analysisContext";

/** Explicit, conservative cleanup: trim text only; retain rows, nulls, types, and duplicates. */
export function trimDatasetText(rows: DataRow[]): { rows: DataRow[]; changedRows: number } {
  let changedRows = 0;
  const cleaned = rows.map(row => {
    let updated: DataRow | null = null;
    for (const key of Object.keys(row)) {
      const value = row[key];
      if (typeof value === "string" && value.trim() !== value) {
        updated ??= { ...row };
        updated[key] = value.trim();
      }
    }
    if (updated) changedRows++;
    return updated ?? row;
  });
  return { rows: cleaned, changedRows };
}