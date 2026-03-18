import { useEffect, useRef, useCallback } from "react";
import { useTheme } from "@/hooks/useTheme";
import planetEarth from "@/assets/planet-earth.png";
import planetMars from "@/assets/planet-mars.png";
import planetSaturn from "@/assets/planet-saturn.png";

const STAR_COUNT = 300;

const SpaceBackground = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const isLight = theme === "light";

  const starsRef = useRef<{ x: number; y: number; size: number; base: number; speed: number; blue: boolean }[]>([]);

  const initStars = useCallback((w: number, h: number) => {
    starsRef.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.6 + 0.2,
      base: Math.random() * 0.5 + 0.25,
      speed: Math.random() * 0.003 + 0.001,
      blue: Math.random() < 0.25,
    }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars(canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of starsRef.current) {
        const twinkle = Math.sin(t * s.speed * Math.PI * 2) * 0.35 + 0.65;
        const alpha = s.base * twinkle * (isLight ? 0.15 : 1);
        ctx.fillStyle = s.blue
          ? `rgba(77,166,255,${alpha})`
          : `rgba(200,220,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      animFrameRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [isLight, initStars]);

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Base background */}
      {isLight ? (
        <div className="absolute inset-0" style={{
          background: "linear-gradient(180deg, hsl(220 30% 97%) 0%, hsl(215 25% 94%) 30%, hsl(220 20% 92%) 60%, hsl(225 28% 95%) 100%)",
        }} />
      ) : (
        <div className="absolute inset-0" style={{ background: "#0a0e1a" }} />
      )}

      {/* Star canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Nebula clouds - dark mode only */}
      {!isLight && (
        <>
          <div className="absolute -top-20 right-[-5%] w-[900px] h-[600px] animate-nebula-drift" style={{
            background: "radial-gradient(ellipse at 65% 35%, rgba(108,61,232,0.12) 0%, rgba(108,61,232,0.04) 40%, transparent 65%)",
            filter: "blur(90px)",
          }} />
          <div className="absolute top-[25%] left-[-10%] w-[700px] h-[500px]" style={{
            background: "radial-gradient(ellipse at 50% 50%, rgba(26,111,244,0.15) 0%, rgba(26,111,244,0.05) 40%, transparent 65%)",
            filter: "blur(100px)",
          }} />
          <div className="absolute bottom-[20%] right-[10%] w-[600px] h-[400px]" style={{
            background: "radial-gradient(ellipse at 50% 50%, rgba(6,214,247,0.08) 0%, transparent 60%)",
            filter: "blur(80px)",
          }} />
        </>
      )}

      {/* Light mode subtle glows */}
      {isLight && (
        <>
          <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-[900px] h-[600px]" style={{
            background: "radial-gradient(ellipse, hsl(210 60% 88% / 0.4) 0%, transparent 65%)",
            filter: "blur(60px)",
          }} />
          <div className="absolute top-[60%] left-[20%] w-[500px] h-[400px]" style={{
            background: "radial-gradient(circle, hsl(190 70% 85% / 0.25) 0%, transparent 60%)",
            filter: "blur(70px)",
          }} />
        </>
      )}

      {/* === PLANETS === */}
      {/* Earth - left side */}
      <div className="absolute animate-planet-float-1" style={{
        top: "55%",
        left: "5%",
        width: "clamp(100px, 14vw, 180px)",
        height: "clamp(100px, 14vw, 180px)",
        zIndex: 1,
      }}>
        <img
          src={planetEarth}
          alt=""
          className="w-full h-full object-contain"
          style={{
            opacity: isLight ? 0.5 : 0.85,
            filter: `drop-shadow(0 0 30px rgba(59,142,248,${isLight ? 0.2 : 0.5}))`,
          }}
        />
        {!isLight && (
          <div className="absolute inset-[-20%] rounded-full" style={{
            background: "radial-gradient(circle, rgba(59,142,248,0.12) 30%, transparent 70%)",
          }} />
        )}
      </div>

      {/* Mars - center */}
      <div className="absolute animate-planet-float-2" style={{
        top: "60%",
        left: "45%",
        width: "clamp(80px, 11vw, 150px)",
        height: "clamp(80px, 11vw, 150px)",
        zIndex: 1,
      }}>
        <img
          src={planetMars}
          alt=""
          className="w-full h-full object-contain"
          style={{
            opacity: isLight ? 0.45 : 0.8,
            filter: `drop-shadow(0 0 25px rgba(220,100,50,${isLight ? 0.15 : 0.4}))`,
          }}
        />
        {!isLight && (
          <div className="absolute inset-[-15%] rounded-full" style={{
            background: "radial-gradient(circle, rgba(220,100,50,0.08) 30%, transparent 70%)",
          }} />
        )}
      </div>

      {/* Saturn - right side */}
      <div className="absolute animate-planet-float-3" style={{
        top: "50%",
        right: "3%",
        width: "clamp(140px, 17vw, 240px)",
        height: "clamp(110px, 13vw, 180px)",
        zIndex: 1,
      }}>
        <img
          src={planetSaturn}
          alt=""
          className="w-full h-full object-contain"
          style={{
            opacity: isLight ? 0.4 : 0.8,
            filter: `drop-shadow(0 0 40px rgba(200,170,100,${isLight ? 0.15 : 0.35}))`,
          }}
        />
        {!isLight && (
          <div className="absolute inset-[-25%] rounded-full" style={{
            background: "radial-gradient(circle, rgba(200,170,100,0.06) 30%, transparent 70%)",
          }} />
        )}
      </div>

      {/* Animated scan lines - dark only */}
      {!isLight && (
        <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
          <div className="absolute w-full h-[1px] bg-primary animate-scan-line-1" />
          <div className="absolute w-full h-[1px] bg-primary animate-scan-line-2" />
        </div>
      )}

      {/* Vignette */}
      <div className="absolute inset-0" style={{
        background: isLight
          ? "radial-gradient(ellipse at center, transparent 0%, transparent 60%, hsl(220 30% 97% / 0.6) 100%)"
          : "radial-gradient(ellipse at center, transparent 0%, transparent 45%, rgba(2,4,8,0.5) 100%)",
      }} />

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes scan-line-1 { 0% { top: -1px; } 100% { top: 100%; } }
        @keyframes scan-line-2 { 0% { top: -1px; } 100% { top: 100%; } }
        .animate-scan-line-1 { animation: scan-line-1 8s linear infinite; }
        .animate-scan-line-2 { animation: scan-line-2 8s linear infinite 4s; }
        @keyframes nebula-drift {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(20px, -10px); }
        }
        .animate-nebula-drift { animation: nebula-drift 20s ease-in-out infinite; }
        @keyframes planet-float-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-18px); }
        }
        @keyframes planet-float-2 {
          0%, 100% { transform: translateX(-50%) translateY(0px); }
          50% { transform: translateX(-50%) translateY(-12px); }
        }
        @keyframes planet-float-3 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-planet-float-1 { animation: planet-float-1 8s ease-in-out infinite; }
        .animate-planet-float-2 { animation: planet-float-2 10s ease-in-out infinite 1s; }
        .animate-planet-float-3 { animation: planet-float-3 12s ease-in-out infinite 2s; }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
