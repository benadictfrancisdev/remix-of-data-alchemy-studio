import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, staticFile, Img } from "remotion";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: displayFont } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: bodyFont } = loadInter("normal", { weights: ["300", "400"], subsets: ["latin"] });

export const Scene6Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo reveal
  const logoS = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 80 } });
  const logoScale = interpolate(logoS, [0, 1], [0.7, 1]);

  // Tagline
  const tagS = spring({ frame: frame - 50, fps, config: { damping: 25 } });

  // URL
  const urlS = spring({ frame: frame - 80, fps, config: { damping: 30 } });

  // Orbiting accent
  const angle = frame * 0.015;
  const orbitX = Math.cos(angle) * 200;
  const orbitY = Math.sin(angle) * 80;

  // Gentle glow pulse
  const glowIntensity = interpolate(Math.sin(frame * 0.05), [-1, 1], [0.06, 0.12]);

  return (
    <AbsoluteFill>
      {/* Center glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "45%",
          transform: "translate(-50%, -50%)",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(59, 130, 246, ${glowIntensity}) 0%, transparent 70%)`,
          filter: "blur(50px)",
        }}
      />

      {/* Orbiting accent dot */}
      <div
        style={{
          position: "absolute",
          left: `calc(50% + ${orbitX}px)`,
          top: `calc(42% + ${orbitY}px)`,
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "#06B6D4",
          boxShadow: "0 0 20px rgba(6, 182, 212, 0.5)",
        }}
      />

      {/* Logo */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "35%",
          transform: `translate(-50%, -50%) scale(${logoScale})`,
          opacity: logoS,
        }}
      >
        <Img
          src={staticFile("images/spaceforge-logo.png")}
          style={{ width: 120, height: 120, objectFit: "contain" }}
        />
      </div>

      {/* Brand name */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          opacity: logoS,
        }}
      >
        <div
          style={{
            fontFamily: displayFont,
            fontSize: 56,
            fontWeight: 700,
            color: "#F1F5F9",
            letterSpacing: "-0.02em",
            textAlign: "center",
          }}
        >
          SpaceForge
        </div>
      </div>

      {/* Tagline */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "62%",
          transform: "translate(-50%, -50%)",
          opacity: tagS,
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 26,
            fontWeight: 300,
            color: "#94A3B8",
            textAlign: "center",
            letterSpacing: "0.02em",
          }}
        >
          Your data finally thinks for itself.
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "70%",
          transform: "translateX(-50%)",
          width: interpolate(urlS, [0, 1], [0, 80]),
          height: 1,
          background: "rgba(148, 163, 184, 0.2)",
        }}
      />

      {/* URL */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "76%",
          transform: "translate(-50%, -50%)",
          opacity: urlS,
        }}
      >
        <div
          style={{
            fontFamily: bodyFont,
            fontSize: 18,
            fontWeight: 400,
            color: "rgba(6, 182, 212, 0.7)",
            letterSpacing: "0.1em",
          }}
        >
          www.spaceforge.in
        </div>
      </div>
    </AbsoluteFill>
  );
};
