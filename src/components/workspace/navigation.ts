import { LayoutDashboard, Database, MessageSquare, Target, PanelsTopLeft, Activity, CreditCard, TableProperties, LayoutGrid } from "lucide-react";

export const WORKSPACE_NAV = [
  { label: "Overview", shortLabel: "Overview", to: "/overview", icon: LayoutDashboard },
  { label: "Data", shortLabel: "Data", to: "/data-agent?tab=upload", icon: Database },
  { label: "Data Explorer", shortLabel: "Explore", to: "/explore", icon: TableProperties },
  { label: "Dashboard Studio", shortLabel: "Studio", to: "/studio", icon: LayoutGrid },
  { label: "Analyze", shortLabel: "Analyze", to: "/data-agent?tab=chat", icon: MessageSquare },
  { label: "Decisions", shortLabel: "Decisions", to: "/decisions", icon: Target },
  { label: "Dashboards & Reports", shortLabel: "Reports", to: "/dashboards", icon: PanelsTopLeft },
  { label: "Events", shortLabel: "Events", to: "/app/events", icon: Activity },
  { label: "Usage & Billing", shortLabel: "Billing", to: "/billing", icon: CreditCard },
];

export function isWorkspacePath(path: string) {
  return ["/overview", "/explore", "/studio", "/data-agent", "/analytics", "/decisions", "/dashboards", "/app/events", "/billing"].some(p => path === p || path.startsWith(`${p}/`));
}

export function activeWorkspaceDestination(path: string, tab: string | null) {
  if (path.startsWith("/analytics")) return "Analyze";
  if (path === "/data-agent") return !tab || ["upload", "preview", "live_connectors", "history", "system_status"].includes(tab) ? "Data" : ["report", "stakeholder_report", "power_bi", "master_dashboard"].includes(tab) ? "Dashboards & Reports" : "Analyze";
  return WORKSPACE_NAV.find(item => path === item.to.split("?")[0] || path.startsWith(`${item.to.split("?")[0]}/`))?.label;
}