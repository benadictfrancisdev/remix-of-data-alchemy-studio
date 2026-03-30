import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrains } from "@remotion/google-fonts/JetBrainsMono";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });
const { fontFamily: monoFont } = loadJetBrains("normal", { weights: ["400"], subsets: ["latin"] });

const query = "Analyze revenue trends by quarter";

export const Scene4SmartAI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterS = spring({ frame, fps, config: { damping: 25 } });

  // Typing animation
  const charsVisible = Math.min(
    Math.floor(interpolate(frame, [20, 80], [0, query.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })),
    query.length
  );

  // Cursor blink
  const cursorVisible = frame < 85 ? Math.sin(frame * 0.3) > 0 : false;

  // Response reveal
  const responseDelay = 90;
  const responseS = spring({ frame: frame - responseDelay, fps, config: { damping: 22 } });

  return (
    <AbsoluteFill style={{ opacity: enterS }}>
      {/* Label */}
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 50,
          fontFamily: bodyFont,
          fontSize: 14,
          fontWeight: 500,
          color: "rgba(6, 182, 212, 0.7)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
        }}
      >
        Natural Language Query
      </div>

      {/* Chat container */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: 900,
        }}
      >
        {/* Query input */}
        <div
          style={{
            padding: "20px 28px",
            borderRadius: 14,
            background: "rgba(15, 23, 42, 0.9)",
            border: "1px solid rgba(59, 130, 246, 0.2)",
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(59, 130, 246, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
            }}
          >
            🔍
          </div>
          <div style={{ flex: 1 }}>
            <span
              style={{
                fontFamily: monoFont,
                fontSize: 16,
                color: "#E2E8F0",
              }}
            >
              {query.slice(0, charsVisible)}
            </span>
            {cursorVisible && (
              <span style={{ color: "#3B82F6", fontWeight: 700 }}>|</span>
            )}
          </div>
        </div>

        {/* AI Response */}
        <div
          style={{
            opacity: responseS,
            transform: `translateY(${interpolate(responseS, [0, 1], [20, 0])}px)`,
          }}
        >
          <div
            style={{
              padding: "28px 32px",
              borderRadius: 14,
              background: "rgba(15, 23, 42, 0.85)",
              border: "1px solid rgba(6, 182, 212, 0.15)",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#22C55E",
                  boxShadow: "0 0 8px rgba(34, 197, 94, 0.5)",
                }}
              />
              <span
                style={{
                  fontFamily: bodyFont,
                  fontSize: 13,
                  fontWeight: 500,
                  color: "#22C55E",
                }}
              >
                SpaceForge AI
              </span>
            </div>

            <div
              style={{
                fontFamily: bodyFont,
                fontSize: 16,
                color: "#CBD5E1",
                lineHeight: 1.7,
                marginBottom: 24,
              }}
            >
              Revenue shows a <span style={{ color: "#3B82F6", fontWeight: 500 }}>strong upward trend</span> with
              {" "}12.3% quarter-over-quarter growth. Q3 saw the highest acceleration driven by
              {" "}<span style={{ color: "#06B6D4", fontWeight: 500 }}>enterprise segment expansion</span>.
              Projected Q4 revenue: <span style={{ color: "#22C55E", fontWeight: 500 }}>$2.8M</span>.
            </div>

            {/* Mini chart in response */}
            <div
              style={{
                display: "flex",
                gap: 20,
                padding: "16px 20px",
                borderRadius: 10,
                background: "rgba(30, 41, 59, 0.5)",
              }}
            >
              {["Q1: $1.9M", "Q2: $2.1M", "Q3: $2.4M", "Q4: $2.8M*"].map((q, i) => {
                const barS = spring({ frame: frame - responseDelay - 10 - i * 6, fps, config: { damping: 20 } });
                const barHeight = [50, 58, 72, 85][i];
                return (
                  <div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        height: 90,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "center",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: barHeight * barS,
                          borderRadius: "6px 6px 0 0",
                          background: i === 3
                            ? "linear-gradient(180deg, rgba(6, 182, 212, 0.4), rgba(6, 182, 212, 0.15))"
                            : "linear-gradient(180deg, rgba(59, 130, 246, 0.4), rgba(59, 130, 246, 0.15))",
                          border: `1px solid ${i === 3 ? "rgba(6, 182, 212, 0.3)" : "rgba(59, 130, 246, 0.2)"}`,
                        }}
                      />
                    </div>
                    <div style={{ fontFamily: bodyFont, fontSize: 12, color: "#64748B" }}>{q}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
