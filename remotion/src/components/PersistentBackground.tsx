import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const PersistentBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Slow-moving gradient shift
  const hue1 = interpolate(frame, [0, durationInFrames], [220, 240]);
  const hue2 = interpolate(frame, [0, durationInFrames], [200, 260]);

  // Subtle floating orbs
  const orb1X = interpolate(frame, [0, durationInFrames], [15, 25]);
  const orb1Y = interpolate(frame, [0, durationInFrames], [20, 35]);
  const orb2X = interpolate(frame, [0, durationInFrames], [75, 65]);
  const orb2Y = interpolate(frame, [0, durationInFrames], [70, 55]);

  return (
    <AbsoluteFill>
      {/* Base gradient */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, hsl(${hue1}, 30%, 5%) 0%, hsl(225, 35%, 8%) 40%, hsl(${hue2}, 25%, 6%) 100%)`,
        }}
      />

      {/* Subtle grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.03,
          backgroundImage: `
            linear-gradient(rgba(148, 163, 184, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
        }}
      />

      {/* Floating orb 1 - blue */}
      <div
        style={{
          position: "absolute",
          left: `${orb1X}%`,
          top: `${orb1Y}%`,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Floating orb 2 - cyan */}
      <div
        style={{
          position: "absolute",
          left: `${orb2X}%`,
          top: `${orb2Y}%`,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6, 182, 212, 0.06) 0%, transparent 70%)",
          filter: "blur(50px)",
        }}
      />

      {/* Subtle stars/particles */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = ((i * 137.5) % 100);
        const y = ((i * 97.3 + 23) % 100);
        const size = 1 + (i % 3);
        const twinkle = interpolate(
          Math.sin(frame * 0.02 + i * 2.1),
          [-1, 1],
          [0.1, 0.5]
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              borderRadius: "50%",
              backgroundColor: `rgba(226, 232, 240, ${twinkle})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
