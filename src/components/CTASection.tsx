import { memo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-16 relative">
      <div className="container mx-auto px-6">
        {/* Enterprise banner */}
        <div className="max-w-5xl mx-auto rounded-2xl bg-card border border-border p-8 md:p-10 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full mb-3">
                ⭐ ENTERPRISE
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Built for scale — custom everything.</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-xl">
                For large organizations that need dedicated infrastructure, custom AI models, SLAs, and white-glove onboarding. We'll build a plan around your needs.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground">
                {["Unlimited Datasets", "Unlimited Rows", "Unlimited Users", "Dedicated AI Cluster", "Custom SLA", "SSO / SAML", "On-premise Option", "Priority Support 24/7"].map((f) => (
                  <span key={f} className="flex items-center gap-1">
                    <span className="text-primary">✓</span> {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-sm text-muted-foreground">Custom pricing</p>
              <p className="text-xs text-muted-foreground mb-3">billed annually</p>
              <Button className="rounded-full bg-foreground text-background hover:bg-foreground/90 gap-1">
                Contact Sales <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Pricing highlight cards */}
        <div className="max-w-5xl mx-auto mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { plan: "Standard", price: "$19.99/mo", credits: "300 credits/mo", slug: "standard" },
              { plan: "Pro", price: "$49.99/mo", credits: "1,500 credits/mo", slug: "pro", popular: true },
              { plan: "Team", price: "$99.99/mo", credits: "4,000 credits/mo", slug: "team" },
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
                  <Zap className="w-3 h-3 text-yellow-500" /> {p.credits}
                </p>
                <span className="inline-block mt-3 text-xs font-semibold text-primary">
                  View Plan →
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* CTA banner */}
        <div
          className="max-w-5xl mx-auto rounded-2xl p-10 md:p-14"
          style={{ background: "linear-gradient(135deg, hsl(180 33% 10%) 0%, hsl(175 60% 20%) 100%)" }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-3">Try It Now</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                Ready to transform<br />your data process?
              </h2>
              <p className="text-sm text-white/60 max-w-md">
                Supports teams of all sizes with simple data ingestion, powerful AI agents, and insight management tools.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/pricing">
                <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-6 gap-1">
                  <Zap className="w-4 h-4" /> View Pricing
                </Button>
              </Link>
              <Link to="/auth">
                <Button className="rounded-full bg-white text-background hover:bg-white/90 px-6">
                  Get Started Free
                </Button>
              </Link>
              <Button variant="outline" className="rounded-full border-white/20 text-white hover:bg-white/10 px-6">
                Schedule a Demo
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(CTASection);
