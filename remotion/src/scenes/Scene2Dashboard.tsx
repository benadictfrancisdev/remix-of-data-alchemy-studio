import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });

const kpiCards = [
  { label: "Revenue", value: "$2.4M", change: "+12.3%", positive: true },
  { label: "Users", value: "84,291", change: "+8.7%", positive: true },
  { label: "Churn Rate", value: "3.2%", change: "-1.4%", positive: true },
  { label: "LTV", value: "$1,847", change: "+5.1%", positive: true },
];

const chartData = [42, 38, 55, 47, 62, 58, 71, 65, 78, 73, 82, 88];

export const Scene2Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({ frame, fps, config: { damping: 25 } });
  const scale = interpolate(enterSpring, [0, 1], [0.92, 1]);
  const opacity = interpolate(enterSpring, [0, 1], [0, 1]);

  // Slow pan effect
  const panX = interpolate(frame, [0, 160], [20, -20], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity }}>
      {/* Scene label */}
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
          opacity: interpolate(spring({ frame: frame - 10, fps, config: { damping: 30 } }), [0, 1], [0, 1]),
        }}
      >
        Dashboard Overview
      </div>

      {/* Dashboard container with pan */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(calc(-50% + ${panX}px), -50%) scale(${scale})`,
          width: 1600,
        }}
      >
        {/* Mock browser frame */}
        <div
          style={{
            background: "rgba(15, 23, 42, 0.9)",
            borderRadius: 16,
            border: "1px solid rgba(59, 130, 246, 0.15)",
            overflow: "hidden",
            boxShadow: "0 40px 100px rgba(0, 0, 0, 0.5), 0 0 60px rgba(59, 130, 246, 0.05)",
          }}
        >
          {/* Title bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "14px 20px",
              borderBottom: "1px solid rgba(148, 163, 184, 0.08)",
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#EF4444" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#F59E0B" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#22C55E" }} />
            <div
              style={{
                marginLeft: 16,
                flex: 1,
                height: 28,
                borderRadius: 6,
                background: "rgba(148, 163, 184, 0.08)",
                display: "flex",
                alignItems: "center",
                paddingLeft: 14,
                fontFamily: bodyFont,
                fontSize: 13,
                color: "rgba(148, 163, 184, 0.5)",
              }}
            >
              spaceforge.in/dashboard
            </div>
          </div>

          {/* Dashboard content */}
          <div style={{ padding: "30px 40px" }}>
            {/* KPI Cards Row */}
            <div style={{ display: "flex", gap: 20, marginBottom: 30 }}>
              {kpiCards.map((kpi, i) => {
                const cardSpring = spring({ frame: frame - 20 - i * 8, fps, config: { damping: 20 } });
                const cardY = interpolate(cardSpring, [0, 1], [20, 0]);
                // Hover simulation on 2nd card
                const isHovered = i === 1 && frame > 60 && frame < 120;
                const hoverGlow = isHovered
                  ? interpolate(frame, [60, 75], [0, 1], { extrapolateRight: "clamp" })
                  : 0;

                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      padding: "22px 24px",
                      borderRadius: 12,
                      background: isHovered
                        ? `rgba(59, 130, 246, ${0.05 + hoverGlow * 0.05})`
                        : "rgba(30, 41, 59, 0.6)",
                      border: `1px solid rgba(59, 130, 246, ${isHovered ? 0.3 : 0.1})`,
                      opacity: cardSpring,
                      transform: `translateY(${cardY}px) scale(${isHovered ? 1.02 : 1})`,
                    }}
                  >
                    <div style={{ fontFamily: bodyFont, fontSize: 13, color: "#94A3B8", marginBottom: 8 }}>
                      {kpi.label}
                    </div>
                    <div style={{ fontFamily: displayFont, fontSize: 28, fontWeight: 700, color: "#F1F5F9", marginBottom: 6 }}>
                      {kpi.value}
                    </div>
                    <div
                      style={{
                        fontFamily: bodyFont,
                        fontSize: 14,
                        fontWeight: 500,
                        color: kpi.positive ? "#22C55E" : "#EF4444",
                      }}
                    >
                      {kpi.change}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chart area */}
            <div style={{ display: "flex", gap: 20 }}>
              {/* Line chart */}
              <div
                style={{
                  flex: 2,
                  padding: "24px",
                  borderRadius: 12,
                  background: "rgba(30, 41, 59, 0.4)",
                  border: "1px solid rgba(148, 163, 184, 0.06)",
                  height: 280,
                }}
              >
                <div style={{ fontFamily: bodyFont, fontSize: 14, color: "#94A3B8", marginBottom: 20 }}>
                  Revenue Trend
                </div>
                <svg viewBox="0 0 500 180" style={{ width: "100%", height: 200 }}>
                  {/* Grid lines */}
                  {[0, 1, 2, 3].map((i) => (
                    <line
                      key={i}
                      x1={0}
                      y1={i * 45}
                      x2={500}
                      y2={i * 45}
                      stroke="rgba(148, 163, 184, 0.06)"
                      strokeWidth={1}
                    />
                  ))}
                  {/* Animated line */}
                  <polyline
                    points={chartData
                      .map((v, i) => `${i * (500 / 11)},${180 - v * 1.8}`)
                      .join(" ")}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={800}
                    strokeDashoffset={interpolate(frame, [30, 100], [800, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}
                  />
                  {/* Gradient fill */}
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(59, 130, 246, 0.2)" />
                      <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                    </linearGradient>
                  </defs>
                  <polygon
                    points={`0,180 ${chartData
                      .map((v, i) => `${i * (500 / 11)},${180 - v * 1.8}`)
                      .join(" ")} 500,180`}
                    fill="url(#chartGrad)"
                    opacity={interpolate(frame, [60, 100], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })}
                  />
                </svg>
              </div>

              {/* Insights panel */}
              <div
                style={{
                  flex: 1,
                  padding: "24px",
                  borderRadius: 12,
                  background: "rgba(30, 41, 59, 0.4)",
                  border: "1px solid rgba(148, 163, 184, 0.06)",
                }}
              >
                <div style={{ fontFamily: bodyFont, fontSize: 14, color: "#94A3B8", marginBottom: 16 }}>
                  AI Insights
                </div>
                {[
                  { text: "Revenue up 12% vs last quarter", delay: 50 },
                  { text: "User acquisition cost decreased", delay: 65 },
                  { text: "Churn risk detected in Segment B", delay: 80 },
                ].map((insight, i) => {
                  const s = spring({ frame: frame - insight.delay, fps, config: { damping: 25 } });
                  return (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        marginBottom: 16,
                        opacity: s,
                        transform: `translateX(${interpolate(s, [0, 1], [15, 0])}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: i === 2 ? "#F59E0B" : "#3B82F6",
                          marginTop: 6,
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ fontFamily: bodyFont, fontSize: 13, color: "#CBD5E1", lineHeight: 1.5 }}>
                        {insight.text}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
