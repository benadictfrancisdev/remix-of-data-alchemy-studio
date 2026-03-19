import { useEffect, useRef, useCallback } from "react";
import { useTheme } from "@/hooks/useTheme";

const STAR_COUNT = 200;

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
      size: Math.random() * 1.4 + 0.2,
      base: Math.random() * 0.4 + 0.2,
      speed: Math.random() * 0.003 + 0.001,
      blue: Math.random() < 0.3,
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
        const alpha = s.base * twinkle * (isLight ? 0.25 : 1);
        ctx.fillStyle = s.blue
          ? `rgba(100,160,220,${alpha})`
          : `rgba(180,200,230,${alpha})`;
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
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Base gradient background */}
      {isLight ? (
        <div className="absolute inset-0" style={{
          background: "linear-gradient(180deg, #F8FAFC 0%, #EEF2FF 40%, #E8EEFF 70%, #F0F4FF 100%)",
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
            background: "radial-gradient(ellipse at 65% 35%, rgba(108,61,232,0.1) 0%, transparent 65%)",
            filter: "blur(90px)",
          }} />
          <div className="absolute top-[25%] left-[-10%] w-[700px] h-[500px]" style={{
            background: "radial-gradient(ellipse at 50% 50%, rgba(26,111,244,0.12) 0%, transparent 65%)",
            filter: "blur(100px)",
          }} />
        </>
      )}

      {/* Light mode subtle color washes */}
      {isLight && (
        <>
          <div className="absolute top-[20%] right-[10%] w-[600px] h-[400px]" style={{
            background: "radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)",
            filter: "blur(80px)",
          }} />
          <div className="absolute top-[50%] left-[5%] w-[500px] h-[400px]" style={{
            background: "radial-gradient(ellipse, rgba(59,130,246,0.05) 0%, transparent 65%)",
            filter: "blur(70px)",
          }} />
        </>
      )}

      {/* === CSS PLANETS === */}

      {/* Earth - top left, small */}
      <div className="absolute animate-planet-float-1" style={{
        top: "18%",
        left: "8%",
        width: "clamp(50px, 6vw, 80px)",
        height: "clamp(50px, 6vw, 80px)",
        zIndex: 2,
      }}>
        <div className="w-full h-full rounded-full relative" style={{
          background: isLight
            ? "radial-gradient(circle at 35% 30%, #a8c8e8 0%, #7ba7cc 40%, #5a8ab5 70%, #4a7aa5 100%)"
            : "radial-gradient(circle at 35% 30%, #6db3f8 0%, #3a7bd5 40%, #1e5aad 70%, #0d3b7a 100%)",
          boxShadow: isLight
            ? "inset -8px -6px 12px rgba(0,0,0,0.08), 0 0 30px rgba(59,130,246,0.08)"
            : "inset -8px -6px 12px rgba(0,0,0,0.3), 0 0 40px rgba(59,130,246,0.2)",
          opacity: isLight ? 0.5 : 0.75,
        }} />
      </div>

      {/* Mars - bottom right, tiny */}
      <div className="absolute animate-planet-float-2" style={{
        top: "62%",
        right: "12%",
        width: "clamp(30px, 3.5vw, 50px)",
        height: "clamp(30px, 3.5vw, 50px)",
        zIndex: 2,
      }}>
        <div className="w-full h-full rounded-full" style={{
          background: isLight
            ? "radial-gradient(circle at 35% 30%, #e8c4a8 0%, #cc9a7b 50%, #b5846a 100%)"
            : "radial-gradient(circle at 35% 30%, #e8845a 0%, #c0603a 50%, #8a3a20 100%)",
          boxShadow: isLight
            ? "inset -5px -4px 8px rgba(0,0,0,0.06), 0 0 20px rgba(200,120,60,0.06)"
            : "inset -5px -4px 8px rgba(0,0,0,0.3), 0 0 30px rgba(220,100,50,0.15)",
          opacity: isLight ? 0.45 : 0.7,
        }} />
      </div>

      {/* Saturn - hero planet, right side */}
      <div className="absolute animate-planet-float-3" style={{
        top: "25%",
        right: "5%",
        width: "clamp(120px, 15vw, 200px)",
        height: "clamp(100px, 12vw, 160px)",
        zIndex: 2,
      }}>
        {/* Saturn container with tilt */}
        <div className="relative w-full h-full flex items-center justify-center" style={{
          transform: "rotate(-15deg)",
        }}>
          {/* Ring back layer */}
          <div className="absolute" style={{
            width: "100%",
            height: "35%",
            top: "32%",
            borderRadius: "50%",
            border: isLight
              ? "2px solid rgba(180,160,120,0.2)"
              : "2px solid rgba(220,190,130,0.25)",
            background: "transparent",
            zIndex: 1,
          }} />

          {/* Planet body */}
          <div className="relative" style={{
            width: "50%",
            height: "70%",
            borderRadius: "50%",
            background: isLight
              ? "radial-gradient(circle at 35% 30%, #e8dcc4 0%, #d4c4a0 35%, #c0a878 65%, #b09868 100%)"
              : "radial-gradient(circle at 35% 30%, #f0d090 0%, #d4a850 35%, #b08030 65%, #8a6020 100%)",
            boxShadow: isLight
              ? "inset -10px -8px 16px rgba(0,0,0,0.06), 0 0 40px rgba(200,170,100,0.08)"
              : "inset -10px -8px 16px rgba(0,0,0,0.3), 0 0 50px rgba(200,170,100,0.12)",
            zIndex: 3,
            opacity: isLight ? 0.55 : 0.8,
          }} />

          {/* Ring front layer */}
          <div className="absolute" style={{
            width: "100%",
            height: "35%",
            top: "32%",
            borderRadius: "50%",
            zIndex: 5,
            background: "transparent",
            borderTop: "none",
            borderLeft: "none",
            borderRight: isLight
              ? "1.5px solid rgba(180,160,120,0.15)"
              : "1.5px solid rgba(220,190,130,0.2)",
            borderBottom: isLight
              ? "3px solid rgba(180,160,120,0.25)"
              : "3px solid rgba(220,190,130,0.35)",
            clipPath: "inset(50% 0 0 0)",
          }} />

          {/* Ring gradient overlay - front */}
          <div className="absolute" style={{
            width: "100%",
            height: "35%",
            top: "32%",
            borderRadius: "50%",
            zIndex: 4,
            background: isLight
              ? "linear-gradient(90deg, transparent 15%, rgba(200,180,130,0.08) 30%, rgba(200,180,130,0.12) 50%, rgba(200,180,130,0.08) 70%, transparent 85%)"
              : "linear-gradient(90deg, transparent 15%, rgba(220,190,130,0.1) 30%, rgba(220,190,130,0.15) 50%, rgba(220,190,130,0.1) 70%, transparent 85%)",
            clipPath: "inset(50% 0 0 0)",
          }} />
        </div>
      </div>

      {/* Scan lines - dark only */}
      {!isLight && (
        <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
          <div className="absolute w-full h-[1px] bg-primary animate-scan-line-1" />
        </div>
      )}

      {/* Soft vignette */}
      <div className="absolute inset-0" style={{
        background: isLight
          ? "radial-gradient(ellipse at center, transparent 0%, transparent 65%, rgba(248,250,252,0.5) 100%)"
          : "radial-gradient(ellipse at center, transparent 0%, transparent 45%, rgba(2,4,8,0.5) 100%)",
      }} />

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-background via-background/50 to-transparent" />

      <style>{`
        @keyframes scan-line-1 { 0% { top: -1px; } 100% { top: 100%; } }
        .animate-scan-line-1 { animation: scan-line-1 8s linear infinite; }
        @keyframes nebula-drift {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(15px, -8px); }
        }
        .animate-nebula-drift { animation: nebula-drift 25s ease-in-out infinite; }
        @keyframes planet-float-1 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes planet-float-2 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes planet-float-3 {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .animate-planet-float-1 { animation: planet-float-1 10s ease-in-out infinite; }
        .animate-planet-float-2 { animation: planet-float-2 12s ease-in-out infinite 2s; }
        .animate-planet-float-3 { animation: planet-float-3 14s ease-in-out infinite 1s; }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
