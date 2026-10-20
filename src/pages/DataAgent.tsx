import { useState, useEffect, lazy, Suspense, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import Navbar from "@/components/Navbar";
import DataUpload from "@/components/data-agent/DataUpload";
import CognitiveModeSelector, { CognitiveMode } from "@/components/data-agent/CognitiveModeSelector";
import RoleOnboardingModal from "@/components/data-agent/RoleOnboardingModal";
import DataPreview from "@/components/data-agent/DataPreview";
import AutoInsightGenerator from "@/components/data-agent/AutoInsightGenerator";
import FeatureGate from "@/components/data-agent/FeatureGate";
import { MobileBottomNav, ResponsiveSidebar, ResponsiveContainer } from "@/components/layout";
import { DashboardSkeleton } from "@/components/data-agent/skeletons";
import { cn } from "@/lib/utils";
import { detectColumnTypes } from "@/lib/statisticsEngine";
import { useRollback } from "@/hooks/useRollback";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  Upload, Table, BarChart3, MessageSquare, PieChart, Loader2,
  FileText, Activity, LayoutDashboard, Cpu, FlaskConical, Brain,
  Search, Grid3X3, TrendingUp, FileBarChart, ServerCog, History, Plug,
  Users, Package, TrendingDown, Target, Trash2, Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ShareDashboardButton from "@/components/sharing/ShareDashboardButton";
import { UniversalShareButton } from "@/components/sharing/UniversalShareButton";
import { buildAnalyticsSnapshot } from "@/lib/buildShareSnapshot";
import ModelSelector from "@/components/data-agent/ModelSelector";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  listDatasets, saveDataset as libSaveDataset, setActiveDataset as libSetActive,
  removeDataset as libRemoveDataset, getActiveDataset, type StoredDataset,
  getEffectiveRows, getDatasetVersion,
} from "@/lib/datasetLibrary";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { createAnalysisContext, contextKey } from "@/lib/analysisContext";
import DatasetContextIndicator from "@/components/analytics/DatasetContextIndicator";

// ─── Lazy imports ───
const AnalysisPanel = lazy(() => import("@/components/data-agent/AnalysisPanel"));
const DataChat = lazy(() => import("@/components/data-agent/DataChat"));
const VisualizationDashboard = lazy(() => import("@/components/data-agent/VisualizationDashboard"));
const ReportGenerator = lazy(() => import("@/components/data-agent/ReportGenerator"));
const PredictiveAnalytics = lazy(() => import("@/components/data-agent/PredictiveAnalytics"));
const MasterDashboard = lazy(() => import("@/components/data-agent/MasterDashboard"));
const AutonomousPipeline = lazy(() => import("@/components/data-agent/AutonomousPipeline"));
const UnifiedResultsView = lazy(() => import("@/components/data-agent/UnifiedResultsView"));
const AIDataScientist = lazy(() => import("@/components/data-agent/AIDataScientist"));
const HypothesisTestingPanel = lazy(() => import("@/components/data-agent/HypothesisTestingPanel"));
const NaturalLanguageEngine = lazy(() => import("@/components/data-agent/NaturalLanguageEngine"));
const PowerBIDashboard = lazy(() => import("@/components/data-agent/PowerBIDashboard"));
const KPIComparisonCards = lazy(() => import("@/components/data-agent/KPIComparisonCards"));
const StakeholderReport = lazy(() => import("@/components/data-agent/StakeholderReport"));
const EdgeFunctionStatus = lazy(() => import("@/components/data-agent/EdgeFunctionStatus"));
const FeatureHistoryPanel = lazy(() => import("@/components/data-agent/FeatureHistoryPanel"));
const LiveConnectors = lazy(() => import("@/components/data-agent/LiveConnectors"));
const IndianBusinessIntelModule = lazy(() => import("@/components/data-agent/IndianBusinessIntelModule"));
const AutoNarrativeEngine = lazy(() => import("@/components/data-agent/AutoNarrativeEngine"));
const ProactiveAnomalyWatch = lazy(() => import("@/components/data-agent/ProactiveAnomalyWatch"));
const DecisionIntelligence = lazy(() => import("@/components/data-agent/DecisionIntelligence"));
const ForecastChatbot = lazy(() => import("@/components/data-agent/ForecastChatbot"));

