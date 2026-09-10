import { ReactNode, ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * Typography behaves as part of the environment: thin, large, spacious.
 * Never bold-by-default.
 */

export function DisplayText({
  children,
  className,
  as: As = "h1",
  tone = "primary",
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  tone?: "primary" | "muted";
}) {
  return (
    <As
      className={cn(
        "font-display font-light leading-[0.93] tracking-[-0.01em]",
        "text-[clamp(2.75rem,8vw,7.5rem)]",
        tone === "primary" ? "text-foreground/92" : "text-foreground/45",
        className
      )}
    >
      {children}
    </As>
  );
}

export function Heading({
  children,
  className,
  level = 2,
  size = "lg",
}: {
  children: ReactNode;
  className?: string;
  level?: 2 | 3 | 4;
  size?: "sm" | "md" | "lg";
}) {
  const As = (`h${level}` as unknown) as ElementType;
  return (
    <As
      className={cn(
        "font-display text-foreground",
        size === "lg" && "text-[clamp(1.9rem,4.5vw,3.75rem)] font-light leading-[1.04]",
        size === "md" && "text-xl font-normal md:text-2xl",
        size === "sm" && "text-base font-medium",
        className
      )}
    >
      {children}
    </As>
  );
}

/** Monospace eyebrow / section label. */
export function Eyebrow({
  children,
  className,
  tone = "warm",
}: {
  children: ReactNode;
  className?: string;
  tone?: "warm" | "cool" | "muted";
}) {
  return (
    <p
      className={cn(
        "font-mono text-[11px] uppercase tracking-[0.14em]",
        tone === "warm" && "text-primary",
        tone === "cool" && "text-[hsl(var(--accent-cool))]",
        tone === "muted" && "text-muted-foreground",
        className
      )}
    >
      {children}
    </p>
  );
}

export function Lede({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "max-w-2xl text-base font-light leading-relaxed text-muted-foreground md:text-lg",
        className
      )}
    >
      {children}
    </p>
  );
}
