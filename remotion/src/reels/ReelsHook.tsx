import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });

export const ReelsHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const line1O = interpolate(frame, [5, 20], [0, 1], { extrapolateRight: "clamp" });
  const line1Y = interpolate(frame, [5, 20], [40, 0], { extrapolateRight: "clamp" });

  const line2O = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const line2Y = interpolate(frame, [25, 40], [40, 0], { extrapolateRight: "clamp" });

  const logoScale = spring({ frame: frame - 55, fps, config: { damping: 15 } });
  const logoO = interpolate(frame, [55, 65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const urlO = interpolate(frame, [70, 82], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center", padding: 60 }}>
      <div style={{ textAlign: "center" }}>
        <p style={{
          fontSize: 52, fontWeight: 700, color: "#F1F5F9", lineHeight: 1.3,
          opacity: line1O, transform: `translateY(${line1Y}px)`,
        }}>
          Stop reading<br />dashboards.
        </p>
        <p style={{
          fontSize: 52, fontWeight: 700, lineHeight: 1.3, marginTop: 20,
          opacity: line2O, transform: `translateY(${line2Y}px)`,
          background: "linear-gradient(135deg, #7C3AED, #3B82F6, #06B6D4)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>
          Start making<br />decisions.
        </p>

        {/* Logo mark */}
        <div style={{
          marginTop: 60, opacity: logoO,
          transform: `scale(${logoScale})`,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
        }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5">
            <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5" />
            <line x1="12" y1="22" x2="12" y2="15.5" />
            <polyline points="22 8.5 12 15.5 2 8.5" />
          </svg>
          <span style={{
            fontSize: 20, fontWeight: 400, color: "rgba(148,163,184,0.7)",
            letterSpacing: "0.2em", textTransform: "uppercase", opacity: urlO,
          }}>
            spaceforge.in
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
