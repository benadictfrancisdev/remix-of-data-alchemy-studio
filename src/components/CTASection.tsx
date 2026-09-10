import { memo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-32 md:py-40 relative border-t border-border overflow-hidden">
      <div className="cta-orbit" aria-hidden="true" />
      <div className="container mx-auto px-6 max-w-4xl text-center">
        <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-6">
          Analyze · Decide · Distribute
        </p>
        <h2 className="text-4xl md:text-6xl lg:text-7xl font-light font-display text-foreground leading-[1.02] mb-8">
          Bring every signal
          <br />
          <span className="text-muted-foreground">into focus.</span>
        </h2>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-[1.6] font-light mb-10">
          Bring in your data and SpaceForge builds the dashboard, writes the executive report and publishes a secure live link — in under a minute, with no implementation project.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/data-agent">
            <Button className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-7 py-3.5 min-h-[48px] gap-2 text-sm font-medium">
              Start free — no credit card <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Compare plans →
          </Link>
        </div>

      </div>
    </section>
  );
};

export default memo(CTASection);
