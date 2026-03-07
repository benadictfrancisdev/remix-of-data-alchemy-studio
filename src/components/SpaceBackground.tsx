import { useTheme } from "@/hooks/useTheme";

const SpaceBackground = () => {
  const { theme } = useTheme();

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none">
      {theme === "light" ? (
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(180 20% 97%) 0%, hsl(180 15% 95%) 40%, hsl(180 20% 97%) 100%)",
          }}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(180 33% 7%) 0%, hsl(180 30% 9%) 40%, hsl(180 33% 7%) 100%)",
          }}
        />
      )}
    </div>
  );
};

export default SpaceBackground;
