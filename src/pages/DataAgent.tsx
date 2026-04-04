import { useState, useEffect, lazy, Suspense, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import Navbar from "@/components/Navbar";
import DataUpload from "@/components/data-agent/DataUpload";
import DataPreview from "@/components/data-agent/DataPreview";
import AutoInsightGenerator from "@/components/data-agent/AutoInsightGenerator";
import FeatureGate from "@/components/data-agent/FeatureGate";
import { MobileBottomNav, ResponsiveSidebar, ResponsiveContainer } from "@/components/layout";
import { CollaborationProvider, JoinCollaborationDialog } from "@/components/data-agent/collaboration";
import { DashboardSkeleton } from "@/components/data-agent/skeletons";
import { cn } from "@/lib/utils";
import { detectColumnTypes } from "@/lib/statisticsEngine";
import { useRollback } from "@/hooks/useRollback";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  Upload, Table, BarChart3, MessageSquare, PieChart, Loader2,
  FileText, Activity, TrendingUp, LayoutDashboard, Zap, Radio,
  Layers, Link2, Brain, FlaskConical, FileBarChart, Sparkles,
  GitBranch, Shield, Rocket, HeartPulse, ShieldAlert, Target,
  Play, Briefcase, Beaker, Wrench, Trophy, BookOpen,
  Database as DatabaseIcon, Building2, Calendar, Wand2, Users,
  CalendarDays, Bot, Wallet, Workflow, MemoryStick, Scan,
  TestTubes, Eye, MonitorCheck, Cpu, Search, Network, Terminal,
  RotateCcw, Split, ClipboardCheck, Bell, Radar, Crown,
} from "lucide-react";

