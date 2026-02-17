import { useEffect, useRef, useState, useMemo } from "react";
import { useTheme } from "@/hooks/useTheme";

const STAR_COUNT = 400;
const SHOOTING_STAR_INTERVAL = 4000;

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
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      twinkleClass: Math.floor(Math.random() * 3),
      layer: Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 3,
    })), []);

  const accentStars = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      hue: [200, 220, 260, 180][i % 4],
      dur: 3 + Math.random() * 3,
    })), []);

  const dustParticles = useMemo(() =>
    Array.from({ length: 15 }, () => ({
      w: Math.random() * 3 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      hue: 200 + Math.random() * 60,
      alpha: Math.random() * 0.3 + 0.1,
      dur: 8 + Math.random() * 12,
      delay: Math.random() * 8,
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
    const strength = layer * 4;
    return {
      transform: `translate3d(${mousePos.x * strength}px, ${mousePos.y * strength}px, 0)`,
      willChange: "transform" as const,
    };
  };

  if (isLight) {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, hsl(210 40% 96%) 0%, hsl(220 30% 94%) 30%, hsl(230 25% 92%) 60%, hsl(210 35% 95%) 100%)" }} />
        <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, hsl(240 30% 3%) 0%, hsl(230 40% 6%) 30%, hsl(220 45% 8%) 60%, hsl(250 35% 10%) 85%, hsl(240 30% 5%) 100%)" }} />

      {/* Stars layers — CSS twinkle classes instead of SVG <animate> */}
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

      {/* Accent stars (memoized) */}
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
              style={{ opacity: 0.8 }}
            />
          ))}
        </svg>
      </div>

      {/* Nebula clouds */}
      <div className="absolute inset-0" style={parallax(1)}>
        <div className="absolute -top-20 right-0 w-[900px] h-[700px]" style={{ background: "radial-gradient(ellipse at 60% 40%, hsla(270, 60%, 30%, 0.12) 0%, hsla(250, 50%, 20%, 0.06) 40%, transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute top-1/3 -left-32 w-[800px] h-[600px]" style={{ background: "radial-gradient(ellipse at 50% 50%, hsla(220, 70%, 35%, 0.1) 0%, hsla(210, 60%, 25%, 0.05) 40%, transparent 70%)", filter: "blur(90px)" }} />
        <div className="absolute bottom-10 left-1/3 w-[700px] h-[500px]" style={{ background: "radial-gradient(ellipse at 50% 50%, hsla(200, 65%, 30%, 0.08) 0%, hsla(230, 50%, 20%, 0.04) 40%, transparent 70%)", filter: "blur(100px)" }} />
      </div>

      {/* Moon */}
      <div className="absolute" style={{ top: "8%", right: "12%", ...parallax(3) }}>
        <div className="relative w-32 h-32 md:w-44 md:h-44">
          <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, hsla(45, 20%, 90%, 0.25) 0%, hsla(45, 20%, 80%, 0.08) 50%, transparent 70%)", transform: "scale(2.5)", filter: "blur(20px)" }} />
          <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 35% 35%, hsl(45, 10%, 88%) 0%, hsl(40, 8%, 75%) 40%, hsl(35, 6%, 60%) 70%, hsl(30, 5%, 45%) 100%)", boxShadow: "inset -8px -6px 20px hsla(0, 0%, 0%, 0.4), inset 4px 4px 15px hsla(45, 20%, 95%, 0.15)" }} />
          <div className="absolute rounded-full" style={{ top: "25%", left: "30%", width: "18%", height: "18%", background: "radial-gradient(circle, hsla(35, 5%, 55%, 0.6) 0%, hsla(35, 5%, 65%, 0.3) 100%)", boxShadow: "inset 1px 1px 3px hsla(0,0%,0%,0.3)" }} />
          <div className="absolute rounded-full" style={{ top: "50%", left: "55%", width: "12%", height: "12%", background: "radial-gradient(circle, hsla(35, 5%, 55%, 0.5) 0%, hsla(35, 5%, 65%, 0.2) 100%)" }} />
          <div className="absolute rounded-full" style={{ top: "40%", left: "20%", width: "10%", height: "10%", background: "radial-gradient(circle, hsla(35, 5%, 55%, 0.4) 0%, hsla(35, 5%, 65%, 0.2) 100%)" }} />
          <div className="absolute inset-0 rounded-full" style={{ background: "linear-gradient(105deg, transparent 45%, hsla(0, 0%, 0%, 0.35) 65%, hsla(0, 0%, 0%, 0.6) 100%)" }} />
        </div>
      </div>

      {/* Shooting star */}
      {shootingStar && (
        <div className="absolute" style={{ top: `${shootingStar.y}%`, left: `${shootingStar.x}%`, transform: `rotate(${shootingStar.angle}deg)` }}>
          <div style={{ width: "120px", height: "2px", background: "linear-gradient(90deg, hsla(210, 100%, 95%, 0.9) 0%, hsla(210, 80%, 80%, 0.3) 50%, transparent 100%)", borderRadius: "2px", animation: "shootingStarMove 1.2s ease-out forwards" }} />
        </div>
      )}

      {/* Floating dust (memoized) */}
      <div className="absolute inset-0">
        {dustParticles.map((d, i) => (
          <div key={i} className="absolute rounded-full" style={{ width: `${d.w}px`, height: `${d.w}px`, top: `${d.top}%`, left: `${d.left}%`, background: `hsla(${d.hue}, 60%, 80%, ${d.alpha})`, animation: `floatDust ${d.dur}s ease-in-out infinite`, animationDelay: `${d.delay}s` }} />
        ))}
      </div>

      {/* Vignette */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 0%, transparent 40%, hsla(240, 30%, 3%, 0.5) 100%)" }} />
      <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-background via-background/60 to-transparent" />

      <style>{`
        @keyframes shootingStarMove {
          0% { opacity: 0; transform: translateX(-60px) scaleX(0.3); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translateX(200px) scaleX(1); }
        }
        @keyframes floatDust {
          0%, 100% { transform: translate(0, 0); opacity: 0.15; }
          25% { transform: translate(15px, -20px); opacity: 0.3; }
          50% { transform: translate(-10px, -35px); opacity: 0.15; }
          75% { transform: translate(20px, -15px); opacity: 0.25; }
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
