/**
 * Local statistics computation — runs in-browser, no AI call needed.
 * Pre-computes basic stats so the AI only has to "explain", not "calculate + explain".
 */

export interface ColumnStats {
  name: string;
  type: "numeric" | "categorical" | "date" | "text";
  count: number;
  missing: number;
  missingPct: number;
  unique: number;
}

export interface NumericStats extends ColumnStats {
  type: "numeric";
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
}

export interface CategoricalStats extends ColumnStats {
  type: "categorical";
  topValues: { value: string; count: number; pct: number }[];
}

export interface DatasetSummary {
  totalRows: number;
  totalColumns: number;
  numericColumns: string[];
  categoricalColumns: string[];
  columnStats: (NumericStats | CategoricalStats | ColumnStats)[];
  topCorrelations: { col1: string; col2: string; r: number }[];
  dataQualityScore: number;
}

function isNumeric(val: unknown): boolean {
  if (val === null || val === undefined || val === "") return false;
  return !isNaN(Number(val));
}

function getNumericValues(data: Record<string, unknown>[], col: string): number[] {
  return data
    .map((row) => row[col])
    .filter((v) => v !== null && v !== undefined && v !== "" && !isNaN(Number(v)))
    .map(Number);
}

function median(sorted: number[]): number {
  if (sorted.length === 0) return 0;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function stdDev(values: number[], mean: number): number {
  if (values.length < 2) return 0;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function pearsonCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 3) return 0;
  const meanX = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const meanY = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

export function computeLocalStats(
  data: Record<string, unknown>[],
  columns: string[],
  columnTypes: Record<string, string>
): DatasetSummary {
  const numericCols = columns.filter((c) => columnTypes[c] === "numeric");
  const categoricalCols = columns.filter((c) => columnTypes[c] !== "numeric");

  const columnStats: (NumericStats | CategoricalStats | ColumnStats)[] = [];
  let totalMissing = 0;
  const totalCells = data.length * columns.length;

  for (const col of columns) {
    const values = data.map((r) => r[col]);
    const missing = values.filter((v) => v === null || v === undefined || v === "").length;
    totalMissing += missing;
    const unique = new Set(values.filter((v) => v !== null && v !== undefined && v !== "")).size;

    if (columnTypes[col] === "numeric") {
      const nums = getNumericValues(data, col);
      const sorted = [...nums].sort((a, b) => a - b);
      const mean = nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
      const q1Idx = Math.floor(sorted.length * 0.25);
      const q3Idx = Math.floor(sorted.length * 0.75);

      columnStats.push({
        name: col,
        type: "numeric",
        count: data.length,
        missing,
        missingPct: Math.round((missing / data.length) * 100),
        unique,
        mean: Math.round(mean * 100) / 100,
        median: Math.round(median(sorted) * 100) / 100,
        std: Math.round(stdDev(nums, mean) * 100) / 100,
        min: sorted[0] ?? 0,
        max: sorted[sorted.length - 1] ?? 0,
        q1: sorted[q1Idx] ?? 0,
        q3: sorted[q3Idx] ?? 0,
      } as NumericStats);
    } else {
      const freq: Record<string, number> = {};
      values.forEach((v) => {
        if (v !== null && v !== undefined && v !== "") {
          const key = String(v);
          freq[key] = (freq[key] || 0) + 1;
        }
      });
      const topValues = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([value, count]) => ({ value, count, pct: Math.round((count / data.length) * 100) }));

      columnStats.push({
        name: col,
        type: "categorical",
        count: data.length,
        missing,
        missingPct: Math.round((missing / data.length) * 100),
        unique,
        topValues,
      } as CategoricalStats);
    }
  }

  // Top correlations (only first 500 rows for performance)
  const sampleData = data.slice(0, 500);
  const topCorrelations: { col1: string; col2: string; r: number }[] = [];
  for (let i = 0; i < numericCols.length && i < 15; i++) {
    for (let j = i + 1; j < numericCols.length && j < 15; j++) {
      const x = getNumericValues(sampleData, numericCols[i]);
      const y = getNumericValues(sampleData, numericCols[j]);
      const r = Math.round(pearsonCorrelation(x, y) * 1000) / 1000;
      if (Math.abs(r) > 0.3) {
        topCorrelations.push({ col1: numericCols[i], col2: numericCols[j], r });
      }
    }
  }
  topCorrelations.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));

  const completeness = totalCells > 0 ? (1 - totalMissing / totalCells) * 100 : 100;
  const dataQualityScore = Math.round(completeness);

  return {
    totalRows: data.length,
    totalColumns: columns.length,
    numericColumns: numericCols,
    categoricalColumns: categoricalCols,
    columnStats: columnStats.slice(0, 30), // cap to avoid huge payloads
    topCorrelations: topCorrelations.slice(0, 10),
    dataQualityScore,
  };
}
