import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["300", "400"], subsets: ["latin"] });

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Overall scene fade in
  const sceneOpacity = interpolate(frame, [0, 40], [0, 1], { extrapolateRight: "clamp" });

  // Tagline word-by-word reveal
  const words = ["Stop", "reading", "dashboards.", "Start", "making", "decisions."];
  
  // Subtle breathing glow
  const glowPulse = interpolate(Math.sin(frame * 0.04), [-1, 1], [0.3, 0.6]);

  // Exit fade
  const exitOpacity = interpolate(frame, [120, 150], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: sceneOpacity * exitOpacity }}>
      {/* Center glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "45%",
          transform: "translate(-50%, -50%)",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(59, 130, 246, ${glowPulse * 0.12}) 0%, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Main text */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "42%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "14px 18px",
          maxWidth: 900,
        }}
      >
        {words.map((word, i) => {
          const delay = 15 + i * 10;
          const wordSpring = spring({ frame: frame - delay, fps, config: { damping: 25, stiffness: 120 } });
          const y = interpolate(wordSpring, [0, 1], [30, 0]);
          const isSecondLine = i >= 3;

          return (
            <span
              key={i}
              style={{
                fontFamily: displayFont,
                fontSize: isSecondLine ? 62 : 58,
                fontWeight: 700,
                color: isSecondLine ? "#3B82F6" : "#E2E8F0",
                opacity: wordSpring,
                transform: `translateY(${y}px)`,
                letterSpacing: "-0.02em",
                lineHeight: 1.2,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {/* Subtle line accent */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: "translateX(-50%)",
          width: interpolate(
            spring({ frame: frame - 80, fps, config: { damping: 30 } }),
            [0, 1],
            [0, 120]
          ),
          height: 2,
          background: "linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.6), transparent)",
          borderRadius: 1,
        }}
      />

      {/* Subtitle */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "64%",
          transform: "translateX(-50%)",
          fontFamily: bodyFont,
          fontSize: 22,
          fontWeight: 300,
          color: "rgba(148, 163, 184, 0.8)",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: interpolate(
            spring({ frame: frame - 90, fps, config: { damping: 30 } }),
            [0, 1],
            [0, 1]
          ),
        }}
      >
        AI-Powered Decision Intelligence
      </div>
    </AbsoluteFill>
  );
};
