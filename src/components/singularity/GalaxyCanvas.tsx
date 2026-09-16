import { useEffect, useRef } from "react";

/**
 * Ambient deep-space hero renderer.
 * - Spiral galaxy / black-hole core (slow continuous rotation)
 * - Scattered twinkling starfield with layered parallax
 * - Business-data fragments (line charts, bars, KPI chips, grid slices)
 *   drawn inward along curved paths, dissolving at the core
 * - Clean particles re-emerging opposite the core into a luminous planet
 *
 * All colours are read from CSS custom properties so the palette can be
 * tuned in index.css without touching animation code.
 */

type Palette = {
  core: string;
  coreWarm: string;
  dustCool: string;
  dustWarm: string;
  planet: string;
  planetGlow: string;
  data: string;
  star: string;
};

const readPalette = (el: HTMLElement): Palette => {
  const s = getComputedStyle(el);
  const v = (name: string, fallback: string) => s.getPropertyValue(name).trim() || fallback;
  return {
    core: v("--sf-galaxy-core", "#fff8e7"),
    coreWarm: v("--sf-galaxy-core-warm", "#ffd9a0"),
    dustCool: v("--sf-dust-cool", "#5ec8ff"),
    dustWarm: v("--sf-dust-warm", "#ffb066"),
    planet: v("--sf-planet", "#7c8fff"),
    planetGlow: v("--sf-planet-glow", "#b98bff"),
    data: v("--sf-data-line", "#6ee7ff"),
    star: v("--sf-star", "#e8e8ec"),
  };
};

const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const withAlpha = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

type Fragment = { kind: number; t: number; speed: number; a0: number; r0: number; scale: number; seed: number };

