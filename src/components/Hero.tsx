import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import logoImage from "@/assets/spaceforge-logo.png";

export default function Hero() {
  return (
    <section className="relative pt-28 pb-14 sm:pt-32 sm:pb-16 bg-background">
      <div className="container mx-auto px-5 sm:px-6 max-w-5xl text-center">
        <div className="sf-halo" aria-hidden="true">
          <span className="sf-halo-ring" />
          <img src={logoImage} alt="" width={160} height={160} className="h-28 w-28 sm:h-36 sm:w-36 object-contain" />
        </div>
        <h1 className="sf-hero-brand mt-2 font-semibold tracking-tight text-foreground">Space<span className="sf-brand-blue">Forge</span></h1>
        <h2 className="mt-5 text-2xl sm:text-3xl lg:text-4xl font-medium text-foreground leading-tight">Turn spreadsheets into clearer decisions.</h2>
        <p className="mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
          Find what changed, understand why, and share the numbers that matter — with dashboards and answers in plain English.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Button asChild variant="hero" size="lg"><Link to="/data-agent?demo=true&tab=upload">Try with sample data <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/auth">Get started</Link></Button>
        </div>
        <p className="mt-5 text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center justify-center gap-2"><ShieldCheck className="h-4 w-4" />No account needed to explore. Your raw data stays in your browser.</p>
      </div>
    </section>
  );
}
