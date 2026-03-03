import { useEffect, useRef, useCallback } from "react";
import { useTheme } from "@/hooks/useTheme";

const STAR_COUNT = 300;

const SpaceBackground = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const isLight = theme === "light";

  // Canvas starfield
  const starsRef = useRef<{ x: number; y: number; size: number; base: number; speed: number; blue: boolean }[]>([]);

  const initStars = useCallback((w: number, h: number) => {
    starsRef.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 1.6 + 0.4,
      base: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.002 + 0.001,
      blue: Math.random() < 0.15,
    }));
  }, []);

  useEffect(() => {
    if (isLight) return;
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
        const twinkle = Math.sin(t * s.speed * Math.PI * 2) * 0.3 + 0.7;
        const alpha = s.base * twinkle;
        if (s.blue) {
          ctx.fillStyle = `rgba(77,166,255,${alpha})`;
        } else {
          ctx.fillStyle = `rgba(200,220,255,${alpha})`;
        }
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
        <div
          className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[800px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse, hsl(216 60% 88% / 0.5) 0%, transparent 65%)",
            filter: "blur(60px)",
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  // ─── Dark mode — ASTERU Design ───
  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep #020408 base */}
      <div className="absolute inset-0" style={{ background: "#020408" }} />

      {/* Canvas starfield */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Nebula clouds — ASTERU colors */}
      <div
        className="absolute -top-20 right-[-5%] w-[900px] h-[600px]"
        style={{
          background: "radial-gradient(ellipse at 65% 35%, rgba(108,61,232,0.12) 0%, rgba(108,61,232,0.04) 40%, transparent 65%)",
          filter: "blur(90px)",
        }}
      />
      <div
        className="absolute top-[25%] left-[-10%] w-[700px] h-[500px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(26,111,244,0.15) 0%, rgba(26,111,244,0.05) 40%, transparent 65%)",
          filter: "blur(100px)",
        }}
      />
      <div
        className="absolute bottom-[20%] right-[10%] w-[600px] h-[400px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(6,214,247,0.08) 0%, transparent 60%)",
          filter: "blur(80px)",
        }}
      />

      {/* ═══ PLANET ORB — half-dome at bottom of hero ═══ */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: "-340px",
          width: "700px",
          height: "700px",
          borderRadius: "50%",
          background: "radial-gradient(circle at 50% 30%, rgba(59,142,248,0.15) 0%, rgba(26,111,244,0.08) 30%, rgba(10,20,45,0.9) 60%, #020408 80%)",
          boxShadow: "0 0 80px rgba(59,142,248,0.3), 0 0 160px rgba(59,142,248,0.15), 0 0 300px rgba(26,111,244,0.08)",
        }}
      />

      {/* Planet atmospheric glow */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: "-100px",
          width: "900px",
          height: "200px",
          background: "radial-gradient(ellipse 100% 100% at 50% 100%, rgba(59,142,248,0.2) 0%, rgba(26,111,244,0.08) 40%, transparent 70%)",
          filter: "blur(30px)",
        }}
      />

      {/* ═══ ORBITAL RINGS ═══ */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[-60px]" style={{ width: "560px", height: "560px" }}>
        {[
          { size: 280, dur: "20s", dir: "normal" },
          { size: 380, dur: "30s", dir: "reverse" },
          { size: 480, dur: "40s", dir: "normal" },
        ].map((ring, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-1/2"
            style={{
              width: `${ring.size}px`,
              height: `${ring.size}px`,
              marginLeft: `-${ring.size / 2}px`,
              marginTop: `-${ring.size / 2}px`,
              border: "1px solid rgba(59,142,248,0.2)",
              borderRadius: "50%",
              animation: `spin ${ring.dur} linear infinite ${ring.dir}`,
              transformOrigin: "center center",
            }}
          />
        ))}
      </div>

      {/* ═══ RADIAL SECTION GLOWS ═══ */}
      {/* Features section glow */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: "110vh",
          width: "1000px",
          height: "600px",
          background: "radial-gradient(ellipse at 50% 50%, rgba(26,111,244,0.12) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />
      {/* CTA section glow */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: "280vh",
          width: "800px",
          height: "500px",
          background: "radial-gradient(ellipse at 50% 50%, rgba(108,61,232,0.1) 0%, transparent 65%)",
          pointerEvents: "none",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 45%, rgba(2,4,8,0.5) 100%)",
        }}
      />

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SpaceBackground;
