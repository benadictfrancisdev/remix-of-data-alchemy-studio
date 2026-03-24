import { AbsoluteFill, useCurrentFrame, interpolate, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });
const { fontFamily: mono } = loadMono("normal", { weights: ["400"], subsets: ["latin"] });

const lines = [
  "> Scanning 12,450 rows...",
  "> Detecting data types...",
  "> Running correlation analysis...",
  "> Identifying anomalies...",
  "> Generating trend forecasts...",
  "> Building visualizations...",
  "> ✅ Analysis complete in 8.3 seconds",
];

export const Scene5Analysis = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headO = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <h1 style={{
        fontSize: 36, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, marginBottom: 40,
      }}>Step 2 — AutoAnalyst Runs 50+ Analysis Types</h1>

      <div style={{ display: "flex", gap: 50, alignItems: "flex-start" }}>
        {/* Terminal */}
        <div style={{
          width: 520, padding: 24,
          background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 16,
        }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FBBF24" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E" }} />
          </div>
          {lines.map((line, i) => {
            const delay = 15 + i * 12;
            const chars = Math.floor(interpolate(frame, [delay, delay + 10], [0, line.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
            const isComplete = line.startsWith("> ✅");
            return (
              <p key={i} style={{
                fontFamily: mono, fontSize: 15,
                color: isComplete ? "#22C55E" : "#06B6D4",
                margin: "4px 0",
                opacity: frame >= delay ? 1 : 0,
              }}>{line.slice(0, chars)}{frame >= delay && chars < line.length ? "▌" : ""}</p>
            );
          })}
        </div>

        {/* Charts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Revenue Trend", delay: 50, color: "#7C3AED" },
            { label: "Top Products", delay: 65, color: "#06B6D4" },
            { label: "Regional Heat", delay: 80, color: "#8B5CF6" },
          ].map((chart, i) => {
            const o = interpolate(frame, [chart.delay, chart.delay + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const y = interpolate(frame, [chart.delay, chart.delay + 12], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={i} style={{
                opacity: o, transform: `translateY(${y}px)`,
                width: 320, padding: 16,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12,
              }}>
                <p style={{ fontSize: 13, color: "#94A3B8", marginBottom: 8 }}>{chart.label}</p>
                <svg width="280" height="50" viewBox="0 0 280 50">
                  {i === 0 && (
                    <polyline
                      points={Array.from({ length: 10 }, (_, j) => {
                        const x = j * 31;
                        const y = 40 - Math.sin(j * 0.6 + 1) * 20 - j * 2;
                        return `${x},${y}`;
                      }).join(" ")}
                      fill="none" stroke={chart.color} strokeWidth="2"
                    />
                  )}
                  {i === 1 && Array.from({ length: 6 }, (_, j) => {
                    const h = 15 + Math.sin(j + 2) * 15 + 10;
                    return <rect key={j} x={j * 46 + 5} y={50 - h} width="30" height={h} rx="4" fill={chart.color} opacity="0.8" />;
                  })}
                  {i === 2 && Array.from({ length: 20 }, (_, j) => {
                    const row = Math.floor(j / 5);
                    const col = j % 5;
                    const v = 0.3 + Math.sin(j * 0.7) * 0.4;
                    return <rect key={j} x={col * 56} y={row * 14} width="50" height="10" rx="2" fill={chart.color} opacity={v} />;
                  })}
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      <p style={{
        fontSize: 18, color: "#94A3B8", marginTop: 30,
        opacity: interpolate(frame, [95, 110], [0, 1], { extrapolateRight: "clamp" }),
      }}>No code. No SQL. No waiting. Just answers.</p>
    </AbsoluteFill>
  );
};
