import { expect, test } from "bun:test";
import { WORKSPACE_NAV, HOME_PATH, isHiddenLocation, activeWorkspaceDestination } from "../src/components/workspace/navigation";
import { DATA_PANEL_IDS, dataPanelIds } from "../src/components/workspace/dataNavigation";

test("sidebar shows exactly Home, Data, Dashboards, Ask, Insights, Settings", () => {
  expect(WORKSPACE_NAV.map(i => i.label)).toEqual(["Home", "Data", "Dashboards", "Ask", "Insights", "Settings"]);
  expect(WORKSPACE_NAV[0].to).toBe(HOME_PATH);
});

test("no sidebar item points at a hidden destination, and each highlights itself", () => {
  for (const item of WORKSPACE_NAV) {
    const [path, query] = item.to.split("?");
    const tab = new URLSearchParams(query ?? "").get("tab");
    expect(isHiddenLocation(path, tab)).toBe(false);
    expect(activeWorkspaceDestination(path, tab)).toBe(item.label);
  }
});

test("hidden features redirect: connectors, events, Indian Intel, AI Data Scientist, hypothesis, Master Dashboard, Full Narrative, Anomaly Watch, Decision Intelligence", () => {
  for (const tab of ["live_connectors", "ibi_churn", "ibi_inventory", "ibi_revenue", "ibi_segments", "ibi_sales", "ai_scientist", "hypothesis", "master_dashboard", "narrative_full", "anomaly_watch", "decision_intel"]) {
    expect(isHiddenLocation("/data-agent", tab)).toBe(true);
    expect(DATA_PANEL_IDS).not.toContain(tab);
  }
  for (const path of ["/leaderboard", "/app/events", "/app/events/explorer/abc", "/app/events/settings/", "/explore", "/dashboards", "/decisions", "/analytics/anomalies", "/analytics/recommendations", "/analytics/forecast", "/analytics/ceo"]) {
    expect(isHiddenLocation(path, null)).toBe(true);
  }
});

test("shared links, public pages and the six sections are never redirected", () => {
  for (const path of ["/shared/abc123", "/", "/pricing", "/auth", "/overview", "/studio", "/billing", "/analytics"]) {
    expect(isHiddenLocation(path, null)).toBe(false);
  }
  for (const tab of ["upload", "preview", "chat", "analyze", "visualize", "report"]) expect(isHiddenLocation("/data-agent", tab)).toBe(false);
});

test("admins can open every hidden destination; everyone else is still redirected", () => {
  for (const [path, tab] of [["/explore", null], ["/app/events/explorer/abc", null], ["/decisions", null], ["/data-agent", "live_connectors"], ["/data-agent", "ibi_churn"], ["/analytics/ceo", null]] as const) {
    expect(isHiddenLocation(path, tab, true)).toBe(false);
    expect(isHiddenLocation(path, tab, false)).toBe(true);
    expect(isHiddenLocation(path, tab)).toBe(true);
  }
  expect(dataPanelIds(true)).toContain("live_connectors");
  expect(dataPanelIds(false)).not.toContain("live_connectors");
});
