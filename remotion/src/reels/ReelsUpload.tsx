import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

export const ReelsUpload: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleO = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [0, 12], [20, 0], { extrapolateRight: "clamp" });

  // File flies in
  const fileY = interpolate(frame, [15, 40], [-300, 0], { extrapolateRight: "clamp" });
  const fileO = interpolate(frame, [15, 28], [0, 1], { extrapolateRight: "clamp" });

  // Progress bar
  const progress = interpolate(frame, [45, 75], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Checkmark
  const checkScale = spring({ frame: frame - 80, fps, config: { damping: 12 } });
  const checkO = interpolate(frame, [78, 83], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Stats row
  const statsO = interpolate(frame, [88, 100], [0, 1], { extrapolateRight: "clamp" });
  const statsY = interpolate(frame, [88, 100], [15, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center", padding: 50 }}>
      <p style={{
        fontSize: 22, fontWeight: 600, color: "#7C3AED",
        letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 40,
        opacity: titleO, transform: `translateY(${titleY}px)`,
      }}>Upload Your Data</p>

      {/* Upload zone */}
      <div style={{
        width: 800, height: 400, position: "relative",
        background: "rgba(255,255,255,0.02)",
        border: `2px dashed rgba(124,58,237,${frame > 45 ? 0.8 : 0.3})`,
        borderRadius: 28, display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center", gap: 16,
      }}>
        {/* File icon */}
        <div style={{
          opacity: fileO, transform: `translateY(${fileY}px)`,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
        }}>
          <svg width="90" height="90" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
            <path d="M14 2v6h6" /><path d="M12 18v-6" /><path d="m9 15 3-3 3 3" />
          </svg>
          <span style={{ fontSize: 20, color: "#CBD5E1" }}>sales_data.csv — 300K rows</span>
        </div>

        {/* Progress */}
        {frame > 45 && (
          <div style={{
            position: "absolute", bottom: 40, left: 50, right: 50,
            height: 10, background: "rgba(255,255,255,0.08)", borderRadius: 5,
          }}>
            <div style={{
              width: `${progress}%`, height: "100%",
              background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
              borderRadius: 5, boxShadow: "0 0 16px rgba(124,58,237,0.5)",
            }} />
          </div>
        )}

        {/* Check */}
        {frame > 78 && (
          <div style={{
            position: "absolute", top: -22, right: -22,
            width: 52, height: 52, borderRadius: "50%", background: "#22C55E",
            display: "flex", justifyContent: "center", alignItems: "center",
            opacity: checkO, transform: `scale(${checkScale})`,
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        )}
      </div>

      {/* Stats */}
      {frame > 88 && (
        <div style={{
          display: "flex", gap: 50, marginTop: 35,
          opacity: statsO, transform: `translateY(${statsY}px)`,
        }}>
          {[
            { label: "Rows", value: "300,000" },
            { label: "Columns", value: "12" },
            { label: "Parsed", value: "2.1s" },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <p style={{ fontSize: 30, fontWeight: 700, color: "#06B6D4" }}>{s.value}</p>
              <p style={{ fontSize: 16, color: "#94A3B8" }}>{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
