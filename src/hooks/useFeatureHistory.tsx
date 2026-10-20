import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { datasetStorageKey, getDatasetVersion, getDatasetOwner } from "@/lib/datasetLibrary";
import { useActiveDataset } from "./useActiveDataset";
import { toast } from "sonner";

export type FeatureKey =
  | "predict"
  | "nlp_engine"
  | "analyze"
  | "hypothesis"
  | "ai_scientist"
  | "visualize"
  | "power_bi"
  | "kpi_cards"
  | "master_dashboard"
  | "stakeholder_report"
  | "report"
  | "chat";

export interface FeatureHistoryEntry {
  id: string;
  user_id: string;
  feature: FeatureKey | string;
  dataset_name: string | null;
  input_summary: Record<string, unknown>;
  output: unknown;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

const LS_PREFIX = "spaceforge:fh:";

function lsKey(feature: string, datasetName?: string) {
  return datasetStorageKey(`${LS_PREFIX}${feature}:${datasetName || "_"}`);
}

function readLatestLocal(feature: string, datasetName?: string): FeatureHistoryEntry | null {
  try {
    const raw = localStorage.getItem(lsKey(feature, datasetName));
    if (!raw) return null;
    return JSON.parse(raw) as FeatureHistoryEntry;
  } catch {
    return null;
  }
}

function writeLatestLocal(entry: FeatureHistoryEntry) {
  try {
    localStorage.setItem(
      lsKey(entry.feature, entry.dataset_name || undefined),
      JSON.stringify(entry),
    );
  } catch {
    /* quota — ignore */
  }
}

/**
 * All server access goes through the `feature-history` edge function which
 * verifies the Firebase ID token and uses the service role to bypass RLS.
 */
async function callHistory<T = unknown>(
  body: Record<string, unknown>,
): Promise<{ ok: boolean; data: T | null; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke("feature-history", { body });
    if (error) return { ok: false, data: null, error: error.message };
    if (data && typeof data === "object" && "success" in data) {
      const res = data as { success: boolean; data?: T; error?: string };
      return { ok: !!res.success, data: (res.data ?? null) as T | null, error: res.error };
    }
    return { ok: true, data: data as T };
  } catch (err) {
    return { ok: false, data: null, error: err instanceof Error ? err.message : "Network error" };
  }
}

/**
 * Persist & restore AI feature outputs per (user, feature, dataset).
 * - Logged-in users: edge function (service role) + localStorage cache.
 * - Anonymous/demo users: localStorage only.
 */
export function useFeatureHistory(feature: FeatureKey | string, datasetName?: string) {
  const { user } = useAuth();
  const { dataset } = useActiveDataset();
  const version = dataset?.name === datasetName ? getDatasetVersion(dataset) : null;
  const isCurrent = (entry: FeatureHistoryEntry | null) =>
    !!entry && !!version && entry.input_summary?.datasetVersion === version && entry.user_id === (user?.id ?? "anon");
  const [latest, setLatest] = useState<FeatureHistoryEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const saveGeneration = useRef(0);

  useEffect(() => {
    saveGeneration.current++;
    let cancelled = false;
    setLoading(true);
    setLatest(null);

    // 1) Local cache first (instant)
    const local = readLatestLocal(feature, datasetName);
    if (isCurrent(local) && !cancelled) setLatest(local);

    // 2) Server fetch (authoritative)
    if (user?.id) {
      (async () => {
        const res = await callHistory<FeatureHistoryEntry | null>({
          action: "latest",
          feature,
          dataset_name: datasetName,
        });
        if (!cancelled && res.ok && res.data) {
          setLatest(isCurrent(res.data) ? res.data : null);
          writeLatestLocal(res.data);
        }
        if (!cancelled) setLoading(false);
      })();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
      saveGeneration.current++;
    };
  }, [user?.id, feature, datasetName, version]);

  const save = useCallback(
    async (output: unknown, inputSummary: Record<string, unknown> = {}) => {
      const ownerAtStart = getDatasetOwner();
      const generation = saveGeneration.current;
      if (ownerAtStart !== (user?.id ?? "guest")) return null;
      const now = new Date().toISOString();
      const entry: FeatureHistoryEntry = {
        id: crypto.randomUUID(),
        user_id: user?.id || "anon",
        feature,
        dataset_name: datasetName || null,
        input_summary: { ...inputSummary, datasetVersion: version },
        output,
        pinned: false,
        created_at: now,
        updated_at: now,
      };

      // Local first (instant)
      writeLatestLocal(entry);
      setLatest(entry);

      // Server (best-effort)
      if (user?.id) {
        const res = await callHistory<FeatureHistoryEntry>({
          action: "save",
          feature,
          dataset_name: datasetName,
          input_summary: entry.input_summary,
          output,
        });
        if (getDatasetOwner() !== ownerAtStart || generation !== saveGeneration.current) return entry;
        if (res.ok && res.data) {
          setLatest(res.data);
          writeLatestLocal(res.data);
        } else if (res.error) {
          console.warn("[useFeatureHistory] save failed:", res.error);
          toast.error("History saved in this browser only", { description: "Cloud save failed. Run again to retry saving." });
        }
      }
      return entry;
    },
    [user?.id, feature, datasetName, version],
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(lsKey(feature, datasetName));
    } catch {
      /* ignore */
    }
    setLatest(null);
  }, [feature, datasetName]);

  return { latest: isCurrent(latest) ? latest : null, loading, save, clear };
}

/**
 * List all history entries (across features) for the current user.
 */
export function useFeatureHistoryList() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<FeatureHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const [loadedUser, setLoadedUser] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const request = ++generation.current;
    setEntries([]);
    if (!user?.id) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const res = await callHistory<FeatureHistoryEntry[]>({ action: "list" });
    if (request !== generation.current) return;
    if (res.ok && Array.isArray(res.data)) { setEntries(res.data); setLoadedUser(user.id); }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    refresh();
    return () => { generation.current++; };
  }, [refresh]);

  const togglePin = useCallback(
    async (id: string, pinned: boolean) => {
      const request = generation.current;
      await callHistory({ action: "pin", id, pinned });
      if (request === generation.current) refresh();
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      const request = generation.current;
      await callHistory({ action: "delete", id });
      if (request === generation.current) refresh();
    },
    [refresh],
  );

  return { entries: loadedUser === user?.id ? entries : [], loading, refresh, togglePin, remove };
}
