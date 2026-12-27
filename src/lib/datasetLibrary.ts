import { defaultCurrency, type CurrencyCode } from "./format";
import type { DateOrder } from "./dates";
// Lightweight client-side dataset library — keeps multiple uploaded datasets
// in localStorage so the user can switch between them and survive refreshes
// or tab switches without re-uploading.
//
// Browser storage is small (~5 MB per site), so datasets are stored in a
// compact column-packed form and, when space runs out, older datasets are
// removed (and reported) before a new upload is ever rejected.

import { fingerprintRows } from "./analysisContext";

export interface StoredDataset {
  id: string;
  name: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number | null; // original row count; null when the source does not establish it
  sampledRowCount: number;
  savedAt: number;
  cleanedRows?: Record<string, unknown>[];
  fingerprint?: string;
  state?: "raw" | "cleaned";
  fullDataVersion?: string;
  /** The currency this dataset's money columns are in. Unset means the browser's default. */
  currency?: CurrencyCode;
  /** How ambiguous dates such as 03/04/2024 are read. Unset means the browser's convention. */
  dateOrder?: DateOrder;
}

/** What the browser had to do to make room for a save. Never persisted. */
export interface SaveStorageReport {
  /** Names of older datasets removed from this browser to make room. */
  evicted: string[];
  /** Set when even alone the dataset did not fit and fewer rows were kept. */
  trimmedTo: number | null;
}
export type SavedDataset = StoredDataset & { storage: SaveStorageReport };

const LIB_KEY = "spaceforge-dataset-library";
const ACTIVE_KEY = "spaceforge-active-dataset-id";
const LEGACY_KEY = "spaceforge-decision-dataset";
const MAX_ROWS = 5000;
const MIN_TRIM_ROWS = 250;
const MAX_DATASETS = 8;
const MISSING = "\u0000∅"; // marks an absent key inside packed rows
let owner = "guest";
export const DATASET_CHANGED = "spaceforge:dataset-changed";
export const getDatasetOwner = () => owner;
export const datasetStorageKey = (key: string) => `${key}:${encodeURIComponent(owner)}`;
export const getEffectiveRows = (dataset: StoredDataset) => dataset.cleanedRows ?? dataset.rows;
export const getDatasetVersion = (dataset: StoredDataset) =>
  `${dataset.id}:${dataset.state ?? "raw"}:${dataset.fingerprint ?? fingerprintRows(dataset.columns, getEffectiveRows(dataset))}`;

const notify = () => window.dispatchEvent(new Event(DATASET_CHANGED));

/** Unattributed legacy data is never assigned to whichever account logs in next. */
export function setDatasetOwner(userId: string | null) {
  owner = userId ?? "guest";
  for (const key of [LEGACY_KEY, "spacebot-data-context"]) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
  writeLegacyMirror(getActiveDataset());
  notify();
}

export function subscribeDatasets(listener: () => void) {
  window.addEventListener(DATASET_CHANGED, listener);
  const storageListener = (event: StorageEvent) => {
    if (event.key === null || event.key === datasetStorageKey(LIB_KEY) || event.key === datasetStorageKey(ACTIVE_KEY)) {
      writeLegacyMirror(getActiveDataset());
      listener();
    }
  };
  window.addEventListener("storage", storageListener);
  return () => {
    window.removeEventListener(DATASET_CHANGED, listener);
    window.removeEventListener("storage", storageListener);
  };
}

const safeParse = <T,>(raw: string | null): T | null => {
  if (!raw) return null;
  try { return JSON.parse(raw) as T; } catch { return null; }
};

// ---------- compact row encoding (keys written once, not once per row) ----------

interface PackedRows { k: string[]; v: unknown[][] }

export function packRows(rows: Record<string, unknown>[]): PackedRows {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) for (const key of Object.keys(row ?? {})) {
    if (!seen.has(key)) { seen.add(key); keys.push(key); }
  }
  return {
    k: keys,
    v: rows.map(row => keys.map(key => {
      if (!row || !(key in row) || row[key] === undefined) return MISSING;
      return row[key];
    })),
  };
}

