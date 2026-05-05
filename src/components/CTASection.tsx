import { memo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-16 relative">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto rounded-2xl bg-card border border-border p-8 md:p-10 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full mb-3">
                ⭐ FOR GROWING BUSINESSES
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">An AI CFO built for ₹10L–₹5Cr revenue businesses.</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-xl">
                Cash flow prediction, profit forecasting, churn risk and expense anomaly detection — all wired to the tools you already use.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground">
                {["Tally Prime", "Zoho Books", "Vyapar", "Razorpay", "WhatsApp Alerts", "Forge Score", "Privacy-first"].map((f) => (
                  <span key={f} className="flex items-center gap-1">
                    <span className="text-primary">✓</span> {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm text-muted-foreground">Talk to founders</p>
              <p className="text-xs text-muted-foreground mb-3">priority onboarding</p>
              <a href="mailto:hello@spaceforge.in">
                <Button className="rounded-full bg-foreground text-background hover:bg-foreground/90 gap-1">
                  Contact Us <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { plan: "Starter", price: "$4.99/mo", credits: "200 credits/mo", slug: "standard" },
              { plan: "Pro", price: "$14.99/mo", credits: "800 credits/mo", slug: "pro", popular: true },
              { plan: "Team", price: "$29.99/mo", credits: "2,000 credits/mo", slug: "team" },
            ].map((p) => (
              <Link
                key={p.slug}
                to="/pricing"
                className={`rounded-xl border p-5 text-center transition-all hover:scale-[1.02] ${
                  p.popular
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                {p.popular && (
                  <span className="inline-block text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full mb-2">
                    MOST POPULAR
                  </span>
                )}
                <h4 className="font-bold text-foreground">{p.plan}</h4>
                <p className="text-xl font-bold text-foreground mt-1">{p.price}</p>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                  <Zap className="w-3 h-3 text-primary" /> {p.credits}
                </p>
                <span className="inline-block mt-3 text-xs font-semibold text-primary">View Plan →</span>
              </Link>
            ))}
          </div>
        </div>

        <div
          className="max-w-5xl mx-auto rounded-2xl p-10 md:p-14 border border-primary/20"
          style={{ background: "linear-gradient(135deg, hsl(40 12% 6%) 0%, hsl(40 15% 10%) 100%)" }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-3">Predict · Decide · Act</p>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                Stop guessing your<br />business future.
              </h2>
              <p className="text-sm text-muted-foreground max-w-md">
                See your cash flow, profit and risks before they happen — and the exact actions to take next.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/decisions">
                <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-6 gap-1">
                  <Zap className="w-4 h-4" /> See Your Business Future
                </Button>
              </Link>
              <Link to="/auth">
                <Button className="rounded-full bg-foreground text-background hover:bg-foreground/90 px-6">
                  Start Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(CTASection);