export default function GalaxyCanvas({ active = true }: { active?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = readPalette(canvas);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let mobile = false;
    let dust: { a: number; r: number; size: number; warm: number; op: number; speed: number }[] = [];
    let stars: { x: number; y: number; r: number; op: number; tw: number; depth: number }[] = [];
    let fragments: Fragment[] = [];
    let emitted: { t: number; speed: number; spread: number; seed: number }[] = [];

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mobile = W < 768;

      const dustCount = mobile ? 1100 : 3200;
      const R = Math.min(W, H) * (mobile ? 0.3 : 0.36);
      dust = Array.from({ length: dustCount }, (_, i) => {
        const arm = i % 3;
        const t = Math.pow(rand(i * 1.7), 0.62);
        const spread = (rand(i * 3.1) - 0.5) * (0.42 + t * 0.55);
        return {
          a: (arm * (Math.PI * 2)) / 3 + t * 3.05 + spread,
          r: 0.1 * R + t * R,
          size: 0.35 + rand(i * 5.9) * 1.25,
          warm: rand(i * 7.3),
          op: 0.18 + rand(i * 9.1) * 0.62 * (1 - t * 0.45),
          speed: 1 / (0.6 + t * 1.9),
        };
      });

      const starCount = mobile ? 90 : 220;
      stars = Array.from({ length: starCount }, (_, i) => ({
        x: rand(i * 11.3) * W,
        y: rand(i * 13.7) * H,
        r: 0.35 + rand(i * 17.1) * 1.15,
        op: 0.15 + rand(i * 19.7) * 0.6,
        tw: rand(i * 23.9) * Math.PI * 2,
        depth: 1 + (i % 3),
      }));

      const fragCount = mobile ? 9 : 20;
      fragments = Array.from({ length: fragCount }, (_, i) => ({
        kind: i % 5,
        t: rand(i * 29.3),
        speed: 0.035 + rand(i * 31.1) * 0.035,
        a0: rand(i * 37.7) * Math.PI * 2,
        r0: 0.62 + rand(i * 41.3) * 0.5,
        scale: 0.7 + rand(i * 43.9) * 0.7,
        seed: i,
      }));

      emitted = Array.from({ length: mobile ? 40 : 90 }, (_, i) => ({
        t: rand(i * 47.1),
        speed: 0.12 + rand(i * 53.3) * 0.16,
        spread: (rand(i * 59.7) - 0.5) * 0.55,
        seed: i,
      }));
    };

    /* Curved inbound path: fragment spirals from the rim toward the core. */
    const inbound = (f: Fragment, cx: number, cy: number, R: number) => {
      const e = 1 - Math.pow(1 - f.t, 1.6);
      const r = R * f.r0 * (1 - e) + R * 0.06 * e;
      const a = f.a0 + e * 1.5;
      return { x: cx + Math.cos(a) * r * 1.35, y: cy + Math.sin(a) * r * 0.85, e };
    };

    const drawFragment = (f: Fragment, x: number, y: number, alpha: number, scale: number) => {
      const c = withAlpha(palette.data, alpha);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = 1;
      if (f.kind === 0) {
        ctx.beginPath();
        for (let i = 0; i <= 6; i += 1) {
          const px = -24 + i * 8;
          const py = (rand(f.seed * 3 + i) - 0.5) * 18;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (f.kind === 1) {
        for (let i = 0; i < 5; i += 1) {
          const h = 5 + rand(f.seed * 5 + i) * 18;
          ctx.fillRect(-22 + i * 9, 10 - h, 5, h);
        }
      } else if (f.kind === 2) {
        ctx.strokeRect(-26, -9, 52, 18);
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.fillText(`${(rand(f.seed) * 90 + 8).toFixed(1)}%`, -19, 3);
      } else if (f.kind === 3) {
        for (let r = 0; r < 4; r += 1) ctx.strokeRect(-24, -16 + r * 8, 48, 8);
        for (let c2 = 1; c2 < 3; c2 += 1) {
          ctx.beginPath();
          ctx.moveTo(-24 + c2 * 16, -16);
          ctx.lineTo(-24 + c2 * 16, 16);
          ctx.stroke();
        }
      } else {
        ctx.strokeRect(-24, -15, 48, 30);
        ctx.beginPath();
        ctx.moveTo(-24, -6);
        ctx.lineTo(24, -6);
        ctx.stroke();
        ctx.fillRect(-18, 2, 12, 6);
      }
      ctx.restore();
    };

    const render = (time: number) => {
      if (!activeRef.current) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }
      const t = reduced ? 8 : time * 0.001;
      const R = Math.min(W, H) * (mobile ? 0.3 : 0.36);
      pointer.current.x += (pointer.current.tx - pointer.current.x) * 0.05;
      pointer.current.y += (pointer.current.ty - pointer.current.y) * 0.05;
      const px = reduced ? 0 : pointer.current.x;
      const py = reduced ? 0 : pointer.current.y;
      const cx = W * 0.5 + px * 6;
      const cy = H * (mobile ? 0.26 : 0.46) + py * 6;

      ctx.clearRect(0, 0, W, H);

      /* Starfield */
      for (const s of stars) {
        const tw = 0.72 + Math.sin(t * 1.1 + s.tw) * 0.28;
        ctx.globalAlpha = s.op * (reduced ? 1 : tw);
        ctx.fillStyle = palette.star;
        ctx.beginPath();
        ctx.arc(s.x + px * s.depth * 3, s.y + py * s.depth * 3, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* Outer glow */
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
      glow.addColorStop(0, withAlpha(palette.coreWarm, 0.2));
      glow.addColorStop(0.35, withAlpha(palette.dustCool, 0.06));
      glow.addColorStop(1, withAlpha(palette.dustCool, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.5, 0, Math.PI * 2);
      ctx.fill();

      /* Accretion disc dust — relativistic beaming makes the approaching
         (left) side far brighter than the receding side. */
      const spin = t * 0.05;
      const tilt = -0.22;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      ctx.globalCompositeOperation = "lighter";
      for (const d of dust) {
        const a = d.a + spin * d.speed;
        const rx = Math.cos(a) * d.r * 1.35;
        const ry = Math.sin(a) * d.r * 0.42;
        const x = cx + rx * cosT - ry * sinT;
        const y = cy + rx * sinT + ry * cosT;
        // Doppler boost: brighter and hotter on the approaching limb
        const beam = 0.35 + Math.pow((1 - Math.cos(a)) * 0.5, 1.6) * 1.55;
        ctx.globalAlpha = Math.min(1, d.op * beam);
        ctx.fillStyle = d.warm > 0.55 - beam * 0.12 ? palette.dustWarm : palette.dustCool;
        ctx.beginPath();
        ctx.arc(x, y, d.size * (0.75 + beam * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      /* Inbound business-data fragments */
      for (const f of fragments) {
        if (!reduced) {
          f.t += f.speed * 0.008;
          if (f.t > 1) {
            f.t = 0;
            f.a0 = Math.random() * Math.PI * 2;
            f.r0 = 0.62 + Math.random() * 0.5;
          }
        }
        const p = inbound(f, cx, cy, R);
        const fade = p.e < 0.1 ? p.e / 0.1 : p.e > 0.78 ? Math.max(0, (1 - p.e) / 0.22) : 1;
        drawFragment(f, p.x, p.y, 0.22 * fade, f.scale * (1 - p.e * 0.4));
      }

      /* ── Central world ───────────────────────────────────────────
         A lit planet with atmosphere, dust ring and an orbiting ship. */
      const coreR = R * 0.19;

      // Soft halo of light around the world
      ctx.globalCompositeOperation = "lighter";
      const halo = ctx.createRadialGradient(cx, cy, coreR * 0.9, cx, cy, coreR * 2.7);
      halo.addColorStop(0, withAlpha(palette.coreWarm, 0.32));
      halo.addColorStop(0.35, withAlpha(palette.dustCool, 0.12));
      halo.addColorStop(1, withAlpha(palette.dustCool, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Planet body — lit from the upper left, shadowed on the far limb
      ctx.globalCompositeOperation = "source-over";
      const world = ctx.createRadialGradient(
        cx - coreR * 0.42,
        cy - coreR * 0.44,
        coreR * 0.08,
        cx,
        cy,
        coreR * 1.05,
      );
      world.addColorStop(0, withAlpha(palette.core, 0.95));
      world.addColorStop(0.28, withAlpha(palette.coreWarm, 0.82));
      world.addColorStop(0.62, withAlpha(palette.dustWarm, 0.42));
      world.addColorStop(1, "rgba(6,9,20,0.98)");
      ctx.fillStyle = world;
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fill();

      // Banded cloud detail
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 5; i += 1) {
        const by = cy - coreR * 0.72 + i * coreR * 0.34;
        ctx.globalAlpha = 0.07 + (i % 2) * 0.05;
        ctx.fillStyle = i % 2 === 0 ? palette.dustWarm : palette.dustCool;
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(t * 0.12 + i) * coreR * 0.1, by, coreR * 1.1, coreR * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Atmosphere rim light
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = withAlpha(palette.dustCool, 0.55);
      ctx.lineWidth = Math.max(1, coreR * 0.05);
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.01, 0, Math.PI * 2);
      ctx.stroke();

      // Planetary dust ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt - 0.12);
      ctx.strokeStyle = withAlpha(palette.coreWarm, 0.45);
      ctx.lineWidth = Math.max(1, coreR * 0.07);
      ctx.beginPath();
      ctx.ellipse(0, 0, coreR * 1.72, coreR * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = withAlpha(palette.dustCool, 0.2);
      ctx.lineWidth = Math.max(1, coreR * 0.03);
      ctx.beginPath();
      ctx.ellipse(0, 0, coreR * 2.02, coreR * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* Spaceship on a slow orbit around the world */
      const shipA = reduced ? -0.9 : t * 0.16;
      const shipRx = coreR * 2.45;
      const shipRy = coreR * 0.92;
      const sx = cx + Math.cos(shipA) * shipRx;
      const sy = cy + Math.sin(shipA) * shipRy - coreR * 0.15;
      const heading = Math.atan2(Math.cos(shipA) * shipRy, -Math.sin(shipA) * shipRx);
      const shipS = Math.max(9, coreR * 0.3);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(heading);
      // Engine trail
      const trail = ctx.createLinearGradient(-shipS * 3.4, 0, -shipS * 0.6, 0);
      trail.addColorStop(0, withAlpha(palette.dustCool, 0));
      trail.addColorStop(1, withAlpha(palette.dustCool, 0.6));
      ctx.fillStyle = trail;
      ctx.beginPath();
      ctx.moveTo(-shipS * 3.4, 0);
      ctx.lineTo(-shipS * 0.6, -shipS * 0.17);
      ctx.lineTo(-shipS * 0.6, shipS * 0.17);
      ctx.closePath();
      ctx.fill();
      // Hull
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = withAlpha(palette.star, 0.92);
      ctx.beginPath();
      ctx.moveTo(shipS * 1.15, 0);
      ctx.lineTo(-shipS * 0.5, -shipS * 0.32);
      ctx.lineTo(-shipS * 0.2, 0);
      ctx.lineTo(-shipS * 0.5, shipS * 0.32);
      ctx.closePath();
      ctx.fill();
      // Wings
      ctx.fillStyle = withAlpha(palette.dustCool, 0.75);
      ctx.beginPath();
      ctx.moveTo(-shipS * 0.1, -shipS * 0.1);
      ctx.lineTo(-shipS * 0.85, -shipS * 0.62);
      ctx.lineTo(-shipS * 0.6, -shipS * 0.06);
      ctx.closePath();
      ctx.moveTo(-shipS * 0.1, shipS * 0.1);
      ctx.lineTo(-shipS * 0.85, shipS * 0.62);
      ctx.lineTo(-shipS * 0.6, shipS * 0.06);
      ctx.closePath();
      ctx.fill();
      // Cockpit glow
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = withAlpha(palette.planetGlow, 0.9);
      ctx.beginPath();
      ctx.arc(shipS * 0.35, 0, shipS * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalCompositeOperation = "lighter";

      /* Re-emerging clean particles → new planet */
      const planetX = cx + R * (mobile ? 0.95 : 1.28);
      const planetY = cy + R * 0.42;
      const planetR = R * (mobile ? 0.1 : 0.12);
      for (const em of emitted) {
        if (!reduced) {
          em.t += em.speed * 0.006;
          if (em.t > 1) em.t = 0;
        }
        const e = em.t;
        const mx = cx + (planetX - cx) * e;
        const my = cy + (planetY - cy) * e - Math.sin(e * Math.PI) * R * (0.35 + em.spread);
        ctx.globalAlpha = (e < 0.12 ? e / 0.12 : e > 0.85 ? (1 - e) / 0.15 : 1) * 0.7;
        ctx.fillStyle = em.seed % 3 === 0 ? palette.planetGlow : palette.planet;
        ctx.beginPath();
        ctx.arc(mx, my, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const atmos = ctx.createRadialGradient(planetX, planetY, planetR * 0.4, planetX, planetY, planetR * 2.6);
      atmos.addColorStop(0, withAlpha(palette.planet, 0.5));
      atmos.addColorStop(0.45, withAlpha(palette.planetGlow, 0.14));
      atmos.addColorStop(1, withAlpha(palette.planetGlow, 0));
      ctx.fillStyle = atmos;
      ctx.beginPath();
      ctx.arc(planetX, planetY, planetR * 2.6, 0, Math.PI * 2);
      ctx.fill();

      const body = ctx.createRadialGradient(
        planetX - planetR * 0.35,
        planetY - planetR * 0.35,
        planetR * 0.1,
        planetX,
        planetY,
        planetR,
      );
      body.addColorStop(0, withAlpha(palette.planetGlow, 0.9));
      body.addColorStop(1, withAlpha(palette.planet, 0.25));
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";

      /* Stardust ring + orbiting specks */
      ctx.save();
      ctx.translate(planetX, planetY);
      ctx.rotate(-0.42);
      ctx.strokeStyle = withAlpha(palette.planet, 0.28);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, planetR * 1.85, planetR * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 4; i += 1) {
        const a = t * (0.28 + i * 0.05) + i * 1.6;
        ctx.fillStyle = withAlpha(palette.planetGlow, 0.75);
        ctx.beginPath();
        ctx.arc(planetX + Math.cos(a) * planetR * 1.85, planetY + Math.sin(a) * planetR * 0.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) rafRef.current = requestAnimationFrame(render);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onResize = () => {
      build();
      if (reduced) render(0);
    };

    build();
    if (reduced) {
      render(0);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      rafRef.current = requestAnimationFrame(render);
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className="sf-galaxy-canvas" aria-hidden="true" />;
}
