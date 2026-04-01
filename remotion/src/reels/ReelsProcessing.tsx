import { AbsoluteFill, useCurrentFrame, interpolate, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";

const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

const steps = ["Analyzing columns…", "Detecting patterns…", "Generating insights…"];

export const ReelsProcessing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pulsing AI ring
  const ringScale = interpolate(Math.sin(frame * 0.12), [-1, 1], [0.95, 1.05]);
  const ringRotation = interpolate(frame, [0, 90], [0, 180]);

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      {/* AI processing ring */}
      <div style={{
        width: 180, height: 180, position: "relative",
        transform: `scale(${ringScale})`,
      }}>
        <svg viewBox="0 0 180 180" style={{ position: "absolute", inset: 0, transform: `rotate(${ringRotation}deg)` }}>
          <defs>
            <linearGradient id="aiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="80" fill="none" stroke="url(#aiGrad)" strokeWidth="3"
            strokeDasharray="300 200" />
          <circle cx="90" cy="90" r="65" fill="none" stroke="rgba(124,58,237,0.2)" strokeWidth="1.5"
            strokeDasharray="80 120" />
        </svg>
        <div style={{
          position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center",
        }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5">
            <path d="M12 2a4 4 0 0 1 4 4c0 1.5-.8 2.8-2 3.5v1h-4v-1C8.8 8.8 8 7.5 8 6a4 4 0 0 1 4-4z" />
            <path d="M10 14h4" /><path d="M10 17h4" /><path d="M11 20h2" />
          </svg>
        </div>
      </div>

      <p style={{
        fontSize: 28, fontWeight: 700, color: "#F1F5F9", marginTop: 40, textAlign: "center",
      }}>
        AI Analyzing…
      </p>

      {/* Step list */}
      <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 14 }}>
        {steps.map((s, i) => {
          const stepO = interpolate(frame, [10 + i * 20, 22 + i * 20], [0, 1], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          const stepX = interpolate(frame, [10 + i * 20, 22 + i * 20], [30, 0], {
            extrapolateLeft: "clamp", extrapolateRight: "clamp",
          });
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 12,
              opacity: stepO, transform: `translateX(${stepX}px)`,
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%", background: "#06B6D4",
              }} />
              <span style={{ fontSize: 18, color: "#CBD5E1" }}>{s}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
