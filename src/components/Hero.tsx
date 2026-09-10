import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DemoModal from "./DemoModal";

const SingularityHeroScene = lazy(() => import("@/components/singularity/SingularityHeroScene"));

function canUseWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Hero() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [enhance, setEnhance] = useState(false);
  const [active, setActive] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const constrained = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (!reduced && !constrained && canUseWebGL()) {
      const timer = window.setTimeout(() => setEnhance(true), 350);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.05 });
    observer.observe(node);
    const onVisibility = () => setActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <section ref={heroRef} className="singularity-hero">
      <div className="singularity-poster" aria-hidden="true" />
      {enhance && (
        <div className="singularity-webgl" aria-hidden="true">
          <Suspense fallback={null}><SingularityHeroScene active={active} /></Suspense>
        </div>
      )}
      <p className="singularity-wordmark" aria-hidden="true">Space<br />Forge</p>
      <div className="singularity-hero-shade" aria-hidden="true" />

      <div className="container mx-auto px-5 sm:px-6 absolute inset-0 z-10 flex flex-col justify-end pb-14 md:pb-20 pt-28">
        <div className="singularity-hero-copy">
          <p className="singularity-eyebrow animate-fade-in">SpaceForge / Enterprise intelligence cloud</p>
          <h1 className="font-display text-[clamp(2rem,4.6vw,3.4rem)] font-light leading-[1.04] text-foreground/92 animate-slide-up">
            Every signal.<br /><span className="text-foreground/45">One clear decision.</span>
          </h1>
          <p className="mt-5 text-sm sm:text-base leading-relaxed text-muted-foreground font-light animate-slide-up">
            Scattered spreadsheets, systems and reports converge into one coherent platform for analysis, forecasting and action.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 animate-slide-up">
            <Button asChild size="lg" className="min-h-12 px-6">
              <Link to="/data-agent">Try with sample data <ArrowRight /></Link>
            </Button>
            <Button variant="ghost" size="lg" className="min-h-12 px-4 text-muted-foreground hover:text-foreground" onClick={() => setDemoOpen(true)}>
              <Play /> Watch demo
            </Button>
          </div>
        </div>
        <div className="mt-10 pt-4 border-t border-border flex flex-wrap gap-x-8 gap-y-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <span className="inline-flex items-center gap-2"><ShieldCheck className="size-3.5 text-primary" aria-hidden="true" /> Raw data stays in-browser</span>
          <span>CSV · XLSX · JSON · SQL</span>
          <span>Decisions in ~60 sec</span>
        </div>
      </div>
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
}