// ─── Lazy imports (kept, all features still exist) ───
const AnalysisPanel = lazy(() => import("@/components/data-agent/AnalysisPanel"));
const DataChat = lazy(() => import("@/components/data-agent/DataChat"));
const VisualizationDashboard = lazy(() => import("@/components/data-agent/VisualizationDashboard"));
const ReportGenerator = lazy(() => import("@/components/data-agent/ReportGenerator"));
const NaturalLanguageEngine = lazy(() => import("@/components/data-agent/NaturalLanguageEngine"));
const PredictiveAnalytics = lazy(() => import("@/components/data-agent/PredictiveAnalytics"));
const AutoDashboard = lazy(() => import("@/components/data-agent/AutoDashboard"));
const RealTimeStream = lazy(() => import("@/components/data-agent/RealTimeStream"));
const PowerBIDashboard = lazy(() => import("@/components/data-agent/PowerBIDashboard"));
const WorkflowBuilder = lazy(() => import("@/components/data-agent/WorkflowBuilder"));
const MLWorkbench = lazy(() => import("@/components/data-agent/ml").then(m => ({ default: m.MLWorkbench })));
const HypothesisTestingPanel = lazy(() => import("@/components/data-agent/HypothesisTestingPanel"));
const StakeholderReport = lazy(() => import("@/components/data-agent/StakeholderReport"));
const MultiDatasetComparison = lazy(() => import("@/components/data-agent/MultiDatasetComparison"));
const PIIGovernanceScanner = lazy(() => import("@/components/data-agent/PIIGovernanceScanner"));
const ScheduledReportsPanel = lazy(() => import("@/components/data-agent/ScheduledReportsPanel"));
const TeamCollaborationHub = lazy(() => import("@/components/data-agent/TeamCollaborationHub"));
const PredictiveCausalModeling = lazy(() => import("@/components/data-agent/autonomous/PredictiveCausalModeling"));
const ExecutiveNarrativeGenerator = lazy(() => import("@/components/data-agent/autonomous/ExecutiveNarrativeGenerator"));
const BusinessHealthDashboard = lazy(() => import("@/components/data-agent/founder/BusinessHealthDashboard"));
const RiskEngine = lazy(() => import("@/components/data-agent/founder/RiskEngine"));
const ActionRecommendationEngine = lazy(() => import("@/components/data-agent/founder/ActionRecommendationEngine"));
const ScenarioSimulation = lazy(() => import("@/components/data-agent/founder/ScenarioSimulation"));
const InvestorReport = lazy(() => import("@/components/data-agent/founder/InvestorReport"));
const HypothesisBuilder = lazy(() => import("@/components/data-agent/scientist/HypothesisBuilder"));
const ExperimentDesign = lazy(() => import("@/components/data-agent/scientist/ExperimentDesign"));
const FeatureEngineering = lazy(() => import("@/components/data-agent/scientist/FeatureEngineering"));
const ModelArena = lazy(() => import("@/components/data-agent/scientist/ModelArena"));
const ResearchPaperGenerator = lazy(() => import("@/components/data-agent/scientist/ResearchPaperGenerator"));
const SQLForge = lazy(() => import("@/components/data-agent/SQLForge"));
const TimeIntelligenceEngine = lazy(() => import("@/components/data-agent/TimeIntelligenceEngine"));
const SmartImputation = lazy(() => import("@/components/data-agent/SmartImputation"));
const BehavioralSegmentation = lazy(() => import("@/components/data-agent/BehavioralSegmentation"));
const CalendarTableGenerator = lazy(() => import("@/components/data-agent/CalendarTableGenerator"));
const KPIComparisonCards = lazy(() => import("@/components/data-agent/KPIComparisonCards"));
const ADAAgentManager = lazy(() => import("@/components/data-agent/ADAAgentManager"));
const PaymentHistory = lazy(() => import("@/components/data-agent/PaymentHistory"));
const DecisionIntelligence = lazy(() => import("@/components/data-agent/DecisionIntelligence"));
const AutoMLForecasting = lazy(() => import("@/components/data-agent/AutoMLForecasting"));
const WorkflowOrchestrator = lazy(() => import("@/components/data-agent/WorkflowOrchestrator"));
const MemoryContextPanel = lazy(() => import("@/components/data-agent/MemoryContextPanel"));
const AutoIngestPanel = lazy(() => import("@/components/data-agent/AutoIngestPanel"));
const AutoNarrativeEngine = lazy(() => import("@/components/data-agent/AutoNarrativeEngine"));
const AutoExperimentEngine = lazy(() => import("@/components/data-agent/AutoExperimentEngine"));
const CausalDiscoveryAgent = lazy(() => import("@/components/data-agent/CausalDiscoveryAgent"));
const ProactiveAnomalyWatch = lazy(() => import("@/components/data-agent/ProactiveAnomalyWatch"));
const AutonomousPipeline = lazy(() => import("@/components/data-agent/AutonomousPipeline"));
const DataLayerMonitor = lazy(() => import("@/components/data-agent/DataLayerMonitor"));
const ABTestingPanel = lazy(() => import("@/components/data-agent/ABTestingPanel"));
const CohortAnalysisPanel = lazy(() => import("@/components/data-agent/CohortAnalysisPanel"));
const DataAnalyticsTestingPanel = lazy(() => import("@/components/data-agent/DataAnalyticsTestingPanel"));
const UnifiedResultsView = lazy(() => import("@/components/data-agent/UnifiedResultsView"));
const SegmentDiscoveryAgent = lazy(() => import("@/components/data-agent/SegmentDiscoveryAgent"));
const RootCauseAgent = lazy(() => import("@/components/data-agent/RootCauseAgent"));
const KPIIntelligenceLayer = lazy(() => import("@/components/data-agent/KPIIntelligenceLayer"));
const MasterDashboard = lazy(() => import("@/components/data-agent/MasterDashboard"));
const AutoReportEngine = lazy(() => import("@/components/data-agent/AutoReportEngine"));
const RollbackPanel = lazy(() => import("@/components/data-agent/RollbackPanel"));
const InsightInbox = lazy(() => import("@/components/data-agent/InsightInbox"));
const AIDataScientist = lazy(() => import("@/components/data-agent/AIDataScientist"));
const ForgeAutopilot = lazy(() => import("@/components/data-agent/ForgeAutopilot"));
const CEOMode = lazy(() => import("@/components/data-agent/CEOMode"));

export interface DatasetState {
  id?: string;
  name: string;
  rawData: Record<string, unknown>[];
  cleanedData?: Record<string, unknown>[];
  columns: string[];
  status: string;
}

