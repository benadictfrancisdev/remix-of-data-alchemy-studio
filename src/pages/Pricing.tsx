import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Check, X, Zap, Star, Building2, FlaskConical, BarChart3, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import SpaceBackground from "@/components/SpaceBackground";
import { useRazorpay } from "@/hooks/useRazorpay";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

const plans = [
  {
    name: "Free",
    slug: "free",
    monthly: 0,
    annual: 0,
    datasets: "5",
    rows: "10,000",
    columns: "20",
    reports: "5/mo",
    credits: "50/mo",
    seats: "1",
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Standard",
    slug: "standard",
    monthly: 19.99,
    annual: 15.99,
    datasets: "10",
    rows: "50,000",
    columns: "40",
    reports: "25/mo",
    credits: "500/mo",
    seats: "1",
    cta: "Buy Now",
    popular: false,
  },
  {
    name: "Pro",
    slug: "pro",
    monthly: 49.99,
    annual: 39.99,
    datasets: "30",
    rows: "250,000",
    columns: "75",
    reports: "60/mo",
    credits: "1,500/mo",
    seats: "1",
    cta: "Buy Now",
    popular: true,
  },
  {
    name: "Team",
    slug: "team",
    monthly: 89.99,
    annual: 71.99,
    datasets: "60",
    rows: "500,000",
    columns: "100",
    reports: "150/mo",
    credits: "4,000/mo",
    seats: "2",
    cta: "Buy Now",
    popular: false,
  },
  {
    name: "Enterprise",
    slug: "enterprise",
    monthly: 0,
    annual: 0,
    datasets: "Unlimited",
    rows: "Unlimited",
    columns: "Unlimited",
    reports: "Unlimited",
    credits: "Unlimited",
    seats: "Unlimited",
    cta: "Contact Sales",
    popular: false,
  },
];

const topups = [
  { name: "Micro", slug: "micro", price: 10, credits: 100 },
  { name: "Power", slug: "power", price: 45, credits: 500 },
  { name: "Hyper", slug: "hyper", price: 160, credits: 2000 },
  { name: "Stellar", slug: "stellar", price: 700, credits: 10000 },
];

type FeatureRow = { feature: string; free: string; standard: string; pro: string; team: string; enterprise: string };

