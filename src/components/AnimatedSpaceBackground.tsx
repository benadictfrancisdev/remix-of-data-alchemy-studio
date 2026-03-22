import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";

interface Star {
  x: number; y: number; z: number;
  size: number; opacity: number;
  twinkleSpeed: number; twinkleOffset: number;
  color: string;
}

interface ShootingStar {
  x: number; y: number;
  vx: number; vy: number;
  length: number; opacity: number;
  life: number; maxLife: number;
}

interface Nebula {
  x: number; y: number;
  radius: number; color: string; opacity: number;
}

const STAR_COLORS_DARK = ["#ffffff","#cce4ff","#ffe8cc","#e0ccff","#ccffe8","#ffd6e0"];
const STAR_COLORS_LIGHT = ["#1a3a6b","#0d2d8a","#2a1a5e","#1a4a6b","#0a2060"];

export default function AnimatedSpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const isLight = theme === "light";
  const animFrameRef = useRef<number>(0);
  const starsRef = useRef<Star[]>([]);
  const shootingStarsRef = useRef<ShootingStar[]>([]);
  const nebulasRef = useRef<Nebula[]>([]);
  const timeRef = useRef(0);
  const lastShootingRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initScene();
    };

    const initScene = () => {
      const W = canvas.width, H = canvas.height;
      const colors = isLight ? STAR_COLORS_LIGHT : STAR_COLORS_DARK;

      // Stars — 3 layers (far/mid/near) for parallax depth
      starsRef.current = Array.from({ length: isLight ? 80 : 220 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        z: Math.random(),
        size: Math.random() * 2.2 + 0.3,
        opacity: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.025 + 0.008,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      }));

      // Nebula clouds
      nebulasRef.current = [
        { x: W * 0.15, y: H * 0.25, radius: W * 0.22, color: isLight ? "#3b82f6" : "#6366f1", opacity: isLight ? 0.04 : 0.06 },
        { x: W * 0.82, y: H * 0.6,  radius: W * 0.18, color: isLight ? "#0ea5e9" : "#8b5cf6", opacity: isLight ? 0.03 : 0.05 },
        { x: W * 0.5,  y: H * 0.88, radius: W * 0.25, color: isLight ? "#6366f1" : "#06b6d4", opacity: isLight ? 0.025 : 0.04 },
        { x: W * 0.7,  y: H * 0.15, radius: W * 0.15, color: isLight ? "#8b5cf6" : "#f59e0b", opacity: isLight ? 0.02 : 0.03 },
      ];

      shootingStarsRef.current = [];
    };

    const spawnShootingStar = () => {
      const W = canvas.width, H = canvas.height;
      const angle = (Math.random() * 30 + 15) * (Math.PI / 180);
      shootingStarsRef.current.push({
        x: Math.random() * W * 0.8,
        y: Math.random() * H * 0.3,
        vx: Math.cos(angle) * (6 + Math.random() * 8),
        vy: Math.sin(angle) * (3 + Math.random() * 4),
        length: 80 + Math.random() * 120,
        opacity: 1,
        life: 0,
        maxLife: 60 + Math.random() * 40,
      });
    };

    const draw = (t: number) => {
      timeRef.current = t * 0.001;
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Nebula
      for (const n of nebulasRef.current) {
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
        grad.addColorStop(0, `${n.color}${Math.round(n.opacity * 255).toString(16).padStart(2,"0")}`);
        grad.addColorStop(0.5, `${n.color}${Math.round(n.opacity * 0.4 * 255).toString(16).padStart(2,"0")}`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stars with twinkle
      for (const s of starsRef.current) {
        const tw = Math.sin(timeRef.current * s.twinkleSpeed * 60 + s.twinkleOffset);
        const op = s.opacity * (0.65 + tw * 0.35);
        const sz = s.size * (0.85 + tw * 0.15);
        ctx.globalAlpha = Math.max(0, Math.min(1, op));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, sz, 0, Math.PI * 2);
        ctx.fill();

        // Glow on brighter stars
        if (s.size > 1.5 && op > 0.6 && !isLight) {
          ctx.globalAlpha = op * 0.25;
          ctx.beginPath();
          ctx.arc(s.x, s.y, sz * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Shooting stars (dark mode only)
      if (!isLight) {
        const now = t;
        if (now - lastShootingRef.current > 3500 + Math.random() * 4000) {
          spawnShootingStar();
          lastShootingRef.current = now;
        }
        shootingStarsRef.current = shootingStarsRef.current.filter(ss => ss.life < ss.maxLife);
        for (const ss of shootingStarsRef.current) {
          const progress = ss.life / ss.maxLife;
          const alpha = progress < 0.2 ? progress / 0.2 : (1 - progress) / 0.8;
          const grad = ctx.createLinearGradient(
            ss.x - ss.vx * (ss.length / 10), ss.y - ss.vy * (ss.length / 10),
            ss.x, ss.y
          );
          grad.addColorStop(0, `rgba(255,255,255,0)`);
          grad.addColorStop(1, `rgba(200,220,255,${alpha * 0.9})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ss.x - ss.vx * (ss.length / 10), ss.y - ss.vy * (ss.length / 10));
          ctx.lineTo(ss.x, ss.y);
          ctx.stroke();
          ss.x += ss.vx;
          ss.y += ss.vy;
          ss.life++;
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [isLight]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ opacity: isLight ? 0.45 : 0.85 }}
      aria-hidden="true"
    />
  );
}