// ─── SIMPLIFIED NAVIGATION: 4 groups, progressive disclosure ───
// tier: "free" | "starter" | "pro" | "team"  — items above user's plan show lock icon
const getNavGroups = () => [
  {
    label: "DATA",
    items: [
      { value: "upload", label: "Upload", icon: Upload, tier: "free" },
      { value: "connect", label: "Connect", icon: Link2, tier: "free" },
      { value: "preview", label: "Preview", icon: Table, requiresData: true, tier: "free" },
      { value: "multi_join", label: "Multi Join", icon: Link2, requiresData: true, tier: "starter" },
    ],
  },
  {
    label: "ANALYZE",
    items: [
      // Free
      { value: "autonomous_run", label: "Auto-Analyze", icon: Cpu, requiresData: true, tier: "free" },
      { value: "ai_scientist", label: "AI Scientist", icon: Sparkles, requiresData: true, tier: "free" },
      { value: "analyze", label: "Statistics", icon: BarChart3, requiresData: true, tier: "free" },
      { value: "chat", label: "Chat with Data", icon: MessageSquare, requiresData: true, tier: "free" },
      // Starter
      { value: "nlp", label: "NLP Engine", icon: Zap, requiresData: true, tier: "starter" },
      { value: "predict", label: "Predict", icon: Activity, requiresData: true, tier: "starter" },
      { value: "hypothesis", label: "Hypothesis", icon: FlaskConical, requiresData: true, tier: "starter" },
      // Pro — collapsed by default
      { value: "ml", label: "ML Workbench", icon: Brain, requiresData: true, tier: "pro", advanced: true },
      { value: "causal", label: "Causal Model", icon: GitBranch, requiresData: true, tier: "pro", advanced: true },
      { value: "ceo_mode", label: "CEO Mode", icon: Crown, requiresData: true, tier: "pro", advanced: true },
      { value: "forge_autopilot", label: "Autopilot", icon: Radar, requiresData: true, tier: "pro", advanced: true },
    ],
  },
  {
    label: "VISUALIZE",
    items: [
      { value: "master_dashboard", label: "Dashboard", icon: LayoutDashboard, requiresData: true, tier: "free" },
      { value: "visualize", label: "Charts", icon: PieChart, requiresData: true, tier: "free" },
      { value: "kpi_cards", label: "KPI Cards", icon: Sparkles, requiresData: true, tier: "free" },
      // Starter
      { value: "powerbi", label: "Power BI", icon: Layers, requiresData: true, tier: "starter" },
      { value: "dashboard", label: "Auto Dashboard", icon: LayoutDashboard, requiresData: true, tier: "starter" },
      // Pro
      { value: "stream", label: "Live Stream", icon: Radio, requiresData: true, tier: "pro", advanced: true },
    ],
  },
  {
    label: "EXPORT",
    items: [
      { value: "report", label: "Report", icon: FileText, requiresData: true, tier: "free" },
      { value: "auto_report", label: "Auto Report", icon: FileText, requiresData: true, tier: "starter" },
      { value: "stakeholder", label: "Stakeholder", icon: FileBarChart, requiresData: true, tier: "starter" },
      { value: "payments", label: "Payments", icon: Wallet, tier: "free" },
    ],
  },
];

const getPageDescription = (tab: string) => {
  const descriptions: Record<string, string> = {
    upload: "Upload your data files to get started",
    connect: "Connect to external data sources",
    preview: "Preview and clean your dataset",
    multi_join: "Join multiple datasets together",
    nlp: "Query your data using natural language",
    powerbi: "Build interactive dashboards",
    stream: "Monitor real-time data streams",
    visualize: "Create custom visualizations",
    dashboard: "Auto-generate insights dashboard",
    ml: "Train and deploy ML models",
    predict: "Generate predictive analytics",
    analyze: "Deep dive into your data",
    hypothesis: "Validate assumptions with statistical tests",
    causal: "Discover causal relationships",
    narrative: "Generate executive narratives",
    stakeholder: "Executive summaries for stakeholders",
    report: "Generate and export reports",
    chat: "Chat with your data",
    biz_health: "Auto-calculate CAC, LTV, churn, burn rate",
    risk: "Identify risks and declining retention",
    actions: "Data-driven strategic recommendations",
    simulate: "What-if scenario simulation",
    investor: "One-click investor report",
    autonomous_run: "AI runs all agents — zero prompts, full intelligence",
    master_dashboard: "Unified dashboard with KPIs, charts, and recommendations",
    auto_report: "One-click structured report",
    ai_scientist: "Ask in plain English to analyze, predict, and forecast",
    forge_autopilot: "Continuous AI analyst — monitors and recommends",
    ceo_mode: "Full executive intelligence briefing",
    kpi_cards: "KPI delta cards with business narratives",
    payments: "Manage payments and subscriptions",
  };
  return descriptions[tab] || "";
};

