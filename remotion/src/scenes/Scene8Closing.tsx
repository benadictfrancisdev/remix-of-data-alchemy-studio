import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
const { fontFamily } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });

export const Scene8Closing = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoS = spring({ frame, fps, config: { damping: 12 } });
  const headO = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });
  const headY = interpolate(frame, [20, 35], [30, 0], { extrapolateRight: "clamp" });
  const urlO = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: "clamp" });
  const urlPulse = 0.8 + Math.sin(frame * 0.1) * 0.2;

  return (
    <AbsoluteFill style={{ fontFamily, justifyContent: "center", alignItems: "center" }}>
      {/* Expanding ring */}
      <div style={{
        position: "absolute",
        width: 500, height: 500,
        borderRadius: "50%",
        border: `2px solid rgba(124,58,237,${interpolate(frame, [0, 30], [0.5, 0], { extrapolateRight: "clamp" })})`,
        transform: `scale(${interpolate(frame, [0, 30], [0.3, 2.5], { extrapolateRight: "clamp" })})`,
      }} />

      {/* Logo */}
      <div style={{ transform: `scale(${logoS})`, marginBottom: 30 }}>
        <Img src={staticFile("images/logo.png")} style={{ height: 100, objectFit: "contain" }} />
      </div>

      {/* Headline */}
      <h1 style={{
        fontSize: 48, fontWeight: 700, color: "white", textAlign: "center",
        opacity: headO, transform: `translateY(${headY}px)`,
        textShadow: "0 0 40px rgba(124,58,237,0.5)",
      }}>Your Data. Your Decisions. Supercharged.</h1>

      {/* URL */}
      <p style={{
        fontSize: 28, fontWeight: 700, marginTop: 30,
        opacity: urlO * urlPulse,
        background: "linear-gradient(90deg, #7C3AED, #06B6D4)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}>www.spaceforge.in</p>
    </AbsoluteFill>
  );
};
