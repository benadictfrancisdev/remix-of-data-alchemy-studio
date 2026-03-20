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
      {/* Hexagonal Databricks-style logo — red/orange gradient */}
      <div className={cn(
        "relative flex items-center justify-center",
        sizeClasses[size]
      )}>
        <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
          {/* Hexagon background */}
          <defs>
            <linearGradient id="logoHexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(14, 85%, 52%)" />
              <stop offset="100%" stopColor="hsl(4, 78%, 42%)" />
            </linearGradient>
          </defs>
          <path
            d="M24 2L44 14V34L24 46L4 34V14L24 2Z"
            fill="url(#logoHexGrad)"
          />
          {/* Inner S/F interlock mark */}
          <path
            d="M16 16H26C28.2 16 30 17.8 30 20V20C30 22.2 28.2 24 26 24H20C17.8 24 16 25.8 16 28V28C16 30.2 17.8 32 20 32H32"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M32 16V20M16 28V32"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>

      {showText && (
        <span className={cn("font-bold text-foreground tracking-tight", textSizeClasses[size])}>
          Spaceforge
          <span className="text-[10px] ml-1.5 px-1.5 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary font-semibold align-super">
            AI
          </span>
        </span>
      )}
    </div>
  );
};

export default Logo;