const DataAgent = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const [dataset, setDataset] = useState<DatasetState | null>(null);
  const [activeTab, setActiveTab] = useState("upload");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pipelineResults, setPipelineResults] = useState<any>(null);
  const rollback = useRollback();
  const roomFromUrl = searchParams.get("room");

  useEffect(() => {
    if (roomFromUrl && user) {
      const timer = setTimeout(() => {
        try {
          const event = new CustomEvent("join-collaboration-room", { detail: { roomId: roomFromUrl, datasetName: dataset?.name } });
          window.dispatchEvent(event);
        } catch {}
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [roomFromUrl, user, dataset?.name]);

  useEffect(() => {
    const isDemoMode = searchParams.get("demo") === "true";
    if (isDemoMode) return;
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate, searchParams]);

  const handleDataLoaded = (data: DatasetState) => {
    if (dataset) {
      rollback.createSnapshot(`Before loading ${data.name}`, "dataset", dataset, "Auto-saved before new dataset load");
    }
    setDataset(data);
    setActiveTab("autonomous_run");
    try {
      sessionStorage.setItem("spacebot-data-context", JSON.stringify({
        datasetName: data.name,
        rowCount: data.rawData.length,
        columnCount: data.columns.length,
        columns: data.columns.slice(0, 20),
        sampleRow: data.rawData[0] ?? {},
      }));
    } catch { /* ignore */ }
  };

  const handlePipelineComplete = useCallback((results: any) => {
    setPipelineResults(results);
  }, []);

  const handleDataCleaned = (cleanedData: Record<string, unknown>[]) => {
    if (dataset) {
      const prevData = dataset.cleanedData || dataset.rawData;
      rollback.pushAction({
        type: "clean",
        label: `Cleaned ${dataset.name}`,
        category: "data",
        undoFn: () => setDataset(d => d ? { ...d, cleanedData: prevData === dataset.rawData ? undefined : prevData, status: prevData === dataset.rawData ? "uploaded" : "cleaned" } : d),
        redoFn: () => setDataset(d => d ? { ...d, cleanedData, status: "cleaned" } : d),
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
    <CollaborationProvider>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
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
          >
            <JoinCollaborationDialog datasetName={dataset?.name} />
          </ResponsiveSidebar>

          <main 
            className={cn(
              "flex-1 min-h-0 overflow-y-auto transition-all duration-200",
              "pb-24 md:pb-6",
              sidebarCollapsed ? "md:ml-14" : "md:ml-56"
            )}
          >
            <ResponsiveContainer maxWidth="xl" className="py-4 sm:py-6">
              <div className="mb-4 sm:mb-6">
                <h1 className="text-lg sm:text-xl font-semibold text-foreground tracking-tight">
                  {navGroups.flatMap(g => g.items).find(t => t.value === activeTab)?.label || "Data Agent"}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  {getPageDescription(activeTab)}
                </p>
              </div>

              <div key={activeTab} className="animate-fade-in tab-content-enter">
                {/* ─── Autonomous Pipeline ─── */}
                {activeTab === "autonomous_run" && dataset && (
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                    <div className="space-y-4">
                      <AutonomousPipeline {...dataProps} onComplete={handlePipelineComplete} autoStart={true} />
                      {pipelineResults && <UnifiedResultsView results={pipelineResults} onNavigate={setActiveTab} />}
                    </div>
                  </Suspense></ErrorBoundary>
                )}

                {/* ─── Free tier ─── */}
                {activeTab === "upload" && <DataUpload onDataLoaded={handleDataLoaded} />}
                {activeTab === "connect" && (
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><WorkflowBuilder onDataLoaded={handleDataLoaded} /></Suspense></ErrorBoundary>
                )}
                {activeTab === "preview" && dataset && (
                  <>
                    <AutoInsightGenerator dataset={dataset} onNavigateToAnalyze={() => setActiveTab("analyze")} />
                    <DataPreview dataset={dataset} onDataCleaned={handleDataCleaned} />
                  </>
                )}
                {activeTab === "visualize" && (
                  <FeatureGate feature="Charts" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><VisualizationDashboard dataset={dataset} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "kpi_cards" && (
                  <FeatureGate feature="KPI Cards" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><KPIComparisonCards {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "chat" && (
                  <FeatureGate feature="Chat with Data" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><DataChat dataset={dataset} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "analyze" && (
                  <FeatureGate feature="Statistics" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><AnalysisPanel dataset={dataset} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "master_dashboard" && (
                  <FeatureGate feature="Dashboard" creditCost={0} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><MasterDashboard {...dataProps} pipelineResults={pipelineResults} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "report" && (
                  <FeatureGate feature="Report" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><ReportGenerator dataset={dataset} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "ai_scientist" && (
                  <FeatureGate feature="AI Scientist" creditCost={1} requiredPlan="free">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><AIDataScientist {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "payments" && (
                  <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><PaymentHistory /></Suspense></ErrorBoundary>
                )}

                {/* ─── Starter tier ─── */}
                {activeTab === "nlp" && (
                  <FeatureGate feature="NLP Engine" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><NaturalLanguageEngine {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "predict" && (
                  <FeatureGate feature="Predictive Analytics" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><PredictiveAnalytics {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "hypothesis" && (
                  <FeatureGate feature="Hypothesis Testing" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><HypothesisTestingPanel {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "powerbi" && (
                  <FeatureGate feature="Power BI Dashboard" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><PowerBIDashboard {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "dashboard" && (
                  <FeatureGate feature="Auto Dashboard" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><AutoDashboard {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "auto_report" && (
                  <FeatureGate feature="Auto Report" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><AutoReportEngine {...dataProps} pipelineResults={pipelineResults} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "stakeholder" && (
                  <FeatureGate feature="Stakeholder Report" creditCost={1} requiredPlan="standard">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><StakeholderReport data={dataProps.data} columns={dataProps.columns} datasetName={dataProps.datasetName} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "multi_join" && (
                  <FeatureGate feature="Multi Join" creditCost={1} requiredPlan="standard">
                    {dataset && (
                      <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}>
                        <MultiDatasetComparison 
                          primaryDataset={dataset} 
                          onJoinComplete={(joinedData, columns) => {
                            setDataset({
                              ...dataset,
                              name: `${dataset.name}_joined`,
                              rawData: joinedData,
                              cleanedData: joinedData,
                              columns,
                              status: "cleaned"
                            });
                            setActiveTab("preview");
                          }}
                        />
                      </Suspense></ErrorBoundary>
                    )}
                  </FeatureGate>
                )}

                {/* ─── Pro tier ─── */}
                {activeTab === "ml" && (
                  <FeatureGate feature="ML Workbench" creditCost={1} requiredPlan="pro">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><MLWorkbench {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "causal" && (
                  <FeatureGate feature="Causal Model" creditCost={1} requiredPlan="pro">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><PredictiveCausalModeling {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "stream" && (
                  <FeatureGate feature="Live Stream" creditCost={1} requiredPlan="pro">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><RealTimeStream {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "forge_autopilot" && (
                  <FeatureGate feature="Autopilot" creditCost={1} requiredPlan="pro">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><ForgeAutopilot {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
                {activeTab === "ceo_mode" && (
                  <FeatureGate feature="CEO Mode" creditCost={8} requiredPlan="pro">
                    {dataset && <ErrorBoundary><Suspense fallback={<DashboardSkeleton />}><CEOMode {...dataProps} /></Suspense></ErrorBoundary>}
                  </FeatureGate>
                )}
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
    </CollaborationProvider>
  );
};

export default DataAgent;
