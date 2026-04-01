import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const ReelsBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const hue = interpolate(frame, [0, dur], [225, 245]);

  return (
    <AbsoluteFill>
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(160deg, hsl(${hue}, 35%, 4%) 0%, hsl(230, 30%, 7%) 50%, hsl(${hue + 10}, 25%, 5%) 100%)`,
      }} />
      <div style={{
        position: "absolute", inset: 0, opacity: 0.025,
        backgroundImage: "linear-gradient(rgba(148,163,184,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.5) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />
      {[0, 1].map(i => {
        const x = interpolate(frame, [0, dur], i === 0 ? [10, 30] : [70, 50]);
        const y = interpolate(frame, [0, dur], i === 0 ? [15, 40] : [60, 45]);
        return (
          <div key={i} style={{
            position: "absolute", left: `${x}%`, top: `${y}%`,
            width: 400, height: 400, borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${i === 0 ? "59,130,246" : "124,58,237"}, 0.08) 0%, transparent 70%)`,
            filter: "blur(50px)",
          }} />
        );
      })}
    </AbsoluteFill>
  );
};
