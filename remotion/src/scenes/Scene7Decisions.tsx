import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

const cards = [
  { icon: "🚀", title: "Increase North India inventory by 20%", sub: "Expected ROI: +₹4.2L next month", conf: 92 },
  { icon: "⚠️", title: "Mumbai pricing needs review", sub: "Competitor gap widening", conf: 78 },
  { icon: "📅", title: "Reorder trigger: Delhi warehouse hits 15% stock", sub: "By Nov 3", conf: 85 },
];

export const Scene7Decisions = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headO = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <h1 style={{
        fontSize: 36, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, marginBottom: 40,
      }}>Decision Intelligence — Insight to Action</h1>

      <div style={{ display: "flex", gap: 24 }}>
        {cards.map((c, i) => {
          const delay = 10 + i * 12;
          const s = spring({ frame: frame - delay, fps, config: { damping: 15 } });
          const o = interpolate(frame, [delay, delay + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const confWidth = interpolate(frame, [delay + 10, delay + 30], [0, c.conf], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{
              opacity: o, transform: `scale(${s})`,
              width: 340, padding: 24,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 16,
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#22C55E",
                background: "rgba(34,197,94,0.1)", padding: "4px 10px",
                borderRadius: 6, display: "inline-block", marginBottom: 12,
              }}>Recommended Action</div>
              <p style={{ fontSize: 14, marginBottom: 4 }}>{c.icon}</p>
              <p style={{ fontSize: 18, fontWeight: 700, color: "white", marginBottom: 6 }}>{c.title}</p>
              <p style={{ fontSize: 14, color: "#94A3B8", marginBottom: 14 }}>{c.sub}</p>
              <div style={{ height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 3 }}>
                <div style={{
                  width: `${confWidth}%`, height: "100%",
                  background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
                  borderRadius: 3,
                }} />
              </div>
              <p style={{ fontSize: 12, color: "#06B6D4", marginTop: 4 }}>{Math.round(confWidth)}% confidence</p>
            </div>
          );
        })}
      </div>

      <p style={{
        fontSize: 16, color: "#94A3B8", marginTop: 30,
        opacity: interpolate(frame, [60, 75], [0, 1], { extrapolateRight: "clamp" }),
      }}>SpaceForge tells you exactly what to do next.</p>
    </AbsoluteFill>
  );
};
