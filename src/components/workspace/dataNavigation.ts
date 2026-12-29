import { HIDDEN_DATA_TABS } from "./navigation";
import { Upload, Plug, Table, BarChart3, MessageSquare, Activity, Brain, FlaskConical, Search, FileText, Target, TrendingUp, Users, Package, TrendingDown, LayoutDashboard, Grid3X3, PieChart, FileBarChart, History, ServerCog } from "lucide-react";
// Every panel that exists in the code, including hidden ones.
export const ALL_DATA_NAV_GROUPS = [
  {
    label: "DATA",
    items: [
      { value: "upload", label: "Upload", icon: Upload, tier: "free" as const },
      { value: "live_connectors", label: "Live Connectors", icon: Plug, tier: "free" as const },
      { value: "preview", label: "Preview", icon: Table, requiresData: true, tier: "free" as const },
    ],
  },
  {
    label: "ANALYZE",
    items: [
      { value: "analyze", label: "Statistics", icon: BarChart3, requiresData: true, tier: "free" as const },
      { value: "chat", label: "Chat with Data", icon: MessageSquare, requiresData: true, tier: "free" as const },
      { value: "predict", label: "Predict", icon: Activity, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "ai_scientist", label: "AI Scientist", icon: Brain, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "hypothesis", label: "Hypothesis", icon: FlaskConical, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "nlp_engine", label: "NLP Engine", icon: Search, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "narrative_full", label: "Full Narrative", icon: FileText, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "anomaly_watch", label: "Anomaly Watch", icon: Activity, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "decision_intel", label: "Decisions", icon: Target, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "forecast_chat", label: "Forecast", icon: TrendingUp, requiresData: true, tier: "free" as const, advanced: true, },
    ],
  },
  {
    label: "INDIAN INTEL",
    items: [
      { value: "ibi_churn", label: "Churn Predictor", icon: Users, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "ibi_inventory", label: "Inventory Optimizer", icon: Package, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "ibi_revenue", label: "Revenue Drop", icon: TrendingDown, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "ibi_segments", label: "Segmentation", icon: Target, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "ibi_sales", label: "Sales Performance", icon: BarChart3, requiresData: true, tier: "free" as const, advanced: true, },
    ],
  },
  {
    label: "VISUALIZE",
    items: [
      { value: "master_dashboard", label: "Dashboard", icon: LayoutDashboard, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "power_bi", label: "Power BI", icon: Grid3X3, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "kpi_cards", label: "KPI Cards", icon: TrendingUp, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "visualize", label: "Charts", icon: PieChart, requiresData: true, tier: "free" as const },
    ],
  },
  {
    label: "EXPORT",
    items: [
      { value: "stakeholder_report", label: "Stakeholder Report", icon: FileBarChart, requiresData: true, tier: "free" as const, advanced: true, },
      { value: "report", label: "Full Report", icon: FileText, requiresData: true, tier: "free" as const },
      { value: "history", label: "History", icon: History, requiresData: false, tier: "free" as const, advanced: true, },
      { value: "system_status", label: "System Status", icon: ServerCog, requiresData: false, tier: "free" as const, advanced: true, },
    ],
  },
];

// One panel definition for desktop, mobile and direct URLs: hidden panels are left out.
export const DATA_NAV_GROUPS = ALL_DATA_NAV_GROUPS
  .map(g => ({ ...g, items: g.items.filter(i => !HIDDEN_DATA_TABS.includes(i.value)) }))
  .filter(g => g.items.length > 0);

export const DATA_PANEL_IDS = DATA_NAV_GROUPS.flatMap(g => g.items.map(i => i.value));

/** Admins get every panel, including the hidden ones; everyone else gets the visible set. */
export const dataNavGroups = (isAdmin: boolean) => (isAdmin ? ALL_DATA_NAV_GROUPS : DATA_NAV_GROUPS);
export const dataPanelIds = (isAdmin: boolean) => (isAdmin ? ALL_DATA_NAV_GROUPS.flatMap(g => g.items.map(i => i.value)) : DATA_PANEL_IDS);
