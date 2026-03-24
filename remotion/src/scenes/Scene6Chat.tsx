import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

const messages = [
  { role: "user", text: "Which region had the highest growth last quarter?", delay: 15 },
  { role: "ai", text: "North India grew 34% QoQ, led by Delhi (₹2.4Cr) and Pune (₹1.8Cr).", delay: 40 },
  { role: "user", text: "Why did Mumbai sales drop in October?", delay: 65 },
  { role: "ai", text: "3 causes detected: competitor price cut (-12%), festive stock-out (8 SKUs), delayed delivery SLA breach. Confidence: 87%", delay: 85 },
];

export const Scene6Chat = () => {
  const frame = useCurrentFrame();
  const headO = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <h1 style={{
        fontSize: 38, fontWeight: 700, color: "white",
        opacity: headO, marginBottom: 40, textAlign: "center",
      }}>Step 3 — Talk to Your Data Like a Human</h1>

      <div style={{
        width: 700, padding: 24,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20,
      }}>
        {messages.map((m, i) => {
          const o = interpolate(frame, [m.delay, m.delay + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const y = interpolate(frame, [m.delay, m.delay + 10], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const chars = Math.floor(interpolate(frame, [m.delay, m.delay + 25], [0, m.text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          const isAI = m.role === "ai";
          return (
            <div key={i} style={{
              opacity: o, transform: `translateY(${y}px)`,
              display: "flex",
              justifyContent: isAI ? "flex-start" : "flex-end",
              marginBottom: 14,
            }}>
              <div style={{
                maxWidth: "80%", padding: "12px 18px",
                background: isAI ? "rgba(124,58,237,0.15)" : "rgba(6,182,212,0.1)",
                border: `1px solid ${isAI ? "rgba(124,58,237,0.3)" : "rgba(6,182,212,0.2)"}`,
                borderRadius: isAI ? "16px 16px 16px 4px" : "16px 16px 4px 16px",
                boxShadow: isAI ? "0 0 15px rgba(124,58,237,0.15)" : "none",
              }}>
                <p style={{ fontSize: 16, color: "#E2E8F0", lineHeight: 1.5 }}>
                  {m.text.slice(0, chars)}{chars < m.text.length ? "▌" : ""}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p style={{
        fontSize: 16, color: "#94A3B8", marginTop: 24,
        opacity: interpolate(frame, [100, 115], [0, 1], { extrapolateRight: "clamp" }),
      }}>Powered by Gemini 2.5 Pro — understands context, not just keywords.</p>
    </AbsoluteFill>
  );
};
