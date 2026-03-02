import { useEffect, useRef, useState, useMemo } from "react";
import { useTheme } from "@/hooks/useTheme";

const STAR_COUNT = 300;
const SHOOTING_STAR_INTERVAL = 6000;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleClass: number;
  layer: number;
}

interface ConstellationLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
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
      size: Math.random() * 1.8 + 0.3,
      opacity: Math.random() * 0.5 + 0.15,
      twinkleClass: Math.floor(Math.random() * 3),
      layer: Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 3,
    })), []);

  const accentStars = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      hue: [215, 235, 250, 200][i % 4],
    })), []);

  // Constellation network lines
  const constellationLines = useMemo<ConstellationLine[]>(() => {
    const nodes = Array.from({ length: 18 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
    }));
    const lines: ConstellationLine[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 25 && lines.length < 20) {
          lines.push({
            x1: nodes[i].x,
            y1: nodes[i].y,
            x2: nodes[j].x,
            y2: nodes[j].y,
            opacity: Math.max(0.03, 0.08 - dist * 0.003),
          });
        }
      }
    }
    return lines;
  }, []);

  // Grid dots for data-network feel
  const gridDots = useMemo(() => {
    const dots: { x: number; y: number; opacity: number }[] = [];
    for (let gx = 5; gx <= 95; gx += 10) {
      for (let gy = 5; gy <= 95; gy += 10) {
        dots.push({
          x: gx + (Math.random() - 0.5) * 3,
          y: gy + (Math.random() - 0.5) * 3,
          opacity: Math.random() * 0.06 + 0.02,
        });
      }
    }
    return dots;
  }, []);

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
        angle: Math.random() * 25 + 15,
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
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(220 30% 97%) 0%, hsl(225 25% 95%) 40%, hsl(230 22% 93%) 70%, hsl(225 28% 95%) 100%)",
          }}
        />
        {/* Subtle center glow */}
        <div
          className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[800px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse, hsl(215 60% 88% / 0.5) 0%, transparent 65%)",
            filter: "blur(60px)",
          }}
        />
        {/* Faint bottom arc */}
        <div className="absolute bottom-[10%] left-0 right-0" style={{ height: "1px" }}>
          <div
            className="mx-auto"
            style={{
              width: "70%",
              height: "1px",
              background: "linear-gradient(90deg, transparent, hsl(215 50% 78% / 0.4) 30%, hsl(225 55% 72% / 0.5) 50%, hsl(215 50% 78% / 0.4) 70%, transparent)",
            }}
          />
        </div>
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  // ─── Dark mode — Premium Space Theme ───
  return (
    <div ref={containerRef} className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep cosmic gradient: #0B0F1A → #1A1F3A */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, hsl(225 40% 5%) 0%, hsl(228 42% 7%) 20%, hsl(230 38% 9%) 45%, hsl(235 35% 12%) 70%, hsl(232 40% 15%) 90%, hsl(235 42% 17%) 100%)",
        }}
      />

      {/* Center radial glow — for dashboard readability */}
      <div
        className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[1200px] h-[800px]"
        style={{
          background: "radial-gradient(ellipse 70% 55% at 50% 50%, hsl(225 60% 25% / 0.12) 0%, hsl(230 50% 18% / 0.06) 40%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Nebula clouds — indigo & electric blue, low opacity */}
      <div className="absolute inset-0" style={parallax(1)}>
        <div
          className="absolute -top-20 right-[-5%] w-[900px] h-[600px]"
          style={{
            background: "radial-gradient(ellipse at 65% 35%, hsl(240 50% 30% / 0.1) 0%, hsl(250 45% 22% / 0.05) 40%, transparent 65%)",
            filter: "blur(90px)",
          }}
        />
        <div
          className="absolute top-[25%] left-[-10%] w-[700px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse at 50% 50%, hsl(220 65% 35% / 0.08) 0%, hsl(215 55% 25% / 0.04) 40%, transparent 65%)",
            filter: "blur(100px)",
          }}
        />
        <div
          className="absolute bottom-[20%] right-[10%] w-[600px] h-[400px]"
          style={{
            background: "radial-gradient(ellipse at 50% 50%, hsl(260 50% 35% / 0.06) 0%, transparent 60%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      {/* Constellation network lines */}
      <div className="absolute inset-0" style={parallax(1)}>
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {constellationLines.map((line, i) => (
            <line
              key={i}
              x1={`${line.x1}%`}
              y1={`${line.y1}%`}
              x2={`${line.x2}%`}
              y2={`${line.y2}%`}
              stroke="hsl(220 70% 65%)"
              strokeWidth="0.5"
              opacity={line.opacity}
            />
          ))}
          {/* Constellation node dots */}
          {constellationLines.map((line, i) => (
            <g key={`dots-${i}`}>
              <circle cx={`${line.x1}%`} cy={`${line.y1}%`} r="1.5" fill="hsl(220 70% 70%)" opacity={line.opacity * 1.5} />
              <circle cx={`${line.x2}%`} cy={`${line.y2}%`} r="1.5" fill="hsl(220 70% 70%)" opacity={line.opacity * 1.5} />
            </g>
          ))}
        </svg>
      </div>

      {/* Faint grid dots — data network feel */}
      <div className="absolute inset-0">
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {gridDots.map((dot, i) => (
            <circle
              key={i}
              cx={`${dot.x}%`}
              cy={`${dot.y}%`}
              r="0.8"
              fill="hsl(225 60% 60%)"
              opacity={dot.opacity}
            />
          ))}
        </svg>
      </div>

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
              style={{ opacity: 0.6 }}
            />
          ))}
        </svg>
      </div>

      {/* ═══ Glowing galaxy arc — white/blue rising horizon ═══ */}
      {/* Wide galactic glow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[50%]"
        style={{
          background: "radial-gradient(ellipse 160% 80% at 50% 110%, hsl(225 80% 55% / 0.18) 0%, hsl(240 70% 45% / 0.08) 30%, hsl(250 60% 35% / 0.03) 50%, transparent 70%)",
        }}
      />
      {/* Bright inner glow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[35%]"
        style={{
          background: "radial-gradient(ellipse 120% 65% at 50% 115%, hsl(220 90% 70% / 0.2) 0%, hsl(225 85% 60% / 0.1) 30%, transparent 60%)",
        }}
      />
      {/* White core glow at the center of the arc */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[25%]"
        style={{
          background: "radial-gradient(ellipse 70% 50% at 50% 120%, hsl(210 80% 90% / 0.15) 0%, hsl(220 70% 80% / 0.05) 40%, transparent 65%)",
        }}
      />

      {/* Primary arc line — bright, visible */}
      <div className="absolute bottom-[12%] left-0 right-0" style={{ height: "3px" }}>
        <div
          className="mx-auto"
          style={{
            width: "90%",
            height: "3px",
            background: "linear-gradient(90deg, transparent 0%, hsl(220 80% 60% / 0.15) 5%, hsl(225 85% 65% / 0.5) 15%, hsl(220 90% 75% / 0.8) 35%, hsl(210 95% 85% / 1) 50%, hsl(220 90% 75% / 0.8) 65%, hsl(225 85% 65% / 0.5) 85%, hsl(220 80% 60% / 0.15) 95%, transparent 100%)",
            borderRadius: "50%",
            boxShadow: "0 0 8px hsl(220 90% 70% / 0.8), 0 0 25px hsl(225 85% 65% / 0.5), 0 0 60px hsl(225 80% 60% / 0.3), 0 0 120px hsl(230 75% 55% / 0.15)",
            animation: "arcPulse 4s ease-in-out infinite",
          }}
        />
      </div>
      {/* Secondary softer arc */}
      <div className="absolute bottom-[11.5%] left-0 right-0" style={{ height: "1px" }}>
        <div
          className="mx-auto"
          style={{
            width: "75%",
            height: "1px",
            background: "linear-gradient(90deg, transparent 0%, hsl(250 75% 70% / 0.2) 15%, hsl(245 80% 75% / 0.35) 50%, hsl(250 75% 70% / 0.2) 85%, transparent 100%)",
            filter: "blur(2px)",
          }}
        />
      </div>
      {/* Third faint arc — adds depth */}
      <div className="absolute bottom-[13%] left-0 right-0" style={{ height: "1px" }}>
        <div
          className="mx-auto"
          style={{
            width: "95%",
            height: "1px",
            background: "linear-gradient(90deg, transparent, hsl(215 70% 60% / 0.1) 20%, hsl(220 75% 65% / 0.2) 50%, hsl(215 70% 60% / 0.1) 80%, transparent)",
            filter: "blur(3px)",
          }}
        />
      </div>

      {/* Rising light particles from the arc */}
      <div className="absolute bottom-[12%] left-0 right-0 h-[30%]">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${1 + Math.random() * 2}px`,
              height: `${1 + Math.random() * 2}px`,
              left: `${15 + Math.random() * 70}%`,
              bottom: "0%",
              background: `hsl(${215 + Math.random() * 30} 80% ${75 + Math.random() * 15}%)`,
              animation: `riseParticle ${4 + Math.random() * 6}s ease-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
              opacity: 0,
            }}
          />
        ))}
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
              background: "linear-gradient(90deg, hsl(210 90% 92% / 0.9) 0%, hsl(215 80% 80% / 0.3) 50%, transparent 100%)",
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
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 45%, hsl(225 40% 4% / 0.5) 100%)",
        }}
      />

      <style>{`
        @keyframes shootingStarMove {
          0% { opacity: 0; transform: translateX(-60px) scaleX(0.3); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translateX(200px) scaleX(1); }
        }
        @keyframes arcPulse {
          0%, 100% { opacity: 0.85; filter: brightness(1); }
          50% { opacity: 1; filter: brightness(1.15); }
        }
        @keyframes riseParticle {
          0% { opacity: 0; transform: translateY(0); }
          15% { opacity: 0.6; }
          70% { opacity: 0.2; }
          100% { opacity: 0; transform: translateY(-120px); }
        }
        .twinkle-0 { animation: twinkle0 3s ease-in-out infinite; }
        .twinkle-1 { animation: twinkle1 4.5s ease-in-out infinite; }
        .twinkle-2 { animation: twinkle2 6s ease-in-out infinite; }
        @keyframes twinkle0 { 0%,100% { opacity: inherit; } 50% { opacity: 0.12; } }
        @keyframes twinkle1 { 0%,100% { opacity: inherit; } 50% { opacity: 0.08; } }
        @keyframes twinkle2 { 0%,100% { opacity: inherit; } 50% { opacity: 0.15; } }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