export interface DatasetState {
  id?: string;
  name: string;
  rawData: Record<string, unknown>[];
  cleanedData?: Record<string, unknown>[];
  columns: string[];
  status: string;
  rowCount?: number | null;
}

// ─── NAVIGATION: 4 groups, 14 modules ───
const getNavGroups = () => [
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
      { value: "predict", label: "Predict", icon: Activity, requiresData: true, tier: "free" as const },
      { value: "ai_scientist", label: "AI Scientist", icon: Brain, requiresData: true, tier: "free" as const },
      { value: "hypothesis", label: "Hypothesis", icon: FlaskConical, requiresData: true, tier: "free" as const },
      { value: "nlp_engine", label: "NLP Engine", icon: Search, requiresData: true, tier: "free" as const },
      { value: "narrative_full", label: "Full Narrative", icon: FileText, requiresData: true, tier: "free" as const },
      { value: "anomaly_watch", label: "Anomaly Watch", icon: Activity, requiresData: true, tier: "free" as const },
      { value: "decision_intel", label: "Decisions", icon: Target, requiresData: true, tier: "free" as const },
      { value: "forecast_chat", label: "Forecast", icon: TrendingUp, requiresData: true, tier: "free" as const },
    ],
  },
  {
    label: "INDIAN INTEL",
    items: [
      { value: "ibi_churn", label: "Churn Predictor", icon: Users, requiresData: true, tier: "free" as const },
      { value: "ibi_inventory", label: "Inventory Optimizer", icon: Package, requiresData: true, tier: "free" as const },
      { value: "ibi_revenue", label: "Revenue Drop", icon: TrendingDown, requiresData: true, tier: "free" as const },
      { value: "ibi_segments", label: "Segmentation", icon: Target, requiresData: true, tier: "free" as const },
      { value: "ibi_sales", label: "Sales Performance", icon: BarChart3, requiresData: true, tier: "free" as const },
    ],
  },
  {
    label: "VISUALIZE",
    items: [
      { value: "master_dashboard", label: "Dashboard", icon: LayoutDashboard, requiresData: true, tier: "free" as const },
      { value: "power_bi", label: "Power BI", icon: Grid3X3, requiresData: true, tier: "free" as const },
      { value: "kpi_cards", label: "KPI Cards", icon: TrendingUp, requiresData: true, tier: "free" as const },
      { value: "visualize", label: "Charts", icon: PieChart, requiresData: true, tier: "free" as const },
    ],
  },
  {
    label: "EXPORT",
    items: [
      { value: "stakeholder_report", label: "Stakeholder Report", icon: FileBarChart, requiresData: true, tier: "free" as const },
      { value: "report", label: "Full Report", icon: FileText, requiresData: true, tier: "free" as const },
      { value: "history", label: "History", icon: History, requiresData: false, tier: "free" as const },
      { value: "system_status", label: "System Status", icon: ServerCog, requiresData: false, tier: "free" as const },
    ],
  },
];
const getPageDescription = (tab: string) => {
  const descriptions: Record<string, string> = {
    upload: "Upload your data files (CSV, Excel, JSON) to get started",
    live_connectors: "Connect Google Sheets, databases, Shopify, S3, REST APIs, and webhooks for live data sync",
    preview: "Preview, clean, and validate your dataset",
    analyze: "Deep statistical analysis of your data",
    chat: "Ask questions about your data in plain English",
    predict: "Generate predictions using AI-powered analysis",
    ai_scientist: "Conversational AI agent for advanced data science tasks",
    hypothesis: "Statistical hypothesis testing — t-test, correlation, p-values",
    nlp_engine: "Ask questions in natural language, get structured answers",
    narrative_full: "Executive narrative briefing with full what/why/where/when analysis",
    anomaly_watch: "Continuous anomaly monitoring across all numeric columns",
    decision_intel: "Prioritised actions with reasoning, ROI estimates, and risks",
    forecast_chat: "Conversational forecasting — ask about trends, peaks, and risks",
    master_dashboard: "Unified dashboard with KPIs, charts, and recommendations",
    power_bi: "Drag-and-drop dashboard builder with AI tiles",
    kpi_cards: "Auto-detected KPI comparison cards from your dataset",
    visualize: "Create custom charts and visualizations",
    stakeholder_report: "Generate executive stakeholder reports with AI",
    report: "Generate and export full analysis reports",
    history: "All your past AI runs — pinned, searchable, and per-account",
    system_status: "Live health checks and diagnostics for the AI edge function",
    ibi_churn: "Identify high-risk customers and the reasons they may leave",
    ibi_inventory: "AI-powered restock recommendations from your sales + stock data",
    ibi_revenue: "Diagnose revenue drops by region, product, and customer segment",
    ibi_segments: "Group customers into actionable segments — high value, at risk, frequent",
    ibi_sales: "Compare sales reps, regions, and products with AI recommendations",
  };
  return descriptions[tab] || "";
};

