import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();

  if (theme === "light") {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(160 18% 96%) 0%, hsl(165 14% 93%) 40%, hsl(160 18% 96%) 100%)",
          }}
        />
        <div
          className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[900px] h-[600px]"
          style={{
            background: "radial-gradient(ellipse, hsl(168 40% 88% / 0.4) 0%, transparent 65%)",
            filter: "blur(80px)",
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {/* Deep space base — dark green-black */}
      <div className="absolute inset-0" style={{ background: "#030d0a" }} />

      {/* Large teal-green nebula cloud — top right */}
      <div
        className="absolute -top-[10%] right-[-8%] w-[1000px] h-[700px]"
        style={{
          background: "radial-gradient(ellipse at 60% 40%, rgba(13,148,136,0.12) 0%, rgba(6,95,70,0.06) 35%, transparent 65%)",
          filter: "blur(100px)",
        }}
      />

      {/* Deep emerald nebula — left center */}
      <div
        className="absolute top-[15%] left-[-12%] w-[800px] h-[600px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(16,185,129,0.1) 0%, rgba(6,78,59,0.05) 40%, transparent 65%)",
          filter: "blur(110px)",
        }}
      />

      {/* Subtle purple-mauve haze — upper center */}
      <div
        className="absolute top-[5%] left-[30%] w-[700px] h-[500px]"
        style={{
          background: "radial-gradient(ellipse at 50% 40%, rgba(120,80,140,0.07) 0%, rgba(80,50,100,0.03) 40%, transparent 60%)",
          filter: "blur(90px)",
        }}
      />

      {/* Dark green-teal fog — mid right */}
      <div
        className="absolute top-[40%] right-[5%] w-[600px] h-[500px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(20,120,100,0.08) 0%, rgba(10,60,50,0.04) 40%, transparent 60%)",
          filter: "blur(80px)",
        }}
      />

      {/* Bottom atmospheric glow — warm teal horizon */}
      <div
        className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-[1200px] h-[400px]"
        style={{
          background: "radial-gradient(ellipse at 50% 80%, rgba(13,148,136,0.1) 0%, rgba(6,95,70,0.04) 40%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Scattered dust — faint cyan wisps */}
      <div
        className="absolute top-[60%] left-[10%] w-[400px] h-[300px]"
        style={{
          background: "radial-gradient(circle, rgba(94,234,212,0.04) 0%, transparent 55%)",
          filter: "blur(50px)",
        }}
      />

      {/* Deep space dust — subtle warm accent */}
      <div
        className="absolute top-[30%] left-[50%] w-[500px] h-[400px]"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, rgba(180,140,100,0.03) 0%, transparent 50%)",
          filter: "blur(70px)",
        }}
      />

      {/* Vignette — deep edges */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 40%, rgba(3,13,10,0.6) 100%)",
        }}
      />

      {/* Subtle grain texture */}
      <div
        className="absolute inset-0 opacity-[0.012]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default SpaceBackground;
