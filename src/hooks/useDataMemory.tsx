import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useActiveDataset } from "./useActiveDataset";
import { getDatasetOwner, getDatasetVersion } from "@/lib/datasetLibrary";

export interface MemoryEntry {
  id: string;
  contextType: string;
  title: string;
  content: Record<string, unknown>;
  datasetName: string | null;
  tags: string[];
  importance: string;
  createdAt: string;
}

export const useDataMemory = (datasetName?: string) => {
  const { user } = useAuth();
  const { dataset } = useActiveDataset();
  const version = datasetName && dataset?.name === datasetName ? getDatasetVersion(dataset) : null;
  const [memories, setMemories] = useState<MemoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const scopeKey = `${user?.id ?? "guest"}:${datasetName ?? "global"}:${version ?? "unverified"}`;
  const [loadedScope, setLoadedScope] = useState("");

  const fetchMemories = useCallback(async () => {
    const request = ++generation.current;
    setMemories([]);
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from("business_context_memory")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (datasetName) {
        query = query.eq("dataset_name", datasetName);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (request !== generation.current) return;
      setLoadedScope(scopeKey);

      setMemories(
        (data || []).filter(m => !datasetName || (version && (m.content as Record<string, unknown> | null)?.datasetVersion === version)).map((m) => ({
          id: m.id,
          contextType: m.context_type,
          title: m.title,
          content: m.content as Record<string, unknown>,
          datasetName: m.dataset_name,
          tags: m.tags || [],
          importance: m.importance || "medium",
          createdAt: m.created_at,
        }))
      );
    } catch (err) {
      console.error("Failed to fetch memories:", err);
    } finally {
      if (request === generation.current) setLoading(false);
    }
  }, [user, datasetName, version]);

  useEffect(() => { fetchMemories(); return () => { generation.current++; }; }, [fetchMemories]);

  const saveMemory = useCallback(async (entry: {
    contextType: string;
    title: string;
    content: Record<string, unknown>;
    datasetName?: string;
    tags?: string[];
    importance?: string;
  }) => {
    if (!user || getDatasetOwner() !== user.id || (datasetName && !version)) return null;
    const request = generation.current;
    try {
      const { data, error } = await supabase
        .from("business_context_memory")
        .insert([{
          user_id: user.id,
          context_type: entry.contextType,
          title: entry.title,
          content: { ...entry.content, ...(version ? { datasetVersion: version } : {}) } as any,
          dataset_name: entry.datasetName || datasetName || null,
          tags: entry.tags || [],
          importance: entry.importance || "medium",
        }])
        .select()
        .single();

      if (error) throw error;
      if (request !== generation.current || getDatasetOwner() !== user.id) return null;
      await fetchMemories();
      return data;
    } catch (err) {
      console.error("Failed to save memory:", err);
      return null;
    }
  }, [user, datasetName, version, fetchMemories]);

  const getContextForPrompt = useCallback(() => {
    if (loadedScope !== scopeKey || memories.length === 0) return "";
    const relevant = memories.slice(0, 10);
    return `\n\nPrevious analysis context for this user/dataset:\n${relevant
      .map((m) => `- [${m.contextType}] ${m.title}: ${JSON.stringify(m.content).slice(0, 200)}`)
      .join("\n")}`;
  }, [memories, loadedScope, scopeKey]);

  return { memories: loadedScope === scopeKey ? memories : [], loading, saveMemory, fetchMemories, getContextForPrompt };
};