const analystFeatures: FeatureRow[] = [
  { feature: "NLP Engine", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Statistics", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Hypothesis", free: "—", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Predict", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "ML Workbench", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Causal Model", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Dashboard", free: "1", standard: "3", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Charts", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Auto Dashboard", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Live Stream", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Insight Engine", free: "5/mo", standard: "15/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Narratives", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Trust Layer", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "SQL Forge", free: "10q/mo", standard: "50q/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Stakeholder Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Full Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Chat Export", free: "5/mo", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
];

const scientistFeatures: FeatureRow[] = [
  { feature: "NLP Engine", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Statistics", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Hypothesis Builder", free: "—", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Experiment Design", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Feature Engineering", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Model Arena", free: "—", standard: "—", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "ML Workbench", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Hyperparameter Tuning", free: "—", standard: "—", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Causal Model", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Predict", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Research Paper Gen", free: "—", standard: "—", pro: "3/mo", team: "✓", enterprise: "✓" },
  { feature: "Trust Layer", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Narratives", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Insight Engine", free: "5/mo", standard: "15/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "SQL Forge", free: "10q/mo", standard: "50q/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Full Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
];

const founderFeatures: FeatureRow[] = [
  { feature: "Business KPIs", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Risk Engine", free: "—", standard: "Basic", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Action Recommendations", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Scenario Simulation", free: "—", standard: "—", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Investor Report", free: "—", standard: "—", pro: "3/mo", team: "✓", enterprise: "✓" },
  { feature: "NLP Engine", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Predict", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Dashboard", free: "1", standard: "3", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Insight Engine", free: "5/mo", standard: "15/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Narratives", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Trust Layer", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "SQL Forge", free: "10q/mo", standard: "50q/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Stakeholder Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Full Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
];

const organizationFeatures: FeatureRow[] = [
  { feature: "Business KPIs", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Risk Engine", free: "—", standard: "Basic", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Action Recommendations", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Scenario Simulation", free: "—", standard: "—", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Investor Report", free: "—", standard: "—", pro: "3/mo", team: "✓", enterprise: "✓" },
  { feature: "NLP Engine", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Statistics", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Hypothesis", free: "—", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Predict", free: "—", standard: "3/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "ML Workbench", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Causal Model", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Dashboard", free: "1", standard: "3", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Charts", free: "Basic", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Auto Dashboard", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Live Stream", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Insight Engine", free: "5/mo", standard: "15/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Narratives", free: "3/mo", standard: "10/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Trust Layer", free: "—", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "SQL Forge", free: "10q/mo", standard: "50q/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Stakeholder Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Full Report", free: "1/mo", standard: "5/mo", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Chat Export", free: "5/mo", standard: "✓", pro: "✓", team: "✓", enterprise: "✓" },
  { feature: "Team Collaboration", free: "—", standard: "—", pro: "—", team: "✓", enterprise: "✓" },
];

const CellValue = ({ value }: { value: string }) => {
  if (value === "✓") return <Check className="w-4 h-4 text-green-500 mx-auto" />;
  if (value === "—") return <X className="w-4 h-4 text-muted-foreground/40 mx-auto" />;
  return <span className="text-xs text-muted-foreground">{value}</span>;
};

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const { openCheckout, loading } = useRazorpay();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleBuy = (slug: string) => {
    if (slug === "free") {
      navigate(user ? "/data-agent" : "/auth");
      return;
    }
    if (slug === "enterprise") {
      window.open("mailto:contact@spaceforge.co?subject=Enterprise Plan Inquiry", "_blank");
      return;
    }
    if (!user) {
      navigate("/auth");
      return;
    }
    openCheckout(slug, isAnnual);
  };

  return (
    <div className="min-h-screen relative bg-background">
      <SpaceBackground />
      <Navbar />
      <div className="relative z-10 pt-28 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Choose Your <span className="text-primary">Plan</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Unlock the full power of SpaceForge with AI-driven analytics, unlimited dashboards, and cognitive intelligence.
            </p>
            {/* Annual toggle */}
            <div className="flex items-center justify-center gap-3">
              <span className={`text-sm font-medium ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
              <Switch checked={isAnnual} onCheckedChange={setIsAnnual} />
              <span className={`text-sm font-medium ${isAnnual ? "text-foreground" : "text-muted-foreground"}`}>Annual</span>
              {isAnnual && <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">Save 20%</Badge>}
            </div>
          </div>

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-16">
            {plans.map((plan) => (
              <Card
                key={plan.slug}
                className={`relative overflow-hidden transition-all duration-300 hover:scale-[1.02] ${
                  plan.popular
                    ? "border-2 border-primary shadow-[0_0_30px_rgba(26,111,244,0.3)] ring-1 ring-primary/20"
                    : "border-border/50"
                }`}
                style={{ background: "hsl(var(--glass-card-bg))", backdropFilter: "blur(12px)" }}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-primary text-primary-foreground text-xs font-semibold text-center py-1.5">
                    <Star className="w-3 h-3 inline mr-1" /> MOST POPULAR
                  </div>
                )}
                <CardHeader className={`pb-2 ${plan.popular ? "pt-10" : ""}`}>
                  <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
                  <div className="mt-2">
                    {plan.slug === "enterprise" ? (
                      <span className="text-2xl font-bold text-foreground">Custom</span>
                    ) : (
                      <>
                        <span className="text-3xl font-bold text-foreground">
                          ${isAnnual ? plan.annual : plan.monthly}
                        </span>
                        <span className="text-muted-foreground text-sm">/mo</span>
                      </>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Datasets</span><span className="text-foreground font-medium">{plan.datasets}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Rows</span><span className="text-foreground font-medium">{plan.rows}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Columns</span><span className="text-foreground font-medium">{plan.columns}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Reports</span><span className="text-foreground font-medium">{plan.reports}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">AI Credits</span><span className="text-foreground font-medium">{plan.credits}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Seats</span><span className="text-foreground font-medium">{plan.seats}</span></div>
                  </div>
                  <Button
                    className="w-full mt-4"
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handleBuy(plan.slug)}
                    disabled={loading}
                    style={plan.popular ? { boxShadow: "0 0 20px rgba(26,111,244,0.4)" } : {}}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Top-Up Credits */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-foreground text-center mb-2">Top-Up Credits</h2>
            <p className="text-muted-foreground text-center mb-8">Need more AI credits? Buy additional packs anytime.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {topups.map((t) => (
                <Card key={t.slug} className="border-border/50 hover:border-primary/50 transition-all" style={{ background: "hsl(var(--glass-card-bg))" }}>
                  <CardContent className="pt-6 text-center space-y-3">
                    <Zap className="w-8 h-8 text-primary mx-auto" />
                    <h3 className="font-bold text-foreground">{t.name}</h3>
                    <p className="text-2xl font-bold text-foreground">${t.price}</p>
                    <p className="text-sm text-muted-foreground">{t.credits.toLocaleString()} credits</p>
                    <Button variant="outline" className="w-full" onClick={() => user ? openCheckout(t.slug, false) : navigate("/auth")} disabled={loading}>
                      Buy Credits
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Cognitive Lens Feature Comparison */}
          <div>
            <h2 className="text-2xl font-bold text-foreground text-center mb-2">Feature Comparison by Cognitive Lens</h2>
            <p className="text-muted-foreground text-center mb-8">See exactly what you get in each mode across all plans.</p>
            <Tabs defaultValue="analyst" className="max-w-6xl mx-auto">
              <TabsList className="grid grid-cols-4 w-full max-w-lg mx-auto mb-6">
                <TabsTrigger value="analyst" className="gap-1 text-xs"><BarChart3 className="w-3 h-3" /> Analyst</TabsTrigger>
                <TabsTrigger value="scientist" className="gap-1 text-xs"><FlaskConical className="w-3 h-3" /> Scientist</TabsTrigger>
                <TabsTrigger value="founder" className="gap-1 text-xs"><Star className="w-3 h-3" /> Founder</TabsTrigger>
                <TabsTrigger value="organization" className="gap-1 text-xs"><Building2 className="w-3 h-3" /> Org</TabsTrigger>
              </TabsList>
              {[
                { key: "analyst", data: analystFeatures },
                { key: "scientist", data: scientistFeatures },
                { key: "founder", data: founderFeatures },
                { key: "organization", data: organizationFeatures },
              ].map(({ key, data }) => (
                <TabsContent key={key} value={key}>
                  <div className="overflow-x-auto rounded-xl border border-border/50" style={{ background: "hsl(var(--glass-card-bg))" }}>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="text-left p-3 text-muted-foreground font-medium">Feature</th>
                          {["Free", "Standard", "Pro", "Team", "Enterprise"].map((p) => (
                            <th key={p} className={`text-center p-3 font-medium ${p === "Pro" ? "text-primary" : "text-muted-foreground"}`}>{p}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((row, i) => (
                          <tr key={i} className="border-b border-border/20 last:border-0">
                            <td className="p-3 text-foreground font-medium">{row.feature}</td>
                            <td className="p-3 text-center"><CellValue value={row.free} /></td>
                            <td className="p-3 text-center"><CellValue value={row.standard} /></td>
                            <td className="p-3 text-center bg-primary/5"><CellValue value={row.pro} /></td>
                            <td className="p-3 text-center"><CellValue value={row.team} /></td>
                            <td className="p-3 text-center"><CellValue value={row.enterprise} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
