import { Home, Database, MessageSquare, Lightbulb, LayoutGrid, Settings, Compass, FileBarChart, GitBranch, Activity, Plug, BookOpen, CreditCard } from "lucide-react";

// Home is where every hidden destination redirects.
export const HOME_PATH = "/overview";

// The only primary destinations shown in the workspace sidebar.
export const WORKSPACE_NAV = [
  { label: "Home", shortLabel: "Home", to: HOME_PATH, icon: Home },
  { label: "Data", shortLabel: "Data", to: "/data-agent?tab=upload", icon: Database },
  { label: "Dashboards", shortLabel: "Dashboards", to: "/studio", icon: LayoutGrid },
  { label: "Ask", shortLabel: "Ask", to: "/data-agent?tab=chat", icon: MessageSquare },
  { label: "Insights", shortLabel: "Insights", to: "/analytics", icon: Lightbulb },
  { label: "Settings", shortLabel: "Settings", to: "/billing", icon: Settings },
];

// Hidden destinations: their pages stay in the codebase, but every visit redirects to Home.
export const HIDDEN_ROUTE_PREFIXES = ["/explore", "/dashboards", "/decisions", "/app/events", "/leaderboard"];
export const HIDDEN_DATA_TABS = [
  "live_connectors", "ai_scientist", "hypothesis", "master_dashboard", "narrative_full", "anomaly_watch", "decision_intel",
  "ibi_churn", "ibi_inventory", "ibi_revenue", "ibi_segments", "ibi_sales",
  // Older AI-only screens: every AI feature now runs through Ask and Insights.
  "predict", "nlp_engine", "forecast_chat",
];
// Insights is one page now; the older module screens called AI on their own and stay hidden.
export const HIDDEN_ANALYTICS_MODULES = ["overview", "kpis", "insights", "trends", "forecast", "anomalies", "segments", "compare", "recommendations", "ceo"];

// Extra sidebar links shown only to admin accounts (the server decides who is one).
export const ADMIN_NAV = [
  { label: "Data Explorer", to: "/explore", icon: Compass },
  { label: "Dashboards & Reports", to: "/dashboards", icon: FileBarChart },
  { label: "Decisions", to: "/decisions", icon: GitBranch },
  { label: "Events", to: "/app/events", icon: Activity },
  { label: "Connectors", to: "/data-agent?tab=live_connectors", icon: Plug },
  { label: "Help", to: "/docs", icon: BookOpen },
  { label: "Plans", to: "/pricing", icon: CreditCard },
];

/** Hidden destinations redirect to Home for everyone except admins. */
export function isHiddenLocation(path: string, tab: string | null, isAdmin = false) {
  if (isAdmin) return false;
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (HIDDEN_ROUTE_PREFIXES.some(p => clean === p || clean.startsWith(`${p}/`))) return true;
  if (clean === "/data-agent") return Boolean(tab && HIDDEN_DATA_TABS.includes(tab));
  if (clean.startsWith("/analytics/")) return HIDDEN_ANALYTICS_MODULES.includes(clean.split("/")[2]);
  return false;
}

export function isWorkspacePath(path: string) {
  return ["/overview", "/explore", "/studio", "/data-agent", "/analytics", "/decisions", "/dashboards", "/app/events", "/billing"].some(p => path === p || path.startsWith(`${p}/`));
}

export function activeWorkspaceDestination(path: string, tab: string | null) {
  if (path.startsWith("/analytics")) return "Insights";
  if (path === "/data-agent") {
    if (!tab || ["upload", "preview", "history", "system_status"].includes(tab)) return "Data";
    if (["chat", "nlp_engine", "forecast_chat"].includes(tab)) return "Ask";
    if (["analyze", "predict"].includes(tab)) return "Insights";
    return "Dashboards";
  }
  return WORKSPACE_NAV.find(item => path === item.to.split("?")[0] || path.startsWith(`${item.to.split("?")[0]}/`))?.label;
}