export function unpackRows(packed: PackedRows): Record<string, unknown>[] {
  return packed.v.map(values => {
    const row: Record<string, unknown> = {};
    packed.k.forEach((key, i) => { if (values[i] !== MISSING) row[key] = values[i]; });
    return row;
  });
}

type SerializedDataset = Omit<StoredDataset, "rows" | "cleanedRows"> & {
  rows?: Record<string, unknown>[];
  cleanedRows?: Record<string, unknown>[];
  packedRows?: PackedRows;
  packedCleanedRows?: PackedRows;
};

const serialize = (d: StoredDataset): SerializedDataset => {
  const { rows, cleanedRows, ...meta } = d;
  return {
    ...meta,
    packedRows: packRows(rows),
    ...(cleanedRows !== undefined ? { packedCleanedRows: packRows(cleanedRows) } : {}),
  };
};

const deserialize = (d: SerializedDataset): StoredDataset | null => {
  if (!d || !Array.isArray(d.columns)) return null;
  const rows = d.packedRows ? unpackRows(d.packedRows) : d.rows;
  if (!Array.isArray(rows)) return null;
  const cleanedRows = d.packedCleanedRows ? unpackRows(d.packedCleanedRows) : d.cleanedRows;
  const { packedRows: _p, packedCleanedRows: _c, ...meta } = d;
  return { ...meta, rows, ...(cleanedRows !== undefined ? { cleanedRows } : { cleanedRows: undefined }) } as StoredDataset;
};

// Parsing several MB on every read is wasteful; reuse the last parse while the stored text is unchanged.
let cache: { key: string; raw: string; items: StoredDataset[] } | null = null;

export const listDatasets = (): StoredDataset[] => {
  if (typeof window === "undefined") return [];
  const key = datasetStorageKey(LIB_KEY);
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  if (cache && cache.key === key && cache.raw === raw) return cache.items.slice();
  const items = safeParse<SerializedDataset[]>(raw);
  const parsed = Array.isArray(items)
    ? items.map(deserialize).filter((d): d is StoredDataset => d !== null)
    : [];
  cache = { key, raw, items: parsed };
  return parsed.slice();
};

export const getActiveDatasetId = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(datasetStorageKey(ACTIVE_KEY));
};

export const getActiveDataset = (): StoredDataset | null => {
  const id = getActiveDatasetId();
  if (!id) return null;
  return listDatasets().find(d => d.id === id) ?? null;
};

const writeLibrary = (items: StoredDataset[]) => {
  // Throws on quota failure; a failed write leaves the previously stored library untouched.
  localStorage.setItem(datasetStorageKey(LIB_KEY), JSON.stringify(items.map(serialize)));
};

/**
 * Only a small description of the active dataset is mirrored for the assistant widget.
 * Full rows are never duplicated into other storage keys (that doubled usage and
 * caused uploads to fail once storage filled up).
 */
const writeLegacyMirror = (active: StoredDataset | null) => {
  try {
    localStorage.removeItem(LEGACY_KEY);
    sessionStorage.removeItem(LEGACY_KEY);
    if (!active) {
      sessionStorage.removeItem("spacebot-data-context");
      return;
    }
    sessionStorage.setItem("spacebot-data-context", JSON.stringify({
      datasetName: active.name, datasetId: active.id,
      rowCount: getEffectiveRows(active).length, originalRowCount: active.rowCount,
      state: active.state ?? "raw", columnCount: active.columns.length,
      columns: active.columns.slice(0, 20),
    }));
  } catch { /* ignore */ }
};

const buildRecord = (input: {
  id: string; name: string; columns: string[]; rows: Record<string, unknown>[];
  rowCount: number | null; cleanedRows?: Record<string, unknown>[];
}): StoredDataset => ({
  id: input.id,
  name: input.name,
  columns: input.columns,
  rows: input.rows,
  rowCount: input.rowCount,
  sampledRowCount: input.rows.length,
  savedAt: Date.now(),
  cleanedRows: input.cleanedRows,
  state: input.cleanedRows !== undefined ? "cleaned" : "raw",
  fingerprint: fingerprintRows(input.columns, input.cleanedRows ?? input.rows),
});

