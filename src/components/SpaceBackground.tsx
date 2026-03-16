import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();

  if (theme === "light") {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(220 25% 96%) 0%, hsl(215 20% 94%) 40%, hsl(220 25% 96%) 100%)",
          }}
        />
        <div
          className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[600px]"
          style={{
            background: "radial-gradient(ellipse, hsl(200 50% 90% / 0.4) 0%, transparent 65%)",
            filter: "blur(80px)",
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep navy base */}
      <div className="absolute inset-0" style={{ background: "#0a0e1a" }} />

      {/* Top blue-cyan glow */}
      <div
        className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[1200px] h-[700px]"
        style={{
          background: "radial-gradient(ellipse at 50% 40%, rgba(14,165,233,0.08) 0%, rgba(6,95,165,0.04) 40%, transparent 65%)",
          filter: "blur(100px)",
        }}
      />

      {/* Left blue nebula */}
      <div
        className="absolute top-[20%] left-[-10%] w-[700px] h-[500px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(56,189,248,0.06) 0%, transparent 60%)",
          filter: "blur(90px)",
        }}
      />

      {/* Right subtle purple */}
      <div
        className="absolute top-[15%] right-[-5%] w-[600px] h-[500px]"
        style={{
          background: "radial-gradient(ellipse at 60% 40%, rgba(139,92,246,0.05) 0%, transparent 60%)",
          filter: "blur(80px)",
        }}
      />

      {/* Center warm accent */}
      <div
        className="absolute top-[50%] left-[40%] w-[500px] h-[400px]"
        style={{
          background: "radial-gradient(circle, rgba(251,146,60,0.03) 0%, transparent 55%)",
          filter: "blur(70px)",
        }}
      />

      {/* Subtle star-dust dots */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 40%, rgba(10,14,26,0.6) 100%)",
        }}
      />
    </div>
  );
};

export default SpaceBackground;
