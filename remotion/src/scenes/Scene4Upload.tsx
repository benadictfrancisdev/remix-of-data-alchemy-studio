import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "600", "700"], subsets: ["latin"] });

const tableData = [
  ["Laptop Pro", "North", "₹2,40,000", "2024-Q3"],
  ["Phone X", "South", "₹1,85,000", "2024-Q3"],
  ["Tablet Z", "West", "₹96,500", "2024-Q3"],
  ["Watch SE", "East", "₹45,200", "2024-Q3"],
  ["Earbuds+", "North", "₹28,900", "2024-Q3"],
];

export const Scene4Upload = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headO = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  // CSV file fly in
  const fileX = interpolate(frame, [15, 40], [600, 0], { extrapolateRight: "clamp" });
  const fileY = interpolate(frame, [15, 40], [-200, 0], { extrapolateRight: "clamp" });
  const fileO = interpolate(frame, [15, 25], [0, 1], { extrapolateRight: "clamp" });

  // Progress bar
  const progress = interpolate(frame, [42, 65], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Table
  const tableO = interpolate(frame, [70, 80], [0, 1], { extrapolateRight: "clamp" });
  const scanLine = interpolate(frame, [80, 110], [0, 5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      <h1 style={{
        fontSize: 40, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, marginBottom: 40,
      }}>Step 1 — Connect Your Data in Seconds</h1>

      <div style={{ display: "flex", gap: 60, alignItems: "flex-start" }}>
        {/* Upload zone */}
        <div style={{
          width: 400, height: 250,
          background: "rgba(255,255,255,0.03)",
          border: "2px dashed rgba(124,58,237,0.4)",
          borderRadius: 20, position: "relative",
          display: "flex", justifyContent: "center", alignItems: "center",
        }}>
          {/* File icon */}
          <div style={{
            opacity: fileO,
            transform: `translate(${fileX}px, ${fileY}px)`,
          }}>
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <path d="M14 2v6h6" />
              <path d="M12 18v-6" /><path d="m9 15 3-3 3 3" />
            </svg>
            <p style={{ fontSize: 14, color: "#94A3B8", textAlign: "center" }}>sales_data.csv</p>
          </div>

          {/* Progress bar */}
          {frame > 42 && (
            <div style={{
              position: "absolute", bottom: 20, left: 20, right: 20,
              height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 3,
            }}>
              <div style={{
                width: `${progress}%`, height: "100%",
                background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
                borderRadius: 3,
                boxShadow: "0 0 10px rgba(124,58,237,0.5)",
              }} />
            </div>
          )}
        </div>

        {/* Table preview */}
        <div style={{
          opacity: tableO,
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 12, padding: 4, overflow: "hidden",
        }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr>
                {["Product", "Region", "Revenue", "Date"].map(h => (
                  <th key={h} style={{
                    padding: "8px 16px", color: "#7C3AED",
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    textAlign: "left", fontWeight: 600,
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, ri) => (
                <tr key={ri} style={{
                  background: Math.floor(scanLine) === ri ? "rgba(124,58,237,0.15)" : "transparent",
                }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{
                      padding: "6px 16px", color: "#CBD5E1",
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                    }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p style={{
        fontSize: 18, color: "#94A3B8", marginTop: 30, textAlign: "center",
        opacity: interpolate(frame, [85, 100], [0, 1], { extrapolateRight: "clamp" }),
      }}>Upload CSV, Excel, or connect your database — SpaceForge reads instantly.</p>
    </AbsoluteFill>
  );
};
