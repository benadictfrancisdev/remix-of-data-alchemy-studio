/** Decorative planets, rocket and floating mini dashboards around the hero dial. Sample figures are labelled. */
const spark = [12, 18, 14, 22, 19, 27, 25, 33];

function Sparkline() {
  const max = Math.max(...spark);
  const pts = spark.map((v, i) => `${(i / (spark.length - 1)) * 100},${30 - (v / max) * 26}`).join(" ");
  return (
    <svg viewBox="0 0 100 32" className="h-8 w-full">
      <polyline points={pts} fill="none" stroke="var(--sf-silver-blue)" strokeWidth="1.5" className="sf-draw-line" pathLength={1} />
    </svg>
  );
}

export default function OrbitScene() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {/* Orbits with planets */}
      <div className="sf-orbit sf-orbit-1"><span className="sf-planet sf-planet-a" /></div>
      <div className="sf-orbit sf-orbit-2"><span className="sf-planet sf-planet-b"><span className="sf-planet-ring" /></span></div>
      <div className="sf-orbit sf-orbit-3"><span className="sf-planet sf-planet-c" /></div>

      {/* Rocket on a launch arc */}
      <div className="sf-rocket">
        <svg viewBox="0 0 24 48" width="14" height="28">
          <path d="M12 2 C17 8 18 18 17 30 H7 C6 18 7 8 12 2 Z" fill="#D9E3EF" />
          <circle cx="12" cy="14" r="2.5" fill="#0E1116" stroke="#AECDF2" />
          <path d="M7 24 L3 34 L7 31 Z M17 24 L21 34 L17 31 Z" fill="#6F93BD" />
          <path className="sf-flame" d="M9 31 L12 44 L15 31 Z" fill="#AECDF2" />
        </svg>
        <span className="sf-rocket-trail" />
      </div>

      {/* Floating mini dashboards (desktop) */}
      <div className="sf-float-card left-[2%] top-[18%] hidden lg:block w-44">
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Sample · Weekly orders</p>
        <p className="mt-1 text-lg font-semibold text-foreground tabular-nums">+175%</p>
        <Sparkline />
      </div>
      <div className="sf-float-card right-[2%] top-[14%] hidden lg:block w-44" style={{ animationDelay: "-2s" }}>
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Sample · Channel mix</p>
        <div className="mt-2 flex items-center gap-3">
          <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
            <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--secondary))" strokeWidth="5" />
            <circle cx="18" cy="18" r="14" fill="none" stroke="var(--sf-silver-blue)" strokeWidth="5" strokeDasharray="54 88" />
            <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--foreground) / 0.5)" strokeWidth="5" strokeDasharray="22 88" strokeDashoffset="-54" />
          </svg>
          <ul className="font-mono text-[10px] text-muted-foreground space-y-0.5">
            <li>Online 61%</li><li>Store 25%</li><li>Other 14%</li>
          </ul>
        </div>
      </div>
      <div className="sf-float-card left-[5%] top-[52%] hidden xl:block w-48 font-mono text-[10px]" style={{ animationDelay: "-4s" }}>
        <p className="uppercase tracking-[0.14em] text-muted-foreground text-[9px]">Sample · Correlation</p>
        <p className="mt-1 text-foreground">r(price, units) = −0.72</p>
        <p className="text-muted-foreground">p &lt; 0.01 · n = 240</p>
      </div>
      <div className="sf-float-card right-[5%] top-[50%] hidden xl:block w-48 font-mono text-[10px]" style={{ animationDelay: "-1s" }}>
        <p className="uppercase tracking-[0.14em] text-muted-foreground text-[9px]">Sample · Anomaly scan</p>
        <p className="mt-1 text-foreground">z = 3.4 · Week 37</p>
        <div className="mt-1.5 h-1 bg-secondary"><div className="sf-progress h-full" /></div>
      </div>
    </div>
  );
}
