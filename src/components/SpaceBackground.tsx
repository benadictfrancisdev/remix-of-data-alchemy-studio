import { useEffect, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    // Stars
    const starCount = 180;
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      speed: Math.random() * 0.15 + 0.02,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    }));

    // Shooting stars
    const shootingStars: {
      x: number; y: number; vx: number; vy: number;
      life: number; maxLife: number; length: number;
    }[] = [];

    let lastShoot = 0;

    const isDark = theme === "dark";

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);

      // ── ARC GLOW ──
      const arcCenterX = w / 2;
      const arcCenterY = h * 0.85;
      const arcRadius = Math.min(w * 0.6, 500);

      if (isDark) {
        // Dark mode: cyan-blue arc glow
        const arcGrad = ctx.createRadialGradient(arcCenterX, arcCenterY, arcRadius * 0.3, arcCenterX, arcCenterY, arcRadius);
        arcGrad.addColorStop(0, "rgba(0, 200, 255, 0.08)");
        arcGrad.addColorStop(0.5, "rgba(60, 120, 255, 0.04)");
        arcGrad.addColorStop(1, "transparent");
        ctx.fillStyle = arcGrad;
        ctx.fillRect(0, 0, w, h);

        // Arc line
        ctx.beginPath();
        ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI + 0.3, 2 * Math.PI - 0.3);
        const lineGrad = ctx.createLinearGradient(arcCenterX - arcRadius, arcCenterY, arcCenterX + arcRadius, arcCenterY);
        lineGrad.addColorStop(0, "rgba(0, 200, 255, 0)");
        lineGrad.addColorStop(0.3, "rgba(0, 200, 255, 0.3)");
        lineGrad.addColorStop(0.5, "rgba(100, 180, 255, 0.5)");
        lineGrad.addColorStop(0.7, "rgba(0, 200, 255, 0.3)");
        lineGrad.addColorStop(1, "rgba(0, 200, 255, 0)");
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Outer glow for arc
        ctx.beginPath();
        ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI + 0.3, 2 * Math.PI - 0.3);
        ctx.strokeStyle = "rgba(0, 200, 255, 0.08)";
        ctx.lineWidth = 12;
        ctx.stroke();
      } else {
        // Light mode: soft lavender/blue arc glow
        const arcGrad = ctx.createRadialGradient(arcCenterX, arcCenterY, arcRadius * 0.3, arcCenterX, arcCenterY, arcRadius);
        arcGrad.addColorStop(0, "rgba(99, 102, 241, 0.06)");
        arcGrad.addColorStop(0.5, "rgba(147, 130, 220, 0.03)");
        arcGrad.addColorStop(1, "transparent");
        ctx.fillStyle = arcGrad;
        ctx.fillRect(0, 0, w, h);

        // Arc line
        ctx.beginPath();
        ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI + 0.3, 2 * Math.PI - 0.3);
        const lineGrad = ctx.createLinearGradient(arcCenterX - arcRadius, arcCenterY, arcCenterX + arcRadius, arcCenterY);
        lineGrad.addColorStop(0, "rgba(99, 102, 241, 0)");
        lineGrad.addColorStop(0.3, "rgba(99, 102, 241, 0.15)");
        lineGrad.addColorStop(0.5, "rgba(147, 130, 220, 0.25)");
        lineGrad.addColorStop(0.7, "rgba(99, 102, 241, 0.15)");
        lineGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(arcCenterX, arcCenterY, arcRadius, Math.PI + 0.3, 2 * Math.PI - 0.3);
        ctx.strokeStyle = "rgba(99, 102, 241, 0.04)";
        ctx.lineWidth = 20;
        ctx.stroke();
      }

      // ── STARS ──
      for (const star of stars) {
        star.y -= star.speed;
        star.twinkle += star.twinkleSpeed;
        if (star.y < -5) {
          star.y = h + 5;
          star.x = Math.random() * w;
        }

        const alpha = isDark
          ? 0.3 + Math.sin(star.twinkle) * 0.3 + 0.2
          : 0.08 + Math.sin(star.twinkle) * 0.06 + 0.04;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r * (isDark ? 1 : 0.6), 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(200, 220, 255, ${alpha})`
          : `rgba(99, 102, 241, ${alpha})`;
        ctx.fill();
      }

      // ── SHOOTING STARS ──
      if (isDark && time - lastShoot > 4000 + Math.random() * 6000) {
        lastShoot = time;
        const angle = Math.PI * 0.15 + Math.random() * 0.3;
        shootingStars.push({
          x: Math.random() * w * 0.8,
          y: Math.random() * h * 0.3,
          vx: Math.cos(angle) * (3 + Math.random() * 3),
          vy: Math.sin(angle) * (3 + Math.random() * 3),
          life: 0,
          maxLife: 40 + Math.random() * 30,
          length: 30 + Math.random() * 40,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life++;

        const progress = s.life / s.maxLife;
        const alpha = progress < 0.3 ? progress / 0.3 : 1 - (progress - 0.3) / 0.7;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * (s.length / 5), s.y - s.vy * (s.length / 5));
        const grad = ctx.createLinearGradient(
          s.x, s.y,
          s.x - s.vx * (s.length / 5), s.y - s.vy * (s.length / 5)
        );
        grad.addColorStop(0, `rgba(200, 230, 255, ${alpha * 0.8})`);
        grad.addColorStop(1, `rgba(200, 230, 255, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (s.life >= s.maxLife) shootingStars.splice(i, 1);
      }

      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  return (
    <>
      {/* Base gradient */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        {theme === "light" ? (
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, hsl(220 30% 97%) 0%, hsl(225 25% 95%) 40%, hsl(230 22% 93%) 70%, hsl(225 28% 95%) 100%)",
            }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, #010208 0%, #020412 40%, #010208 100%)",
            }}
          />
        )}
      </div>
      {/* Animated canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{ width: "100%", height: "100%" }}
      />
    </>
  );
};

export default SpaceBackground;
