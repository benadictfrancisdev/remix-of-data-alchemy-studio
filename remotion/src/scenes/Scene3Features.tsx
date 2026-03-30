import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Sequence } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });

const Step: React.FC<{
  frame: number;
  fps: number;
  delay: number;
  icon: string;
  title: string;
  items: string[];
  x: number;
}> = ({ frame, fps, delay, icon, title, items, x }) => {
  const s = spring({ frame: frame - delay, fps, config: { damping: 22 } });
  const y = interpolate(s, [0, 1], [40, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 280,
        width: 420,
        opacity: s,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          padding: "32px",
          borderRadius: 16,
          background: "rgba(15, 23, 42, 0.85)",
          border: "1px solid rgba(59, 130, 246, 0.12)",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        <div style={{ fontSize: 36, marginBottom: 16 }}>{icon}</div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 20,
            fontWeight: 600,
            color: "#F1F5F9",
            marginBottom: 20,
          }}
        >
          {title}
        </div>
        {items.map((item, i) => {
          const itemS = spring({ frame: frame - delay - 15 - i * 8, fps, config: { damping: 25 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 12,
                opacity: itemS,
                transform: `translateX(${interpolate(itemS, [0, 1], [10, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  background: "rgba(59, 130, 246, 0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  color: "#3B82F6",
                }}
              >
                ✓
              </div>
              <span style={{ fontFamily: bodyFont, fontSize: 14, color: "#94A3B8" }}>
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Scene3Features: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Title
  const titleS = spring({ frame, fps, config: { damping: 25 } });

  // Step indicator line
  const lineWidth = interpolate(frame, [20, 100], [0, 1000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      {/* Title */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 100,
          transform: "translateX(-50%)",
          textAlign: "center",
          opacity: titleS,
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 14,
            fontWeight: 500,
            color: "rgba(6, 182, 212, 0.7)",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          How It Works
        </div>
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 42,
            fontWeight: 700,
            color: "#F1F5F9",
            letterSpacing: "-0.02em",
          }}
        >
          Three Steps. Zero Complexity.
        </div>
      </div>

      {/* Progress line */}
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 260,
          width: lineWidth,
          height: 2,
          background: "linear-gradient(90deg, rgba(59, 130, 246, 0.4), rgba(6, 182, 212, 0.4))",
          borderRadius: 1,
        }}
      />

      {/* Step numbers */}
      {[0, 1, 2].map((i) => {
        const dotS = spring({ frame: frame - 15 - i * 25, fps, config: { damping: 20 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 200 + i * 500 + 195,
              top: 238,
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "rgba(59, 130, 246, 0.15)",
              border: "2px solid rgba(59, 130, 246, 0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: displayFont,
              fontSize: 16,
              fontWeight: 700,
              color: "#3B82F6",
              opacity: dotS,
              transform: `scale(${interpolate(dotS, [0, 1], [0.5, 1])})`,
            }}
          >
            {i + 1}
          </div>
        );
      })}

      {/* Steps */}
      <Step
        frame={frame} fps={fps} delay={20} x={180}
        icon="📄" title="Upload Your Data"
        items={["Drag & drop CSV", "Auto-detect columns", "Instant preview"]}
      />
      <Step
        frame={frame} fps={fps} delay={45} x={680}
        icon="⚡" title="Auto Analyze"
        items={["Statistics computed", "Patterns detected", "KPIs generated"]}
      />
      <Step
        frame={frame} fps={fps} delay={70} x={1180}
        icon="🧠" title="Get Decisions"
        items={["AI insights delivered", "Actionable recommendations", "Export reports"]}
      />
    </AbsoluteFill>
  );
};
