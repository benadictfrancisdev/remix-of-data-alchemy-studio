import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["400"], subsets: ["latin"] });

const values = [
  { text: "Instant Insights", sub: "Results in seconds, not hours" },
  { text: "No Analysts Needed", sub: "AI does the heavy lifting" },
  { text: "Decisions in Seconds", sub: "From data to action, instantly" },
];

export const Scene5Value: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      {/* Center layout */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 50,
        }}
      >
        {values.map((v, i) => {
          const delay = i * 25;
          const s = spring({ frame: frame - delay, fps, config: { damping: 22, stiffness: 100 } });
          const x = interpolate(s, [0, 1], [i % 2 === 0 ? -60 : 60, 0]);

          // Accent line
          const lineW = interpolate(
            spring({ frame: frame - delay - 5, fps, config: { damping: 30 } }),
            [0, 1],
            [0, 60]
          );

          return (
            <div
              key={i}
              style={{
                opacity: s,
                transform: `translateX(${x}px)`,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: displayFont,
                  fontSize: 52,
                  fontWeight: 700,
                  color: "#F1F5F9",
                  letterSpacing: "-0.03em",
                  marginBottom: 8,
                }}
              >
                {v.text}
              </div>
              <div
                style={{
                  width: lineW,
                  height: 2,
                  background: i === 0 ? "#3B82F6" : i === 1 ? "#06B6D4" : "#22C55E",
                  margin: "0 auto 10px",
                  borderRadius: 1,
                }}
              />
              <div
                style={{
                  fontFamily: bodyFont,
                  fontSize: 18,
                  color: "#64748B",
                }}
              >
                {v.sub}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
