import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });

const features = [
  { icon: "🤖", label: "AutoAnalyst Engine" },
  { icon: "🔬", label: "AutoScientist Engine" },
  { icon: "💬", label: "Ask in Plain English" },
  { icon: "📊", label: "Auto Charts & Reports" },
  { icon: "🎯", label: "Decision Intelligence" },
  { icon: "🔗", label: "Any Data Source" },
];

export const Scene3Solution = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headO = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  const headY = interpolate(frame, [0, 20], [30, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <h1 style={{
        fontSize: 44, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, transform: `translateY(${headY}px)`, marginBottom: 60,
      }}>Meet SpaceForge — Your Autonomous AI Data Brain</h1>

      <div style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24,
        maxWidth: 1100,
      }}>
        {features.map((f, i) => {
          const delay = 20 + i * 10;
          const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 120 } });
          const o = interpolate(frame, [delay, delay + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const glow = Math.sin(frame * 0.04 + i) * 0.15 + 0.15;
          return (
            <div key={i} style={{
              opacity: o, transform: `scale(${s})`,
              padding: "20px 28px",
              background: "rgba(255,255,255,0.05)",
              border: `1px solid rgba(124,58,237,${0.3 + glow})`,
              borderRadius: 16,
              display: "flex", alignItems: "center", gap: 14,
              boxShadow: `0 0 20px rgba(124,58,237,${glow})`,
            }}>
              <span style={{ fontSize: 32 }}>{f.icon}</span>
              <span style={{ fontSize: 20, color: "#E2E8F0", fontWeight: 600 }}>{f.label}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
