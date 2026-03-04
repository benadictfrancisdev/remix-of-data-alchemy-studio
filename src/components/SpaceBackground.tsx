import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();

  // Light mode — soft gradient sky
  if (theme === "light") {
    return (
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(220 30% 97%) 0%, hsl(225 25% 95%) 40%, hsl(230 22% 93%) 70%, hsl(225 28% 95%) 100%)",
          }}
        />
        <div
          className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[800px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse, hsl(216 60% 88% / 0.5) 0%, transparent 65%)",
            filter: "blur(60px)",
          }}
        />
        <div className="absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>
    );
  }

  // Dark mode — transparent, global canvases from index.html show through
  return null;
};

export default SpaceBackground;