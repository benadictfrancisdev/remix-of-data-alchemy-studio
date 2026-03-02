import { useEffect, useRef, useState, useMemo } from "react";
import { useTheme } from "@/hooks/useTheme";

const STAR_COUNT = 350;
const SHOOTING_STAR_INTERVAL = 5000;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleClass: number;
  layer: number;
}

const SpaceBackground = () => {
  const { theme } = useTheme();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [shootingStar, setShootingStar] = useState<{ x: number; y: number; angle: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isLight = theme === 'light';

  const stars = useMemo<Star[]>(() =>
    Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.4,
      opacity: Math.random() * 0.6 + 0.2,
      twinkleClass: Math.floor(Math.random() * 3),
      layer: Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 3,
    })), []);

  const accentStars = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      hue: [215, 235, 250, 200][i % 4],
    })), []);

  useEffect(() => {
    if (isLight) return;
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isLight]);

  useEffect(() => {
    if (isLight) return;
    const interval = setInterval(() => {
      setShootingStar({
        x: Math.random() * 60 + 10,
        y: Math.random() * 30 + 5,
        angle: Math.random() * 30 + 15,
      });
      setTimeout(() => setShootingStar(null), 1200);
    }, SHOOTING_STAR_INTERVAL);
    return () => clearInterval(interval);
  }, [isLight]);

  const parallax = (layer: number) => {
    const strength = layer * 3;
    return {
      transform: `translate3d(${mousePos.x * strength}px, ${mousePos.y * strength}px, 0)`,
      willChange: "transform" as const,
    };
  };

  // ─── Light mode ───
  if (isLight) {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* Soft gradient sky */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(220 30% 96%) 0%, hsl(225 25% 94%) 40%, hsl(230 20% 92%) 70%, hsl(220 30% 95%) 100%)",
          }}
        />
        {/* Subtle blue horizon glow at bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[35%]"
          style={{
            background: "radial-gradient(ellipse 120% 80% at 50% 100%, hsl(215 70% 85% / 0.4) 0%, hsl(230 50% 90% / 0.2) 40%, transparent 70%)",
          }}
        />
        {/* Light arc line */}
        <div
          className="absolute bottom-[12%] left-0 right-0 h-px mx-auto"
          style={{
            width: "80%",
            marginLeft: "10%",
            background: "linear-gradient(90deg, transparent 0%, hsl(215 60% 75% / 0.3) 20%, hsl(215 70% 70% / 0.5) 50%, hsl(215 60% 75% / 0.3) 80%, transparent 100%)",
            filter: "blur(1px)",
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  // ─── Dark mode — ASTERU-style deep navy with glowing blue arc ───
  return (
    <div ref={containerRef} className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep navy base */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, hsl(230 55% 4%) 0%, hsl(225 50% 5%) 25%, hsl(220 45% 6%) 50%, hsl(230 50% 8%) 75%, hsl(235 55% 10%) 100%)",
        }}
      />

      {/* Star layers */}
      {[1, 2, 3].map((layer) => (
        <div key={layer} className="absolute inset-0" style={parallax(layer)}>
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            {stars
              .filter((s) => s.layer === layer)
              .map((star, i) => (
                <circle
                  key={i}
                  cx={`${star.x}%`}
                  cy={`${star.y}%`}
                  r={star.size}
                  fill="white"
                  className={`twinkle-${star.twinkleClass}`}
                  style={{ opacity: star.opacity }}
                />
              ))}
          </svg>
        </div>
      ))}

      {/* Blue accent stars */}
      <div className="absolute inset-0" style={parallax(2)}>
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {accentStars.map((s, i) => (
            <circle
              key={i}
              cx={`${s.x}%`}
              cy={`${s.y}%`}
              r={1.5}
              fill={`hsl(${s.hue}, 80%, 75%)`}
              className={`twinkle-${i % 3}`}
              style={{ opacity: 0.7 }}
            />
          ))}
        </svg>
      </div>

      {/* ═══ Glowing blue arc / horizon — signature ASTERU element ═══ */}
      {/* Wide diffuse glow behind the arc */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[45%]"
        style={{
          background: "radial-gradient(ellipse 140% 70% at 50% 105%, hsl(225 80% 50% / 0.2) 0%, hsl(240 70% 40% / 0.08) 35%, transparent 65%)",
        }}
      />
      {/* Tighter bright glow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[30%]"
        style={{
          background: "radial-gradient(ellipse 100% 60% at 50% 110%, hsl(225 90% 60% / 0.25) 0%, hsl(235 80% 50% / 0.1) 40%, transparent 70%)",
        }}
      />
      {/* The arc line itself */}
      <div
        className="absolute bottom-[15%] left-0 right-0"
        style={{ height: "2px" }}
      >
        <div
          className="mx-auto"
          style={{
            width: "85%",
            height: "2px",
            background: "linear-gradient(90deg, transparent 0%, hsl(220 90% 55% / 0.3) 10%, hsl(225 90% 60% / 0.7) 30%, hsl(230 95% 65% / 1) 50%, hsl(225 90% 60% / 0.7) 70%, hsl(220 90% 55% / 0.3) 90%, transparent 100%)",
            borderRadius: "50%",
            boxShadow: "0 0 15px hsl(225 90% 60% / 0.6), 0 0 40px hsl(225 90% 60% / 0.3), 0 0 80px hsl(230 80% 55% / 0.15)",
          }}
        />
      </div>
      {/* Secondary softer arc */}
      <div
        className="absolute bottom-[14.5%] left-0 right-0"
        style={{ height: "1px" }}
      >
        <div
          className="mx-auto"
          style={{
            width: "70%",
            height: "1px",
            background: "linear-gradient(90deg, transparent 0%, hsl(250 80% 65% / 0.2) 20%, hsl(250 80% 70% / 0.4) 50%, hsl(250 80% 65% / 0.2) 80%, transparent 100%)",
            filter: "blur(2px)",
          }}
        />
      </div>

      {/* Subtle nebula patches */}
      <div className="absolute inset-0" style={parallax(1)}>
        <div
          className="absolute -top-10 right-0 w-[700px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse at 60% 40%, hsl(245 50% 25% / 0.08) 0%, transparent 60%)",
            filter: "blur(80px)",
          }}
        />
        <div
          className="absolute top-1/3 -left-20 w-[600px] h-[400px]"
          style={{
            background: "radial-gradient(ellipse at 50% 50%, hsl(220 60% 30% / 0.06) 0%, transparent 60%)",
            filter: "blur(90px)",
          }}
        />
      </div>

      {/* Shooting star */}
      {shootingStar && (
        <div
          className="absolute"
          style={{
            top: `${shootingStar.y}%`,
            left: `${shootingStar.x}%`,
            transform: `rotate(${shootingStar.angle}deg)`,
          }}
        >
          <div
            style={{
              width: "100px",
              height: "1.5px",
              background: "linear-gradient(90deg, hsl(215 90% 92% / 0.9) 0%, hsl(215 80% 80% / 0.3) 50%, transparent 100%)",
              borderRadius: "2px",
              animation: "shootingStarMove 1.2s ease-out forwards",
            }}
          />
        </div>
      )}

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 50%, hsl(230 55% 4% / 0.6) 100%)",
        }}
      />
      <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/50 to-transparent" />

      <style>{`
        @keyframes shootingStarMove {
          0% { opacity: 0; transform: translateX(-60px) scaleX(0.3); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translateX(200px) scaleX(1); }
        }
        .twinkle-0 { animation: twinkle0 3s ease-in-out infinite; }
        .twinkle-1 { animation: twinkle1 4.5s ease-in-out infinite; }
        .twinkle-2 { animation: twinkle2 6s ease-in-out infinite; }
        @keyframes twinkle0 { 0%,100% { opacity: inherit; } 50% { opacity: 0.15; } }
        @keyframes twinkle1 { 0%,100% { opacity: inherit; } 50% { opacity: 0.1; } }
        @keyframes twinkle2 { 0%,100% { opacity: inherit; } 50% { opacity: 0.2; } }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
