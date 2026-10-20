import { cn } from "@/lib/utils";
import logoAsset from "@/assets/spaceforge-logo-blue.png.asset.json";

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
    sm: "text-[15px]",
    md: "text-[18px]",
    lg: "text-[22px]",
    xl: "text-[28px]",
  };

  const s = iconSizes[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Official Logo Image */}
      <img
        src={logoAsset.url}
        alt="SpaceForge AI"
        width={s}
        height={s}
        className="shrink-0 object-contain rounded-[22%]"
        style={{ width: s, height: s }}
      />

      {/* Singularity wordmark */}
      {showText && !iconOnly && (
        <span
          className={cn(
            textSizes[size],
            "leading-none flex items-baseline text-foreground"
          )}
          style={{
            fontFamily: "'Space Grotesk', 'Inter', system-ui, sans-serif",
            letterSpacing: "0",
          }}
        >
          <span className="font-medium text-muted-foreground">Space</span>
          <span className="font-medium" style={{ color: "var(--sf-silver-blue)" }}>Forge</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
