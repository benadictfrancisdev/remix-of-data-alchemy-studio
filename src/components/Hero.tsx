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
      <div className="singularity-hero-shade" aria-hidden="true" />

      <div className="container mx-auto px-5 sm:px-6 absolute inset-0 z-10 flex flex-col justify-end pb-14 md:pb-20 pt-28">
        <div className="max-w-5xl">
          <p className="singularity-eyebrow animate-fade-in">SpaceForge / Decision intelligence</p>
          <h1 className="singularity-display animate-slide-up">
            Every signal.<br />One <span>clear decision.</span>
          </h1>
          <div className="mt-7 md:mt-10 grid md:grid-cols-[minmax(0,38rem)_auto] gap-7 md:items-end">
            <p className="text-base sm:text-lg md:text-xl leading-relaxed text-foreground/75 font-light max-w-2xl animate-slide-up">
              Scattered spreadsheets, systems and reports collapse into one coherent AI platform for analysis, forecasting and action.
            </p>
            <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row gap-3 md:justify-self-end animate-slide-up">
              <Button asChild size="lg" className="min-h-12 px-6">
                <Link to="/data-agent">Try with sample data <ArrowRight /></Link>
              </Button>
              <Button variant="outline" size="lg" className="min-h-12 px-6" onClick={() => setDemoOpen(true)}>
                <Play /> Watch demo
              </Button>
            </div>
          </div>
          <div className="mt-8 pt-5 border-t border-border flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] sm:text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="size-3.5 text-primary" /> RAW DATA STAYS IN-BROWSER</span>
            <span>CSV · XLSX · JSON · SQL</span>
            <span>DECISIONS IN ~60 SEC</span>
          </div>
        </div>
      </div>
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
}