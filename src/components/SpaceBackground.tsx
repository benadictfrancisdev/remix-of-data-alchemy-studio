import { useEffect, useRef, useState } from "react";

const STAR_COUNT = 1200;
const SHOOTING_STAR_INTERVAL = 4000;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  twinkleSpeed: number;
  layer: number; // 1=far, 2=mid, 3=near for parallax
}

const generateStars = (): Star[] =>
  Array.from({ length: STAR_COUNT }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2.5 + 0.3,
    opacity: Math.random() * 0.7 + 0.3,
    twinkleSpeed: Math.random() * 4 + 2,
    layer: Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 3,
  }));

const SpaceBackground = () => {
  const [stars] = useState<Star[]>(generateStars);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [shootingStar, setShootingStar] = useState<{ x: number; y: number; angle: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parallax mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Shooting stars
  useEffect(() => {
    const interval = setInterval(() => {
      setShootingStar({
        x: Math.random() * 60 + 10,
        y: Math.random() * 30 + 5,
        angle: Math.random() * 30 + 15,
      });
      setTimeout(() => setShootingStar(null), 1200);
    }, SHOOTING_STAR_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const parallax = (layer: number) => {
    const strength = layer * 4;
    return {
      transform: `translate(${mousePos.x * strength}px, ${mousePos.y * strength}px)`,
      transition: "transform 0.3s ease-out",
    };
  };

  return (
    <div ref={containerRef} className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep space gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, hsl(240 30% 3%) 0%, hsl(230 40% 6%) 30%, hsl(220 45% 8%) 60%, hsl(250 35% 10%) 85%, hsl(240 30% 5%) 100%)",
        }}
      />

      {/* Stars layers */}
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
                  opacity={star.opacity}
                >
                  <animate
                    attributeName="opacity"
                    values={`${star.opacity};${star.opacity * 0.3};${star.opacity}`}
                    dur={`${star.twinkleSpeed}s`}
                    repeatCount="indefinite"
                  />
                </circle>
              ))}
          </svg>
        </div>
      ))}

      {/* Bright accent stars (colored) */}
      <div className="absolute inset-0" style={parallax(2)}>
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {Array.from({ length: 15 }, (_, i) => {
            const x = Math.random() * 100;
            const y = Math.random() * 100;
            const hue = [200, 220, 260, 180][i % 4];
            return (
              <circle
                key={`accent-${i}`}
                cx={`${x}%`}
                cy={`${y}%`}
                r={1.5}
                fill={`hsl(${hue}, 80%, 75%)`}
                opacity={0.8}
              >
                <animate
                  attributeName="opacity"
                  values="0.8;0.2;0.8"
                  dur={`${3 + Math.random() * 3}s`}
                  repeatCount="indefinite"
                />
              </circle>
            );
          })}
        </svg>
      </div>

      {/* Nebula clouds */}
      <div className="absolute inset-0" style={parallax(1)}>
        {/* Purple nebula - top right */}
        <div
          className="absolute -top-20 right-0 w-[900px] h-[700px]"
          style={{
            background:
              "radial-gradient(ellipse at 60% 40%, hsla(270, 60%, 30%, 0.12) 0%, hsla(250, 50%, 20%, 0.06) 40%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        {/* Blue nebula - center left */}
        <div
          className="absolute top-1/3 -left-32 w-[800px] h-[600px]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, hsla(220, 70%, 35%, 0.1) 0%, hsla(210, 60%, 25%, 0.05) 40%, transparent 70%)",
            filter: "blur(90px)",
          }}
        />
        {/* Teal nebula - bottom */}
        <div
          className="absolute bottom-10 left-1/3 w-[700px] h-[500px]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, hsla(200, 65%, 30%, 0.08) 0%, hsla(230, 50%, 20%, 0.04) 40%, transparent 70%)",
            filter: "blur(100px)",
          }}
        />
      </div>

      {/* Moon */}
      <div
        className="absolute"
        style={{
          top: "8%",
          right: "12%",
          ...parallax(3),
        }}
      >
        <div className="relative w-32 h-32 md:w-44 md:h-44">
          {/* Moon glow */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle, hsla(45, 20%, 90%, 0.25) 0%, hsla(45, 20%, 80%, 0.08) 50%, transparent 70%)",
              transform: "scale(2.5)",
              filter: "blur(20px)",
            }}
          />
          {/* Moon body */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 35%, hsl(45, 10%, 88%) 0%, hsl(40, 8%, 75%) 40%, hsl(35, 6%, 60%) 70%, hsl(30, 5%, 45%) 100%)",
              boxShadow:
                "inset -8px -6px 20px hsla(0, 0%, 0%, 0.4), inset 4px 4px 15px hsla(45, 20%, 95%, 0.15)",
            }}
          />
          {/* Moon craters */}
          <div
            className="absolute rounded-full"
            style={{
              top: "25%",
              left: "30%",
              width: "18%",
              height: "18%",
              background:
                "radial-gradient(circle, hsla(35, 5%, 55%, 0.6) 0%, hsla(35, 5%, 65%, 0.3) 100%)",
              boxShadow: "inset 1px 1px 3px hsla(0,0%,0%,0.3)",
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              top: "50%",
              left: "55%",
              width: "12%",
              height: "12%",
              background:
                "radial-gradient(circle, hsla(35, 5%, 55%, 0.5) 0%, hsla(35, 5%, 65%, 0.2) 100%)",
              boxShadow: "inset 1px 1px 2px hsla(0,0%,0%,0.25)",
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              top: "40%",
              left: "20%",
              width: "10%",
              height: "10%",
              background:
                "radial-gradient(circle, hsla(35, 5%, 55%, 0.4) 0%, hsla(35, 5%, 65%, 0.2) 100%)",
            }}
          />
          {/* Moon shadow (terminator) */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "linear-gradient(105deg, transparent 45%, hsla(0, 0%, 0%, 0.35) 65%, hsla(0, 0%, 0%, 0.6) 100%)",
            }}
          />
        </div>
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
              width: "120px",
              height: "2px",
              background:
                "linear-gradient(90deg, hsla(210, 100%, 95%, 0.9) 0%, hsla(210, 80%, 80%, 0.3) 50%, transparent 100%)",
              borderRadius: "2px",
              animation: "shootingStarMove 1.2s ease-out forwards",
            }}
          />
        </div>
      )}

      {/* Floating dust particles */}
      <div className="absolute inset-0">
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={`dust-${i}`}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              background: `hsla(${200 + Math.random() * 60}, 60%, 80%, ${Math.random() * 0.3 + 0.1})`,
              animation: `floatDust ${8 + Math.random() * 12}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 8}s`,
            }}
          />
        ))}
      </div>

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 0%, transparent 40%, hsla(240, 30%, 3%, 0.5) 100%)",
        }}
      />

      {/* Bottom fade to page background */}
      <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-background via-background/60 to-transparent" />

      {/* Inline keyframes */}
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
      `}</style>
    </div>
  );
};

export default SpaceBackground;
