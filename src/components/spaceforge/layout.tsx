import { ReactNode, ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * SpaceForge layout primitives.
 * Purely presentational — no data fetching, no entitlement logic.
 */

export function Container({
  children,
  className,
  size = "default",
}: {
  children: ReactNode;
  className?: string;
  size?: "narrow" | "default" | "wide";
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-6 lg:px-8",
        size === "narrow" && "max-w-3xl",
        size === "default" && "max-w-6xl",
        size === "wide" && "max-w-[1440px]",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Marketing / editorial rhythm section. Density comes from information
 * architecture, not from removing whitespace.
 */
export function Section({
  children,
  className,
  as: As = "section",
  density = "airy",
  bordered = true,
  id,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  density?: "airy" | "regular" | "compact";
  bordered?: boolean;
  id?: string;
  ariaLabel?: string;
}) {
  return (
    <As
      id={id}
      aria-label={ariaLabel}
      className={cn(
        "relative",
        density === "airy" && "py-20 md:py-32",
        density === "regular" && "py-14 md:py-20",
        density === "compact" && "py-8 md:py-12",
        bordered && "border-b border-border",
        className
      )}
    >
      {children}
    </As>
  );
}

/** Flat elevated surface. Depth via elevation + hairline, never heavy shadow. */
export function Surface({
  children,
  className,
  elevated = false,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  elevated?: boolean;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "border border-border",
        elevated ? "bg-[hsl(var(--elevated))]" : "bg-card",
        interactive &&
          "transition-colors duration-300 [transition-timing-function:cubic-bezier(0.16,1,0.3,1)] hover:bg-[hsl(var(--elevated))]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Operational panel with an optional hairline header row. */
export function Panel({
  title,
  meta,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Surface className={cn("flex flex-col", className)}>
      {(title || actions) && (
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          <div className="min-w-0">
            {title && (
              <h3 className="truncate text-sm font-medium text-foreground">{title}</h3>
            )}
            {meta && (
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                {meta}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </Surface>
  );
}

/** Compact operational toolbar. Wraps rather than overflows on mobile. */
export function CommandBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 border-b border-border bg-card px-4 py-2.5",
        className
      )}
    >
      {children}
    </div>
  );
}
