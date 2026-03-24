import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });

const painPoints = [
  "Weeks waiting for analyst reports",
  "BI tools need SQL experts",
  "Decisions made on gut feel, not data",
];

export const Scene2Problem = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headO = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      {/* Headline */}
      <h1 style={{
        fontSize: 48, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, marginBottom: 60,
        textShadow: "0 0 30px rgba(239,68,68,0.3)",
      }}>Data is everywhere. Answers are nowhere.</h1>

      {/* Pain points */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {painPoints.map((p, i) => {
          const delay = 25 + i * 20;
          const s = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 200 } });
          const o = interpolate(frame, [delay, delay + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 16,
              opacity: o, transform: `translateX(${interpolate(s, [0, 1], [-100, 0])})`,
            }}>
              <span style={{ fontSize: 32, color: "#EF4444" }}>✗</span>
              <span style={{
                fontSize: 28, color: "#E2E8F0",
                padding: "12px 24px",
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 12,
              }}>{p}</span>
            </div>
          );
        })}
      </div>

      {/* Frustrated person icon */}
      <div style={{
        position: "absolute", right: 200, top: "30%",
        opacity: interpolate(frame, [10, 30], [0, 0.6], { extrapolateRight: "clamp" }),
      }}>
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="1.5">
          <circle cx="12" cy="8" r="4" />
          <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
        </svg>
        {["?", "?", "?"].map((q, i) => (
          <span key={i} style={{
            position: "absolute",
            top: -20 + i * 15, left: 90 + i * 20,
            fontSize: 24, color: "#FBBF24",
            transform: `rotate(${Math.sin(frame * 0.05 + i) * 15}deg)`,
          }}>{q}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
