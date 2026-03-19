import { useCallback, useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";

type Star = {
  x: number;
  y: number;
  size: number;
  base: number;
  speed: number;
  blue: boolean;
};

const STAR_COUNT = 190;

const SpaceBackground = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const starsRef = useRef<Star[]>([]);

  const initStars = useCallback((w: number, h: number) => {
    starsRef.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.2 + 0.25,
      base: Math.random() * 0.45 + 0.2,
      speed: Math.random() * 0.0024 + 0.0009,
      blue: Math.random() < 0.35,
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rootStyles = getComputedStyle(document.documentElement);
    const starPrimary = rootStyles.getPropertyValue("--space-star-primary").trim() || "214 26% 72%";
    const starBlue = rootStyles.getPropertyValue("--space-star-blue").trim() || "205 35% 68%";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intensity = isLight ? 0.45 : 1;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars(canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    let tick = 0;
    const draw = () => {
      tick += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const star of starsRef.current) {
        const twinkle = prefersReducedMotion
          ? 0.78
          : Math.sin(tick * star.speed * Math.PI * 2) * 0.28 + 0.72;
        const alpha = Math.min(1, star.base * twinkle * intensity);

        ctx.fillStyle = `hsl(${star.blue ? starBlue : starPrimary} / ${alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animFrameRef.current = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [initStars, isLight]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0 space-bg-base" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full space-star-canvas" />

      {isLight ? (
        <>
          <div className="space-wash space-wash-cool" />
          <div className="space-wash space-wash-soft" />
        </>
      ) : (
        <>
          <div className="space-nebula space-nebula-cool" />
          <div className="space-nebula space-nebula-warm" />
          <div className="space-scanlines absolute inset-0" />
        </>
      )}

      <div
        className="planet-shell animate-planet-float-earth"
        style={{
          top: "19%",
          left: "6%",
          width: "clamp(54px, 6vw, 86px)",
          height: "clamp(54px, 6vw, 86px)",
        }}
      >
        <div className="planet-layer planet-earth-body" />
        <div className="planet-layer planet-earth-continents animate-planet-slow-rotate" />
        <div className="planet-layer planet-earth-clouds animate-planet-slow-rotate-reverse" />
        <div className="planet-layer planet-earth-atmosphere" />
      </div>

      <div
        className="planet-shell animate-planet-float-mars"
        style={{
          top: "62%",
          right: "14%",
          width: "clamp(34px, 4vw, 56px)",
          height: "clamp(34px, 4vw, 56px)",
        }}
      >
        <div className="planet-layer planet-mars-body" />
        <div className="planet-layer planet-mars-texture animate-planet-slow-rotate" />
        <div className="planet-layer planet-mars-haze" />
      </div>

      <div
        className="planet-shell animate-planet-float-saturn"
        style={{
          top: "25%",
          right: "4%",
          width: "clamp(156px, 18vw, 248px)",
          height: "clamp(124px, 14vw, 188px)",
        }}
      >
        <div className="planet-saturn-glow" />
        <div className="planet-saturn-system">
          <div className="planet-saturn-ring planet-saturn-ring-back" />

          <div className="planet-saturn-body-wrap">
            <div className="planet-layer planet-saturn-body" />
            <div className="planet-layer planet-saturn-bands animate-planet-slow-rotate" />
            <div className="planet-layer planet-saturn-highlight" />
            <div className="planet-saturn-ring-shadow" />
          </div>

          <div className="planet-saturn-ring planet-saturn-ring-front" />
        </div>
      </div>

      <div className="absolute inset-0 space-vignette" />
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-background via-background/40 to-transparent" />
    </div>
  );
};

export default SpaceBackground;
