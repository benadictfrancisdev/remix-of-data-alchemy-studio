import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DemoModal from "./DemoModal";

const GalaxyCanvas = lazy(() => import("@/components/singularity/GalaxyCanvas"));

export default function Hero() {
  const [demoOpen, setDemoOpen] = useState(false);
  const [enhance, setEnhance] = useState(false);
  const [active, setActive] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const constrained = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
    );
    if (constrained) return;
    const timer = window.setTimeout(() => setEnhance(true), 200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.02 });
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
          <Suspense fallback={null}>
            <GalaxyCanvas active={active} />
          </Suspense>
        </div>
      )}

      <div className="sf-hero-wordmark" aria-hidden="true">
        <span>Space</span>
        <span>Forge</span>
      </div>
      <div className="singularity-hero-shade" aria-hidden="true" />

      <div className="sf-hero-copy container mx-auto px-5 sm:px-6">
        <p className="singularity-eyebrow animate-fade-in">Introducing SpaceForge Intelligence</p>
        <h1 className="font-display text-[clamp(2.4rem,6.4vw,5rem)] font-light leading-[1.02] text-foreground animate-slide-up">
          Data in. <span className="text-foreground/45">Clarity out.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm sm:text-base leading-relaxed text-muted-foreground font-light animate-slide-up">
          SpaceForge pulls in spreadsheets and business systems and returns dashboards, forecasts and
          board-ready reports you can act on.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up">
          <Button asChild size="lg" className="min-h-12 w-full sm:w-auto rounded-full px-7">
            <Link to="/data-agent">
              Get started <ArrowRight />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="lg"
            className="min-h-12 w-full sm:w-auto rounded-full px-6 text-muted-foreground hover:text-foreground"
            onClick={() => setDemoOpen(true)}
          >
            <Play /> See it in action
          </Button>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" /> Raw data stays in-browser
          </span>
          <span>CSV · XLSX · JSON · SQL</span>
          <span>Decisions in ~60 sec</span>
        </div>
      </div>
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
}