export const saveDataset = (input: {
  id?: string;
  name: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount?: number | null;
  cleanedRows?: Record<string, unknown>[];
}): SavedDataset => {
  const sampled = input.rows.length > MAX_ROWS ? input.rows.slice(0, MAX_ROWS) : input.rows;
  const sampledCleaned = input.cleanedRows && input.cleanedRows.length > MAX_ROWS
    ? input.cleanedRows.slice(0, MAX_ROWS) : input.cleanedRows;
  const id = input.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  // Re-saving a dataset (cleaning, edits) keeps the currency and date order chosen for it.
  const previous = listDatasets().find(d => d.id === id);
  const settings = { ...(previous?.currency ? { currency: previous.currency } : {}), ...(previous?.dateOrder ? { dateOrder: previous.dateOrder } : {}) };
  let record: StoredDataset = { ...buildRecord({ id, name: input.name, columns: input.columns, rows: sampled,
    rowCount: input.rowCount ?? null, cleanedRows: sampledCleaned }), ...settings };

  // Oldest first; the dataset being saved is never a candidate.
  let others = listDatasets().filter(d => d.id !== id).sort((a, b) => a.savedAt - b.savedAt);
  others = others.slice(Math.max(0, others.length - (MAX_DATASETS - 1)));
  const evicted: string[] = [];
  let trimmedTo: number | null = null;
  let lastError: unknown = null;

  for (;;) {
    try {
      writeLibrary([...others, record]);
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (others.length > 0) {
        const removed = others.shift();
        if (removed) evicted.push(removed.name);
        continue;
      }
      // Alone and still too big: keep fewer rows, disclosed through rowCount vs sampledRowCount.
      const current = record.rows.length;
      const next = Math.floor(current / 2);
      if (next < MIN_TRIM_ROWS) break;
      trimmedTo = next;
      record = { ...buildRecord({
        id, name: input.name, columns: input.columns,
        rows: sampled.slice(0, next),
        rowCount: input.rowCount ?? input.rows.length,
        cleanedRows: sampledCleaned?.slice(0, next),
      }), ...settings };
    }
  }
  if (lastError) throw lastError;

  setActiveDataset(id);
  return { ...record, storage: { evicted, trimmedTo } };
};

export const setActiveDataset = (id: string | null) => {
  if (typeof window === "undefined") return;
  if (!id) {
    localStorage.removeItem(datasetStorageKey(ACTIVE_KEY));
    writeLegacyMirror(null);
    notify();
    return;
  }
  if (!listDatasets().some(d => d.id === id)) throw new Error("Dataset is no longer available. Select another dataset.");
  localStorage.setItem(datasetStorageKey(ACTIVE_KEY), id);
  const active = listDatasets().find(d => d.id === id) ?? null;
  writeLegacyMirror(active);
  notify();
};

/** Sets a dataset's currency or date order. Rows and identity are untouched. Throws when storage is full. */
export const updateDatasetSettings = (id: string, patch: { currency?: CurrencyCode; dateOrder?: DateOrder }): StoredDataset | null => {
  const items = listDatasets();
  const index = items.findIndex(d => d.id === id);
  if (index < 0) return null;
  items[index] = { ...items[index], ...patch };
  writeLibrary(items);
  notify();
  return items[index];
};
/** The currency to show a dataset's money in: its own choice, else the browser's default. */
export const datasetCurrency = (id?: string | null): CurrencyCode =>
  (id ? listDatasets().find(d => d.id === id)?.currency : undefined) ?? defaultCurrency();

export const removeDataset = (id: string): StoredDataset | null => {
  const items = listDatasets();
  const next = items.filter(d => d.id !== id);
  writeLibrary(next);
  const wasActive = getActiveDatasetId() === id;
  if (wasActive) {
    const fallback = next[next.length - 1] ?? null;
    setActiveDataset(fallback?.id ?? null);
    return fallback;
  }
  notify();
  return getActiveDataset();
};

export const clearAllDatasets = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(datasetStorageKey(LIB_KEY));
  localStorage.removeItem(datasetStorageKey(ACTIVE_KEY));
  writeLegacyMirror(null);
  notify();
};
