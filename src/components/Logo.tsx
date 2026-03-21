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
      <img
        src="/images/spaceforge-logo.png"
        alt="SpaceForge Logo"
        className={cn(sizeClasses[size], "rounded-lg object-contain")}
      />
      {showText && (
        <span className={cn("font-bold text-foreground tracking-tight", textSizeClasses[size])}>
          SpaceForge
          <span className="text-[10px] ml-1.5 px-1.5 py-0.5 rounded border border-primary/20 bg-primary/5 text-primary font-semibold align-super">
            AI
          </span>
        </span>
      )}
    </div>
  );
};

export default Logo;
