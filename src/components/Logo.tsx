import { cn } from "@/lib/utils";
import logoImage from "@/assets/spaceforge-logo-hd.png";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  iconOnly?: boolean;
}

const Logo = ({ className, size = "md", showText = true, iconOnly = false }: LogoProps) => {
  const iconSizes = {
    sm: 28,
    md: 34,
    lg: 44,
    xl: 56,
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  const s = iconSizes[size];

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Official Logo Image */}
      <img
        src={logoImage}
        alt="SpaceForge AI"
        width={s}
        height={s}
        className="shrink-0 object-contain"
        style={{ width: s, height: s }}
      />

      {/* Bold display wordmark */}
      {showText && !iconOnly && (
        <span
          className={cn(
            textSizes[size],
            "font-extrabold tracking-tight bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 bg-clip-text text-transparent leading-none"
          )}
          style={{ fontFamily: "'Poppins', 'Inter', system-ui, sans-serif", letterSpacing: "-0.02em" }}
        >
          SpaceForge
        </span>
      )}
    </div>
  );
};

export default Logo;
