// Reading dates from spreadsheets. "03/04/2024" is 3 April for some people and
// March 4 for others, so the order is decided per column: from the column's own
// values when they settle it, otherwise from the dataset's chosen order.
export type DateOrder = "dmy" | "mdy";

const NUMERIC = /^\s*(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/;
const ISO_DAY = /^\s*(\d{4})-(\d{1,2})-(\d{1,2})\s*$/;
const LOOKS_LIKE_DATE = /\d{4}-\d{1,2}|\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,}|[A-Za-z]{3,}\s+\d{1,2}/;

const build = (y: number, m: number, d: number, h = 0, mi = 0, s = 0): Date | null => {
  const date = new Date(y, m - 1, d, h, mi, s);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
};

/** A calendar date in the viewer's own timezone, or null when the text is not a date. */
export function parseDateValue(v: unknown, order: DateOrder = "mdy"): Date | null {
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v !== "string" || !LOOKS_LIKE_DATE.test(v)) return null;
  const iso = ISO_DAY.exec(v);
  if (iso) return build(Number(iso[1]), Number(iso[2]), Number(iso[3]));
  const n = NUMERIC.exec(v);
  if (n) {
    const a = Number(n[1]), b = Number(n[2]);
    const year = n[3].length === 2 ? (Number(n[3]) < 70 ? 2000 : 1900) + Number(n[3]) : Number(n[3]);
    // A number above 12 can only be the day, whatever order was chosen.
    const dayFirst = a > 12 ? true : b > 12 ? false : order === "dmy";
    return build(year, dayFirst ? b : a, dayFirst ? a : b, Number(n[4] ?? 0), Number(n[5] ?? 0), Number(n[6] ?? 0));
  }
  const d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

export interface DateOrderFinding { order: DateOrder | null; ambiguous: boolean; example: string | null }
/**
 * What a column's values say about their order. `order` is set when a value such as 25/12/2024
 * proves it; `ambiguous` is true when the column has day/month dates and none of them does.
 */
export function detectDateOrder(values: unknown[]): DateOrderFinding {
  let dmy = 0, mdy = 0, example: string | null = null;
  for (const v of values) {
    if (typeof v !== "string") continue;
    const n = NUMERIC.exec(v);
    if (!n) continue;
    const a = Number(n[1]), b = Number(n[2]);
    if (a > 12 && b <= 12) dmy++;
    else if (b > 12 && a <= 12) mdy++;
    else if (a !== b && a <= 12 && b <= 12 && !example) example = v.trim();
  }
  if (dmy || mdy) return { order: dmy >= mdy ? "dmy" : "mdy", ambiguous: false, example: null };
  return { order: null, ambiguous: example !== null, example };
}

/** YYYY-MM-DD in the viewer's timezone (never shifted by UTC conversion). */
export const localDayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