const DataAgent = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const [dataset, setDataset] = useState<DatasetState | null>(null);
  const [library, setLibrary] = useState<StoredDataset[]>([]);
  const [activeTab, setActiveTab] = useState("upload");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pipelineResults, setPipelineResults] = useState<any>(null);
  const [cognitiveMode, setCognitiveMode] = useState<CognitiveMode>(() => {
    if (typeof window === "undefined") return "analyst";
    return (localStorage.getItem("spaceforge-cognitive-mode") as CognitiveMode) || "analyst";
  });
  useEffect(() => {
    try { localStorage.setItem("spaceforge-cognitive-mode", cognitiveMode); } catch {}
  }, [cognitiveMode]);
  const rollback = useRollback();
  const activeSource = useActiveDataset();
  const analysisContext = useMemo(() => dataset ? createAnalysisContext({
    id: dataset.id, name: dataset.name, columns: dataset.columns,
    rows: dataset.cleanedData ?? dataset.rawData, rowCount: dataset.rowCount,
    state: dataset.cleanedData !== undefined ? "cleaned" : "raw",
  }) : null, [dataset]);

  useEffect(() => {
    const isDemoMode = searchParams.get("demo") === "true";
    if (isDemoMode) return;
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate, searchParams]);

  const refreshLibrary = useCallback(() => setLibrary(listDatasets()), []);

  // Subscribe to account-scoped dataset changes, including same-tab writes.
  useEffect(() => {
    setLibrary(activeSource.library);
    const active = activeSource.dataset;
    setPipelineResults(null);
    if (active) {
      setDataset({
        id: active.id,
        name: active.name,
        columns: active.columns,
        rawData: active.rows,
        cleanedData: active.cleanedRows,
        rowCount: active.rowCount,
        status: active.state === "cleaned" ? "cleaned" : "uploaded",
      });
      setActiveTab((t) => (t === "upload" ? "preview" : t));
    } else { setDataset(null); setActiveTab("upload"); }
  }, [activeSource]);

  const handleDataLoaded = (data: DatasetState) => {
    if (dataset) {
      rollback.createSnapshot(`Before loading ${data.name}`, "dataset", dataset, "Auto-saved before new dataset load");
    }
    let saved: StoredDataset;
    try {
      saved = libSaveDataset({
      id: data.id,
      name: data.name,
      columns: data.columns,
      rows: data.rawData,
      rowCount: data.rowCount,
      cleanedRows: data.cleanedData,
      });
    } catch {
      throw new Error("Couldn't keep this dataset in your browser. Remove an older dataset, then load it again. An existing cloud save is unchanged.");
    }
    setDataset({ ...data, id: saved.id, rawData: saved.rows, rowCount: saved.rowCount });
    setPipelineResults(null);
    setActiveTab("preview");
    refreshLibrary();
  };

  const handleSwitchDataset = (id: string) => {
    if (!id || id === dataset?.id) return;
    try { libSetActive(id); } catch (error) {
      toast.error(error instanceof Error ? error.message : "Switch failed"); return;
    }
    const next = listDatasets().find(d => d.id === id);
    if (next) {
      setDataset({
        id: next.id,
        name: next.name,
        columns: next.columns,
        rawData: next.rows,
        cleanedData: next.cleanedRows,
        rowCount: next.rowCount,
        status: next.state === "cleaned" ? "cleaned" : "uploaded",
      });
      setPipelineResults(null);
      setActiveTab("preview");
      toast.success(`Switched to ${next.name}`);
    }
  };

  const handleClearDataset = () => {
    if (!dataset) return;
    const removed = dataset.name;
    let fallback: StoredDataset | null;
    try { fallback = dataset.id ? libRemoveDataset(dataset.id) : null; }
    catch { toast.error("Couldn't remove this dataset. Try again."); return; }
    refreshLibrary();
    setPipelineResults(null);
    if (fallback) {
      setDataset({
        id: fallback.id,
        name: fallback.name,
        columns: fallback.columns,
        rawData: fallback.rows,
        cleanedData: fallback.cleanedRows,
        rowCount: fallback.rowCount,
        status: fallback.state === "cleaned" ? "cleaned" : "uploaded",
      });
      setActiveTab("preview");
      toast.success(`Removed ${removed}`, { description: `Switched to ${fallback.name}` });
    } else {
      setDataset(null);
      setActiveTab("upload");
      toast.success(`Removed ${removed}`);
    }
  };

  const handlePipelineComplete = useCallback((results: any) => {
    setPipelineResults(results);
  }, []);

  const handleDataCleaned = (cleanedData: Record<string, unknown>[]) => {
    if (dataset) {
      const prevData = dataset.cleanedData || dataset.rawData;
      const applyCleaning = (rows: Record<string, unknown>[] | undefined) => {
        if (getActiveDataset()?.id !== dataset.id) throw new Error("Select the original dataset before restoring its cleaning.");
        libSaveDataset({ id: dataset.id, name: dataset.name, columns: dataset.columns,
          rows: dataset.rawData, rowCount: dataset.rowCount, cleanedRows: rows });
      };
      applyCleaning(cleanedData);
      rollback.pushAction({
        type: "clean",
        label: `Cleaned ${dataset.name}`,
        category: "data",
        undoFn: () => applyCleaning(prevData === dataset.rawData ? undefined : prevData),
        redoFn: () => applyCleaning(cleanedData),
      });
      setDataset({ ...dataset, cleanedData, status: "cleaned" });
    }
  };

  const getColumnTypes = () => {
    if (!dataset) return {};
    return detectColumnTypes(dataset.cleanedData || dataset.rawData, dataset.columns) as Record<string, "numeric" | "categorical" | "date">;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  const isDemoMode = searchParams.get("demo") === "true";
  if (!user && !isDemoMode) return null;

  const navGroups = getNavGroups();

  const dataProps = {
    data: dataset?.cleanedData || dataset?.rawData || [],
    columns: dataset?.columns || [],
    columnTypes: getColumnTypes(),
    datasetName: dataset?.name || "",
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <RoleOnboardingModal />
      <Navbar />
      
      <div className="flex-1 flex min-h-0 pt-16">
        <ResponsiveSidebar
          navGroups={navGroups}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          hasData={!!dataset}
          datasetInfo={dataset ? {
            name: dataset.name,
            rowCount: dataset.rawData.length,
            columnCount: dataset.columns.length
          } : undefined}
          collapsed={sidebarCollapsed}
          onCollapsedChange={setSidebarCollapsed}
        />

        <main 
          data-share-root
          className={cn(
            "flex-1 min-h-0 overflow-y-auto transition-all duration-200",
            "pb-24 md:pb-6",
            sidebarCollapsed ? "md:ml-14" : "md:ml-56"
          )}
        >
          <ResponsiveContainer maxWidth="xl" className="py-4 sm:py-6">
            <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-lg sm:text-xl font-semibold text-foreground tracking-tight">
                  {navGroups.flatMap(g => g.items).find(t => t.value === activeTab)?.label || "Data Agent"}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {getPageDescription(activeTab)}
                </p>
              </div>

              {(library.length > 0 || dataset) && (
                <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
                  <ModelSelector />
                  <Database className="w-4 h-4 text-muted-foreground shrink-0" />
                  <Select
                    value={dataset?.id ?? ""}
                    onValueChange={handleSwitchDataset}
                  >
                    <SelectTrigger className="h-8 min-w-[120px] max-w-[200px] text-xs rounded-full">
                      <SelectValue placeholder="Select dataset" />
                    </SelectTrigger>
                    <SelectContent>
                      {library.map((d) => (
                        <SelectItem key={d.id} value={d.id} className="text-xs">
                          {d.name} <span className="text-muted-foreground ml-1">· {d.sampledRowCount.toLocaleString()} rows</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab("upload")}
                    className="h-8 px-2.5 text-xs rounded-full"
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Add
                  </Button>
                  {dataset && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearDataset}
                      className="h-8 px-2.5 text-xs rounded-full text-muted-foreground hover:text-destructive"
                      title="Remove current dataset"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                      Clear
                    </Button>
                  )}
                  {dataset && (
                    <ShareDashboardButton
                      title={`SpaceForge Analytics — ${dataset.name}`}
                      datasetName={dataset.name}
                      snapshot={buildAnalyticsSnapshot({
                        name: dataset.name,
                        columns: dataset.columns,
                        rows: dataset.cleanedData || dataset.rawData,
                      })}
                    />
                  )}
                  <UniversalShareButton floating={false} />
                </div>
              )}
            </div>

            {analysisContext && <DatasetContextIndicator context={analysisContext} />}
            <div key={`${activeTab}:${analysisContext ? contextKey(analysisContext) : "empty"}:${activeSource.owner}`} className="animate-fade-in tab-content-enter">
              {/* ─── Upload ─── */}
              {activeTab === "upload" && <DataUpload onDataLoaded={handleDataLoaded} />}

              {/* ─── Live Connectors ─── */}
              {activeTab === "live_connectors" && (
                <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                  <LiveConnectors onDataLoaded={handleDataLoaded} />
                </Suspense></ErrorBoundary>
              )}

              {/* ─── Preview ─── */}
              {activeTab === "preview" && dataset && (
                <>
                  <AutoInsightGenerator dataset={dataset} onNavigateToAnalyze={() => setActiveTab("analyze")} />
                  <DataPreview dataset={dataset} onDataCleaned={handleDataCleaned} />
                </>
              )}

              {/* Auto-Analyze Pipeline was removed to reduce AI/cloud cost. */}

              {/* ─── Statistics ─── */}
              {activeTab === "analyze" && dataset && (
                <FeatureGate feature="Statistics" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <AnalysisPanel dataset={dataset} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Chat with Data ─── */}
              {activeTab === "chat" && dataset && (
                <FeatureGate feature="Chat with Data" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <DataChat dataset={dataset} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Predict ─── */}
              {activeTab === "predict" && dataset && (
                <FeatureGate feature="Predictive Analytics" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <PredictiveAnalytics {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── AI Scientist ─── */}
              {activeTab === "ai_scientist" && dataset && (
                <FeatureGate feature="AI Scientist" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <AIDataScientist {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Hypothesis ─── */}
              {activeTab === "hypothesis" && dataset && (
                <FeatureGate feature="Hypothesis Testing" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <HypothesisTestingPanel {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── NLP Engine ─── */}
              {activeTab === "nlp_engine" && dataset && (
                <FeatureGate feature="NLP Engine" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <NaturalLanguageEngine {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Full Narrative ─── */}
              {activeTab === "narrative_full" && dataset && (
                <FeatureGate feature="Full Narrative" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <AutoNarrativeEngine {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Anomaly Watch ─── */}
              {activeTab === "anomaly_watch" && dataset && (
                <FeatureGate feature="Anomaly Watch" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <ProactiveAnomalyWatch {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Decision Intelligence ─── */}
              {activeTab === "decision_intel" && dataset && (
                <FeatureGate feature="Decisions" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <DecisionIntelligence {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Forecast Chatbot ─── */}
              {activeTab === "forecast_chat" && dataset && (
                <FeatureGate feature="Forecast" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <ForecastChatbot
                      forecastResult={pipelineResults?.predictiveModel || null}
                      datasetName={dataProps.datasetName}
                      targetColumn={dataProps.columns[0] || ""}
                      columns={dataProps.columns}
                      data={dataProps.data}
                    />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Dashboard ─── */}
              {activeTab === "master_dashboard" && dataset && (
                <FeatureGate feature="Dashboard" creditCost={0} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <MasterDashboard {...dataProps} pipelineResults={pipelineResults} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Power BI ─── */}
              {activeTab === "power_bi" && dataset && (
                <FeatureGate feature="Power BI Dashboard" creditCost={0} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <PowerBIDashboard {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── KPI Cards ─── */}
              {activeTab === "kpi_cards" && dataset && (
                <FeatureGate feature="KPI Cards" creditCost={0} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <KPIComparisonCards {...dataProps} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Charts ─── */}
              {activeTab === "visualize" && dataset && (
                <FeatureGate feature="Charts" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <VisualizationDashboard dataset={dataset} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Stakeholder Report ─── */}
              {activeTab === "stakeholder_report" && dataset && (
                <FeatureGate feature="Stakeholder Report" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <StakeholderReport data={dataProps.data} columns={dataProps.columns} datasetName={dataProps.datasetName} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── Full Report ─── */}
              {activeTab === "report" && dataset && (
                <FeatureGate feature="Report" creditCost={1} requiredPlan="free">
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <ReportGenerator dataset={dataset} />
                  </Suspense></ErrorBoundary>
                </FeatureGate>
              )}

              {/* ─── History (no data required) ─── */}
              {activeTab === "history" && (
                <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                  <FeatureHistoryPanel />
                </Suspense></ErrorBoundary>
              )}

              {/* ─── System Status (no data required) ─── */}
              {activeTab === "system_status" && (
                <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                  <EdgeFunctionStatus />
                </Suspense></ErrorBoundary>
              )}

              {/* ─── Indian Business Intelligence Modules ─── */}
              {activeTab.startsWith("ibi_") && dataset && (() => {
                const moduleMap: Record<string, "churn" | "inventory" | "revenue_drop" | "segmentation" | "sales_performance"> = {
                  ibi_churn: "churn",
                  ibi_inventory: "inventory",
                  ibi_revenue: "revenue_drop",
                  ibi_segments: "segmentation",
                  ibi_sales: "sales_performance",
                };
                const mod = moduleMap[activeTab];
                if (!mod) return null;
                return (
                  <FeatureGate feature={`Indian Intel: ${mod}`} creditCost={1} requiredPlan="free">
                    <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                      <IndianBusinessIntelModule
                        module={mod}
                        data={dataProps.data}
                        columns={dataProps.columns}
                        datasetName={dataProps.datasetName}
                      />
                    </Suspense></ErrorBoundary>
                  </FeatureGate>
                );
              })()}
            </div>
          </ResponsiveContainer>
        </main>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasData={!!dataset}
      />
    </div>
  );
};

export default DataAgent;
