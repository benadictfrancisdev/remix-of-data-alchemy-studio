import { useEffect, useRef } from "react";

const GLYPHS = ["Σx", "μ", "σ²", "∂y/∂x", "r", "∫", "Δ%", "x̄", "β₁", "ρ", "n", "ŷ", "λ", "∇"];

/** Starfield with drifting scientific notation. Draws one static frame when `still`. */
export default function ScienceField({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0;
    const stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * 0.8 + 0.2 }));
    const glyphs = Array.from({ length: 16 }, (_, i) => ({ x: Math.random(), y: Math.random(), t: GLYPHS[i % GLYPHS.length], v: 0.00008 + Math.random() * 0.00012, a: 0.08 + Math.random() * 0.14 }));
    const resize = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); window.addEventListener("resize", resize);

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const tw = still ? 1 : 0.6 + 0.4 * Math.sin(time * 0.002 * s.z + s.x * 50);
        ctx.fillStyle = `rgba(214,226,242,${0.5 * s.z * tw})`;
        ctx.fillRect(s.x * w, s.y * h, s.z * 1.6, s.z * 1.6);
      }
      ctx.font = "12px 'Geist Mono', monospace";
      for (const g of glyphs) {
        if (!still) { g.y -= g.v * 16; if (g.y < -0.05) { g.y = 1.05; g.x = Math.random(); } }
        ctx.fillStyle = `rgba(174,205,242,${g.a})`;
        ctx.fillText(g.t, g.x * w, g.y * h);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(draw); };
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", vis); };
  }, [still]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none" />;
}
