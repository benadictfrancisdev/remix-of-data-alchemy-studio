import type { FactKind } from "@/lib/insightFacts";

export interface BriefConfig {
  title: string; intro: string;
  /** "explain" words up to five calculated results; "report" writes a sectioned report. */
  mode: "explain" | "report";
  /** Which calculated results this screen is about; all of them when left out. */
  kinds?: FactKind[];
  button: string;
  /** Show the suggested next step first, for screens about what to do. */
  actionFirst?: boolean;
}

const all: FactKind[] = ["change", "top", "bottom", "outliers", "missing", "total"];
/** The older Data tools, each now a view over browser-calculated results that AI may word. */
export const BRIEFS: Record<string, BriefConfig> = {
  ai_scientist: { title: "AI Scientist", intro: "Everything that stands out in this data, calculated from all rows.", mode: "explain", kinds: all, button: "Explain with AI" },
  narrative_full: { title: "Full Narrative", intro: "A written account of this data. Every figure in it is calculated from your rows.", mode: "report", button: "Write the narrative" },
  stakeholder_report: { title: "Stakeholder Report", intro: "A short report you can copy and share. Every figure in it is calculated from your rows.", mode: "report", button: "Write the report" },
  anomaly_watch: { title: "Anomaly Watch", intro: "Unusual values, missing values and sudden changes found in this data.", mode: "explain", kinds: ["outliers", "missing", "change"], button: "Explain with AI" },
  decision_intel: { title: "Decisions", intro: "What the calculated results suggest you look at next.", mode: "explain", kinds: all, button: "Suggest next steps", actionFirst: true },
  ibi_churn: { title: "Churn Predictor", intro: "Weakest categories and recent declines — where customers may be slipping away.", mode: "explain", kinds: ["bottom", "change"], button: "Explain with AI", actionFirst: true },
  ibi_inventory: { title: "Inventory Optimizer", intro: "Totals, strongest and weakest categories and unusual quantities in this data.", mode: "explain", kinds: ["total", "top", "bottom", "outliers"], button: "Explain with AI", actionFirst: true },
  ibi_revenue: { title: "Revenue Drop", intro: "The latest period compared with the one before, and the weakest categories.", mode: "explain", kinds: ["change", "bottom", "total"], button: "Explain with AI" },
  ibi_segments: { title: "Segmentation", intro: "Your strongest and weakest groups in each category.", mode: "explain", kinds: ["top", "bottom"], button: "Explain with AI" },
  ibi_sales: { title: "Sales Performance", intro: "Totals with the best and worst performers in each category.", mode: "explain", kinds: ["total", "top", "bottom"], button: "Explain with AI" },
};
