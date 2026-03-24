import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });

export const Scene1Hook = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 15, stiffness: 80 } });
  const logoOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  const words = ["Upload", "Data.", "Get", "Business", "Decisions.", "In", "10", "Seconds."];

  const subOpacity = interpolate(frame, [90, 110], [0, 1], { extrapolateRight: "clamp" });
  const subY = interpolate(frame, [90, 110], [20, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily }}>
      {/* Logo */}
      <div style={{
        opacity: logoOpacity,
        transform: `scale(${logoScale})`,
        marginBottom: 40,
      }}>
        <Img src={staticFile("images/logo.png")} style={{ height: 120, objectFit: "contain" }} />
      </div>

      {/* Tagline word by word */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", maxWidth: 1200 }}>
        {words.map((w, i) => {
          const delay = 30 + i * 8;
          const o = interpolate(frame, [delay, delay + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const y = interpolate(frame, [delay, delay + 12], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <span key={i} style={{
              fontSize: 52, fontWeight: 700, color: "white",
              opacity: o, transform: `translateY(${y}px)`,
              textShadow: "0 0 40px rgba(124,58,237,0.5)",
            }}>{w}</span>
          );
        })}
      </div>

      {/* Subtitle */}
      <p style={{
        fontSize: 24, color: "#94A3B8", marginTop: 30,
        opacity: subOpacity, transform: `translateY(${subY}px)`,
      }}>India's first autonomous AI analytics platform</p>

      {/* Particle burst ring */}
      <div style={{
        position: "absolute",
        width: 400, height: 400,
        borderRadius: "50%",
        border: `2px solid rgba(124,58,237,${interpolate(frame, [0, 40], [0.6, 0], { extrapolateRight: "clamp" })})`,
        transform: `scale(${interpolate(frame, [0, 40], [0.5, 3], { extrapolateRight: "clamp" })})`,
      }} />
    </AbsoluteFill>
  );
};
