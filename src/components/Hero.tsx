import { ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useHeroMotion } from "@/hooks/useHeroMotion";
import studioShot from "@/assets/dashboard-studio.jpg";

export default function Hero() {
  const { still, paused, reduced, toggle } = useHeroMotion();
  const motionLabel = reduced ? "Motion reduced" : paused ? "Play animation" : "Pause animation";
  return (
    <section className={`sf-space bg-background pt-36 pb-16 sm:pt-40 md:pb-24 ${still ? "sf-still" : ""}`}>
      <div className="sf-space-glow" aria-hidden="true" />
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="sf-gr-h1 text-foreground">
            <span className="sr-only">SpaceForge — </span>Turn your spreadsheet into a dashboard.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-snug text-muted-foreground sm:text-xl">
            Upload a file and get key numbers, charts and plain-English answers in seconds. Your rows stay in your browser.
          </p>
          <div className="mt-9">
            <Button asChild variant="hero" size="lg"><Link to="/auth">Start free <ArrowRight /></Link></Button>
          </div>
        </div>

        <figure className="sf-gr-frame relative mt-14 md:mt-16">
          <div className="sf-gr-frame-inner">
            <img
              src={studioShot}
              width={1920}
              height={1200}
              alt="SpaceForge Dashboard Studio showing four key numbers and revenue charts built from a sales spreadsheet"
              className="block h-auto w-full"
              {...{ fetchpriority: "high" }}
              decoding="async"
            />
          </div>
          <Button variant="ghost" size="icon" type="button" onClick={toggle} disabled={reduced} aria-pressed={paused}
            aria-label={motionLabel}
            title={reduced ? "Animation is off because your device asks for reduced motion" : motionLabel}
            className="absolute -top-11 right-0 text-muted-foreground hover:text-foreground disabled:opacity-60">
            {still ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </Button>
        </figure>
      </div>
    </section>
  );
}
