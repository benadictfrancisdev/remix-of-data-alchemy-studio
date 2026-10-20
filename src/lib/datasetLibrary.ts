// Lightweight client-side dataset library — keeps multiple uploaded datasets
// in localStorage so the user can switch between them and survive refreshes
// or tab switches without re-uploading.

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
}

const LIB_KEY = "spaceforge-dataset-library";
const ACTIVE_KEY = "spaceforge-active-dataset-id";
const LEGACY_KEY = "spaceforge-decision-dataset";
const MAX_ROWS = 5000;
const MAX_DATASETS = 8;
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

export const listDatasets = (): StoredDataset[] => {
  if (typeof window === "undefined") return [];
  const items = safeParse<StoredDataset[]>(localStorage.getItem(datasetStorageKey(LIB_KEY)));
  return Array.isArray(items) ? items.filter(d => d && Array.isArray(d.rows) && Array.isArray(d.columns)) : [];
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
  // Never report success or silently discard unrelated data after a quota failure.
  localStorage.setItem(datasetStorageKey(LIB_KEY), JSON.stringify(items));
};

const writeLegacyMirror = (active: StoredDataset | null) => {
  try {
    if (!active) {
      localStorage.removeItem(LEGACY_KEY);
      sessionStorage.removeItem(LEGACY_KEY);
      sessionStorage.removeItem("spacebot-data-context");
      return;
    }
    const payload = JSON.stringify({
      datasetName: active.name,
      columns: active.columns,
      rowCount: active.rowCount,
      sampledRowCount: active.sampledRowCount,
      rows: getEffectiveRows(active),
      state: active.state ?? "raw",
      datasetId: active.id,
      fingerprint: active.fingerprint,
    });
    localStorage.setItem(LEGACY_KEY, payload);
    sessionStorage.setItem(LEGACY_KEY, payload);
    sessionStorage.setItem("spacebot-data-context", JSON.stringify({
      datasetName: active.name, datasetId: active.id,
      rowCount: getEffectiveRows(active).length, originalRowCount: active.rowCount,
      state: active.state ?? "raw", columnCount: active.columns.length,
      columns: active.columns.slice(0, 20),
    }));
  } catch { /* ignore */ }
};

export const saveDataset = (input: {
  id?: string;
  name: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount?: number | null;
  cleanedRows?: Record<string, unknown>[];
}): StoredDataset => {
  const sampled = input.rows.length > MAX_ROWS ? input.rows.slice(0, MAX_ROWS) : input.rows;
  const id = input.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredDataset = {
    id,
    name: input.name,
    columns: input.columns,
    rows: sampled,
    rowCount: input.rowCount ?? null,
    sampledRowCount: sampled.length,
    savedAt: Date.now(),
    cleanedRows: input.cleanedRows,
    state: input.cleanedRows !== undefined ? "cleaned" : "raw",
    fingerprint: fingerprintRows(input.columns, input.cleanedRows ?? sampled),
  };
  const existing = listDatasets().filter(d => d.id !== id);
  const next = [...existing, record].slice(-MAX_DATASETS);
  writeLibrary(next);
  setActiveDataset(id);
  return record;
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
