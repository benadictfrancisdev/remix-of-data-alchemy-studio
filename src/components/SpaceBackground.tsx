import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Background image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "url('/images/space-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: isLight ? 0.12 : 0.7,
        }}
      />

      {/* Light mode: soft gradient overlay for readability */}
      {isLight && (
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(220 25% 97% / 0.88) 0%, hsl(230 40% 96% / 0.82) 40%, hsl(220 25% 97% / 0.9) 100%)",
          }}
        />
      )}

      {/* Dark mode: subtle overlay to deepen contrast */}
      {!isLight && (
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(222 38% 7% / 0.4) 0%, hsl(222 38% 7% / 0.25) 50%, hsl(222 38% 7% / 0.5) 100%)",
          }}
        />
      )}

      {/* Vignette */}
      <div className="absolute inset-0 space-vignette" />

      {/* Bottom fade into content */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-background via-background/40 to-transparent" />
    </div>
  );
};

export default SpaceBackground;
