import { loadTiles, saveTiles, newTileId, type StudioTile } from "./studioLayout";
import { visualSchema } from "../../supabase/functions/_shared/chartPlan";
export interface StudioDashboard { id: string; name: string; createdAt: number; updatedAt: number }
const indexKey = (owner: string, datasetId: string) => `spaceforge-studio-index:${encodeURIComponent(owner)}:${datasetId}`;
const scope = (datasetId: string, dashboardId: string) => dashboardId === "default" ? datasetId : `${datasetId}:dashboard:${dashboardId}`;
export function listStudioDashboards(owner: string, datasetId: string): StudioDashboard[] {
  try { const raw: unknown = JSON.parse(localStorage.getItem(indexKey(owner, datasetId)) ?? "null"); if (Array.isArray(raw)) { const valid = raw.filter(d => typeof d?.id === "string" && typeof d?.name === "string"); if (valid.length) return valid; } } catch { /* legacy default */ }
  return [{ id: "default", name: "My dashboard", createdAt: 0, updatedAt: 0 }];
}
export function createStudioDashboard(owner: string, datasetId: string, name: string) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Enter a dashboard name.");
  const created = { id: newTileId(), name: trimmed.slice(0, 100), createdAt: Date.now(), updatedAt: Date.now() };
  const dashboards = [...listStudioDashboards(owner, datasetId), created];
  localStorage.setItem(indexKey(owner, datasetId), JSON.stringify(dashboards));
  return created;
}
export function loadDashboardTiles(owner: string, datasetId: string, dashboardId: string) {
  // Load using the definition's dataset, not the storage suffix.
  const scoped = scope(datasetId, dashboardId);
  if (dashboardId === "default") return loadTiles(owner, datasetId);
  try { const raw = localStorage.getItem(`spaceforge-studio:${encodeURIComponent(owner)}:${scoped}`); if (!raw) return []; const list: unknown = JSON.parse(raw); return Array.isArray(list) ? list.flatMap(t => { const parsed = visualSchema.safeParse(t); return parsed.success ? [parsed.data] : []; }) : []; } catch { return []; }
}
export function saveDashboardTiles(owner: string, datasetId: string, dashboardId: string, tiles: StudioTile[]) {
  const dashboards = listStudioDashboards(owner, datasetId).map(d => d.id === dashboardId ? { ...d, updatedAt: Date.now() } : d);
  localStorage.setItem(indexKey(owner, datasetId), JSON.stringify(dashboards));
  saveTiles(owner, scope(datasetId, dashboardId), tiles.map(t => ({ ...t, datasetId: t.datasetId ?? datasetId })));
}
/** Dashboards kept in this browser for an account: named ones plus each dataset's default once it holds a visual. */
export function countStudioDashboards(owner: string, datasetIds: string[]): number {
  return datasetIds.reduce((total, id) => total + listStudioDashboards(owner, id).filter(d => d.id !== "default" || loadTiles(owner, id).length > 0).length, 0);
}
