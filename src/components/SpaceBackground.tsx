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
      size: Math.random() * 1.4 + 0.3,
      base: Math.random() * 0.5 + 0.2,
      speed: Math.random() * 0.002 + 0.001,
      blue: Math.random() < 0.2,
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

  if (isLight) {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        {/* Warm gradient base */}
        <div className="absolute inset-0" style={{
          background: "linear-gradient(180deg, hsl(220 30% 97%) 0%, hsl(210 25% 94%) 30%, hsl(200 20% 92%) 60%, hsl(215 28% 95%) 100%)",
        }} />
        {/* Soft blue center glow */}
        <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-[900px] h-[600px]" style={{
          background: "radial-gradient(ellipse, hsl(210 60% 88% / 0.5) 0%, transparent 65%)",
          filter: "blur(60px)",
        }} />
        {/* Accent glow */}
        <div className="absolute top-[60%] left-[20%] w-[500px] h-[400px]" style={{
          background: "radial-gradient(circle, hsl(190 70% 85% / 0.3) 0%, transparent 60%)",
          filter: "blur(70px)",
        }} />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      <div className="absolute inset-0" style={{ background: "#0a0e1a" }} />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Nebula clouds */}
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

      {/* Animated horizontal scan lines */}
      <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
        <div className="absolute w-full h-[1px] bg-primary animate-scan-line-1" />
        <div className="absolute w-full h-[1px] bg-primary animate-scan-line-2" />
      </div>

      {/* Planet orb */}
      <div className="absolute left-1/2 -translate-x-1/2" style={{
        bottom: "-340px", width: "700px", height: "700px", borderRadius: "50%",
        background: "radial-gradient(circle at 50% 30%, rgba(59,142,248,0.15) 0%, rgba(26,111,244,0.08) 30%, rgba(10,20,45,0.9) 60%, #020408 80%)",
        boxShadow: "0 0 80px rgba(59,142,248,0.3), 0 0 160px rgba(59,142,248,0.15)",
      }} />
      <div className="absolute left-1/2 -translate-x-1/2" style={{
        bottom: "-100px", width: "900px", height: "200px",
        background: "radial-gradient(ellipse 100% 100% at 50% 100%, rgba(59,142,248,0.2) 0%, rgba(26,111,244,0.08) 40%, transparent 70%)",
        filter: "blur(30px)",
      }} />

      {/* Orbital rings */}
      <div className="absolute left-1/2 -translate-x-1/2 bottom-[-60px]" style={{ width: "560px", height: "560px" }}>
        {[
          { size: 280, dur: "20s", dir: "normal" },
          { size: 380, dur: "30s", dir: "reverse" },
          { size: 480, dur: "40s", dir: "normal" },
        ].map((ring, i) => (
          <div key={i} className="absolute left-1/2 top-1/2" style={{
            width: `${ring.size}px`, height: `${ring.size}px`,
            marginLeft: `-${ring.size / 2}px`, marginTop: `-${ring.size / 2}px`,
            border: "1px solid rgba(59,142,248,0.15)",
            borderRadius: "50%",
            animation: `spin ${ring.dur} linear infinite ${ring.dir}`,
          }} />
        ))}
      </div>

      {/* Vignette */}
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at center, transparent 0%, transparent 45%, rgba(2,4,8,0.5) 100%)",
      }} />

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
      `}</style>
    </div>
  );
};

export default SpaceBackground;
