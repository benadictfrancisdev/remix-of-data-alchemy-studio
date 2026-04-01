import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: display } = loadFont("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: body } = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });

const kpis = [
  { label: "Revenue", value: "$2.4M", change: "+12.3%" },
  { label: "Users", value: "84,291", change: "+8.7%" },
  { label: "Churn", value: "3.2%", change: "-1.4%" },
];

const chartData = [42, 38, 55, 47, 62, 58, 71, 65, 78, 73, 82, 88];

export const ReelsDashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterScale = spring({ frame, fps, config: { damping: 25 } });
  const scale = interpolate(enterScale, [0, 1], [0.9, 1]);
  const opacity = interpolate(enterScale, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ opacity, padding: 40 }}>
      {/* Title */}
      <p style={{
        fontFamily: body, fontSize: 18, fontWeight: 500,
        color: "rgba(6,182,212,0.8)", letterSpacing: "0.15em",
        textTransform: "uppercase", marginTop: 80, textAlign: "center",
      }}>
        Instant Dashboard
      </p>

      {/* Dashboard card */}
      <div style={{
        marginTop: 30, transform: `scale(${scale})`,
        background: "rgba(15,23,42,0.85)", borderRadius: 24,
        border: "1px solid rgba(59,130,246,0.12)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.5)", overflow: "hidden",
        padding: "30px 28px",
      }}>
        {/* Browser dots */}
        <div style={{ display: "flex", gap: 7, marginBottom: 24 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#22C55E" }} />
        </div>

        {/* KPI cards */}
        <div style={{ display: "flex", gap: 14, marginBottom: 24 }}>
          {kpis.map((kpi, i) => {
            const s = spring({ frame: frame - 15 - i * 8, fps, config: { damping: 20 } });
            return (
              <div key={i} style={{
                flex: 1, padding: "18px 16px", borderRadius: 14,
                background: "rgba(30,41,59,0.6)",
                border: "1px solid rgba(59,130,246,0.1)",
                opacity: s, transform: `translateY(${interpolate(s, [0, 1], [15, 0])}px)`,
              }}>
                <div style={{ fontFamily: body, fontSize: 12, color: "#94A3B8", marginBottom: 6 }}>{kpi.label}</div>
                <div style={{ fontFamily: display, fontSize: 24, fontWeight: 700, color: "#F1F5F9" }}>{kpi.value}</div>
                <div style={{ fontFamily: body, fontSize: 13, fontWeight: 500, color: "#22C55E", marginTop: 4 }}>{kpi.change}</div>
              </div>
            );
          })}
        </div>

        {/* Chart */}
        <div style={{
          padding: 20, borderRadius: 14,
          background: "rgba(30,41,59,0.4)", border: "1px solid rgba(148,163,184,0.06)",
        }}>
          <div style={{ fontFamily: body, fontSize: 13, color: "#94A3B8", marginBottom: 14 }}>Revenue Trend</div>
          <svg viewBox="0 0 500 160" style={{ width: "100%", height: 200 }}>
            {[0, 1, 2, 3].map(i => (
              <line key={i} x1={0} y1={i * 40} x2={500} y2={i * 40} stroke="rgba(148,163,184,0.05)" />
            ))}
            <defs>
              <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(59,130,246,0.2)" />
                <stop offset="100%" stopColor="rgba(59,130,246,0)" />
              </linearGradient>
            </defs>
            <polygon
              points={`0,160 ${chartData.map((v, i) => `${i * (500 / 11)},${160 - v * 1.6}`).join(" ")} 500,160`}
              fill="url(#rg)"
              opacity={interpolate(frame, [50, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
            <polyline
              points={chartData.map((v, i) => `${i * (500 / 11)},${160 - v * 1.6}`).join(" ")}
              fill="none" stroke="#3B82F6" strokeWidth={2.5}
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={800}
              strokeDashoffset={interpolate(frame, [25, 80], [800, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
            />
          </svg>
        </div>

        {/* Insights */}
        <div style={{ marginTop: 20 }}>
          {["Revenue up 12% vs last quarter", "User acquisition cost decreased", "Churn risk in Segment B"].map((t, i) => {
            const s = spring({ frame: frame - 60 - i * 12, fps, config: { damping: 25 } });
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 10, marginBottom: 12,
                opacity: s, transform: `translateX(${interpolate(s, [0, 1], [20, 0])}px)`,
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: i === 2 ? "#F59E0B" : "#3B82F6", flexShrink: 0 }} />
                <span style={{ fontFamily: body, fontSize: 14, color: "#CBD5E1" }}>{t}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA text */}
      <div style={{
        textAlign: "center", marginTop: 40,
        opacity: interpolate(frame, [130, 145], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <p style={{ fontFamily: display, fontSize: 32, fontWeight: 700, color: "#F1F5F9" }}>
          Try SpaceForge Free
        </p>
        <p style={{ fontFamily: body, fontSize: 20, color: "#94A3B8", marginTop: 8 }}>
          spaceforge.in
        </p>
      </div>
    </AbsoluteFill>
  );
};
