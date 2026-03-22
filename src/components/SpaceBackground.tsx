import { useTheme } from "@/hooks/useTheme";
import { useState } from "react";

const SpaceBackground = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [darkImgError, setDarkImgError] = useState(false);
  const [lightImgError, setLightImgError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{ contain: "strict" }}
    >
      {/* Dark mode background */}
      {!isLight && !darkImgError && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.7 }}
        >
          <img
            src="/images/space-bg.png"
            alt=""
            className="w-full h-full object-cover"
            onError={() => setDarkImgError(true)}
            loading="eager"
            decoding="async"
          />
        </div>
      )}

      {/* Light mode background */}
      {isLight && !lightImgError && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: 0.35 }}
        >
          <img
            src="/images/light-bg.webp"
            alt=""
            className="w-full h-full object-cover"
            onError={() => setLightImgError(true)}
            loading="eager"
            decoding="async"
          />
        </div>
      )}

      {/* Fallback gradient for dark mode (shown if image missing) */}
      {!isLight && darkImgError && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 20% 50%, hsl(222 80% 12% / 0.8) 0%, hsl(222 38% 5%) 100%)",
          }}
        />
      )}

      {/* Light mode overlay */}
      {isLight && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(220 25% 97% / 0.7) 0%, hsl(210 40% 96% / 0.5) 40%, hsl(220 25% 97% / 0.75) 100%)",
          }}
        />
      )}

      {/* Dark mode depth overlay */}
      {!isLight && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(222 38% 7% / 0.4) 0%, hsl(222 38% 7% / 0.25) 50%, hsl(222 38% 7% / 0.5) 100%)",
          }}
        />
      )}

      {/* Vignette */}
      <div className="absolute inset-0 space-vignette" />
    </div>
  );
};

export default SpaceBackground;
