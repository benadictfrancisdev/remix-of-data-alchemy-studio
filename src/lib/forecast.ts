// Forecasts are calculated here, in the browser, from the full rows: a straight-line trend
// through monthly totals (or through the rows in file order when there is no usable date column).
// AI never produces a forecast figure; it may only word what these results show.
import { runQuery, toNumber, type FieldInfo, type Row } from "./queryEngine";

export const MIN_FORECAST_POINTS = 6;
export interface ForecastPoint { period: string; value: number; lower: number; upper: number }
export interface LocalForecast {
  target: string;
  /** "month": monthly totals by the date column; "row": values in file order. */
  basis: "month" | "row";
  dateColumn?: string;
  history: { label: string; value: number }[];
  points: ForecastPoint[];
  direction: "up" | "down" | "flat";
  /** Last projected value against the trend's level at the last observed period, in percent. */
  changePercent: number;
  /** Share of the variation the straight line explains (R squared), 0 to 1. */
  fit: number;
  slope: number;
  /** Observed periods far from the trend line (more than 2.5 residual standard deviations). */
  unusual: { label: string; value: number; expected: number }[];
}
export type ForecastAttempt = { ok: true; forecast: LocalForecast } | { ok: false; error: string };

const round = (n: number) => Math.round(n * 100) / 100;

/** Least-squares line through (x, y) with what is needed for a prediction range. */
export function fitLine(xs: number[], ys: number[]) {
  const n = Math.min(xs.length, ys.length);
  const xbar = xs.slice(0, n).reduce((a, b) => a + b, 0) / n, ybar = ys.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, sst = 0;
  for (let i = 0; i < n; i++) { sxx += (xs[i] - xbar) ** 2; sxy += (xs[i] - xbar) * (ys[i] - ybar); sst += (ys[i] - ybar) ** 2; }
  const slope = sxx === 0 ? 0 : sxy / sxx, intercept = ybar - slope * xbar;
  let sse = 0;
  for (let i = 0; i < n; i++) sse += (ys[i] - (intercept + slope * xs[i])) ** 2;
  const sd = Math.sqrt(sse / Math.max(1, n - 2));
  return {
    n, slope, intercept, sd, ybar, r2: sst === 0 ? 1 : Math.max(0, 1 - sse / sst),
    at: (x: number) => intercept + slope * x,
    /** Half-width of an approximate 95% range for one new value at x. */
    range: (x: number) => 1.96 * sd * Math.sqrt(1 + 1 / n + (sxx === 0 ? 0 : (x - xbar) ** 2 / sxx)),
  };
}

const monthIndex = (label: string) => { const [y, m] = label.slice(0, 7).split("-").map(Number); return y * 12 + (m - 1); };
const monthLabel = (index: number) => `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`;

/** Projects `target` for `steps` periods ahead. Refuses when there are too few points to draw a trend. */
export function forecastColumn(rows: Row[], fields: FieldInfo[], target: string, steps: number): ForecastAttempt {
  const field = fields.find(f => f.name === target);
  if (!field || field.type !== "number") return { ok: false, error: `"${target}" is not a number column.` };
  const count = Math.max(1, Math.min(24, Math.floor(steps) || 1));
  let basis: LocalForecast["basis"] = "row", dateColumn: string | undefined;
  let xs: number[] = [], ys: number[] = [], labels: string[] = [];

  const date = fields.find(f => f.type === "date");
  if (date) {
    try {
      const label = `Total ${target}`;
      const series = runQuery(rows, { dimensions: [date.name], measures: [{ field: target, agg: "sum" }], filters: [], dateGrain: "month", sort: { by: date.name, dir: "asc" } }, fields).rows
        .filter(r => /^\d{4}-\d{2}/.test(String(r[date.name])) && typeof r[label] === "number");
      if (series.length >= MIN_FORECAST_POINTS) {
        basis = "month"; dateColumn = date.name;
        labels = series.map(r => String(r[date.name]).slice(0, 7));
        xs = labels.map(monthIndex); ys = series.map(r => r[label] as number);
      }
    } catch { /* fall back to file order */ }
  }
  if (basis === "row") {
    ys = rows.map(r => toNumber(r[target])).filter((v): v is number => v !== null);
    xs = ys.map((_, i) => i); labels = ys.map((_, i) => `Row ${i + 1}`);
  }
  if (ys.length < MIN_FORECAST_POINTS) return { ok: false, error: `A forecast needs at least ${MIN_FORECAST_POINTS} ${date ? "months or rows" : "rows"} with a value in "${target}"; this data has ${ys.length}.` };

  const line = fitLine(xs, ys);
  const lastX = xs[xs.length - 1];
  const points: ForecastPoint[] = Array.from({ length: count }, (_, i) => {
    const x = lastX + i + 1, value = line.at(x), half = line.range(x);
    return { period: basis === "month" ? monthLabel(x) : `${i + 1} row${i ? "s" : ""} ahead`, value: round(value), lower: round(value - half), upper: round(value + half) };
  });
  const level = line.at(lastX), end = points[points.length - 1].value;
  const flat = Math.abs(line.slope) / (Math.abs(line.ybar) || 1) < 0.001;
  const unusual = line.sd === 0 ? [] : xs.flatMap((x, i) => Math.abs(ys[i] - line.at(x)) > 2.5 * line.sd ? [{ label: labels[i], value: round(ys[i]), expected: round(line.at(x)) }] : []);
  return { ok: true, forecast: {
    target, basis, dateColumn,
    history: labels.map((label, i) => ({ label, value: round(ys[i]) })),
    points, direction: flat ? "flat" : line.slope > 0 ? "up" : "down",
    changePercent: level === 0 ? 0 : round(((end - level) / Math.abs(level)) * 100),
    fit: round(line.r2), slope: round(line.slope), unusual: unusual.slice(0, 20),
  } };
}
