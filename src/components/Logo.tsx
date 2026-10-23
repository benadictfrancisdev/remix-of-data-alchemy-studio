import { cn } from "@/lib/utils";
import brandMark from "@/assets/spaceforge-s-mark-tile.png";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  iconOnly?: boolean;
}

const Logo = ({ className, size = "md", showText = true, iconOnly = false }: LogoProps) => {
  const iconSizes = { sm: 26, md: 30, lg: 40, xl: 52 };
  const textSizes = { sm: "text-[15px]", md: "text-[18px]", lg: "text-[22px]", xl: "text-[28px]" };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <img
        src={brandMark}
        width={iconSizes[size]}
        height={iconSizes[size]}
        alt="SpaceForge"
        draggable={false}
        className="shrink-0"
      />
      {showText && !iconOnly && (
        <span className={cn(textSizes[size], "leading-none flex items-baseline text-foreground font-display font-semibold tracking-tight")}>
          <span>Space</span>
          <span style={{ color: "var(--sf-silver-blue)" }}>Forge</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
