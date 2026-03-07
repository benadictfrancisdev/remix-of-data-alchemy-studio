import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

const Logo = ({ className, size = "md", showText = true }: LogoProps) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-9 h-9",
    lg: "w-12 h-12",
    xl: "w-16 h-16"
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl"
  };

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Teal rounded-xl icon with sparkle */}
      <div className={cn(
        "relative flex items-center justify-center rounded-xl bg-primary",
        sizeClasses[size]
      )}>
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
          <path
            d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
            fill="white"
            strokeWidth="0"
          />
        </svg>
      </div>

      {showText && (
        <span className={cn("font-bold text-foreground tracking-tight", textSizeClasses[size])}>
          Space <span className="font-bold">Forge</span>
          <span className="text-[10px] ml-1.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold align-super">AI</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
