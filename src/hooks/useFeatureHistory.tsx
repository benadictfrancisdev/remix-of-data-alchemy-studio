import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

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
  return `${LS_PREFIX}${feature}:${datasetName || "_"}`;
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
    localStorage.setItem(lsKey(entry.feature, entry.dataset_name || undefined), JSON.stringify(entry));
  } catch {
    /* quota — ignore */
  }
}

/**
 * Persist & restore AI feature outputs per (user, feature, dataset).
 * - Logged-in users: writes to Supabase `feature_history` + localStorage cache.
 * - Anonymous/demo users: localStorage only.
 */
export function useFeatureHistory(feature: FeatureKey | string, datasetName?: string) {
  const { user } = useAuth();
  const [latest, setLatest] = useState<FeatureHistoryEntry | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate latest entry on mount / dataset change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    // 1) Local cache first (instant)
    const local = readLatestLocal(feature, datasetName);
    if (local && !cancelled) setLatest(local);

    // 2) Server fetch (authoritative)
    if (user?.id) {
      (async () => {
        try {
          let q = supabase
            .from("feature_history")
            .select("*")
            .eq("user_id", user.id)
            .eq("feature", feature)
            .order("created_at", { ascending: false })
            .limit(1);
          if (datasetName) q = q.eq("dataset_name", datasetName);

          const { data, error } = await q;
          if (!cancelled && !error && data && data.length > 0) {
            const entry = data[0] as unknown as FeatureHistoryEntry;
            setLatest(entry);
            writeLatestLocal(entry);
          }
        } catch {
          /* ignore */
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [user?.id, feature, datasetName]);

  const save = useCallback(
    async (output: unknown, inputSummary: Record<string, unknown> = {}) => {
      const now = new Date().toISOString();
      const entry: FeatureHistoryEntry = {
        id: crypto.randomUUID(),
        user_id: user?.id || "anon",
        feature,
        dataset_name: datasetName || null,
        input_summary: inputSummary,
        output,
        pinned: false,
        created_at: now,
        updated_at: now,
      };

      // Local first
      writeLatestLocal(entry);
      setLatest(entry);

      // Server (best-effort)
      if (user?.id) {
        try {
          const { data, error } = await supabase
            .from("feature_history")
            .insert({
              user_id: user.id,
              feature,
              dataset_name: datasetName || null,
              input_summary: inputSummary as never,
              output: output as never,
            })
            .select("*")
            .single();
          if (!error && data) {
            const saved = data as unknown as FeatureHistoryEntry;
            setLatest(saved);
            writeLatestLocal(saved);
          }
        } catch {
          /* ignore */
        }
      }
      return entry;
    },
    [user?.id, feature, datasetName]
  );

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(lsKey(feature, datasetName));
    } catch {
      /* ignore */
    }
    setLatest(null);
  }, [feature, datasetName]);

  return { latest, loading, save, clear };
}

/**
 * List all history entries (across features) for the current user.
 * Used by the History sidebar panel.
 */
export function useFeatureHistoryList() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<FeatureHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user?.id) {
      setEntries([]);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("feature_history")
        .select("*")
        .eq("user_id", user.id)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(100);
      if (!error && data) setEntries(data as unknown as FeatureHistoryEntry[]);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const togglePin = useCallback(
    async (id: string, pinned: boolean) => {
      await supabase.from("feature_history").update({ pinned }).eq("id", id);
      refresh();
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await supabase.from("feature_history").delete().eq("id", id);
      refresh();
    },
    [refresh]
  );

  return { entries, loading, refresh, togglePin, remove };
}
