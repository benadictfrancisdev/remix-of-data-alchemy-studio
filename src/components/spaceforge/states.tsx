import { ReactNode } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared feedback states. The SpaceForge identity shows up here through
 * quiet orbit motifs — never through dramatic illustration.
 * All motion has a static fallback under prefers-reduced-motion (global rule).
 */

function OrbitMotif({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative grid size-14 place-items-center", className)}
    >
      <span className="absolute inset-0 rounded-full border border-[hsl(var(--accent-cool)/0.22)]" />
      <span className="absolute inset-2.5 rounded-full border border-border" />
      <span className="size-1.5 rounded-full bg-primary" />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border border-border bg-card px-6 py-16 text-center",
        className
      )}
    >
      <OrbitMotif />
      <h3 className="mt-5 text-base font-medium text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function LoadingState({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center px-6 py-16 text-center",
        className
      )}
    >
      <div aria-hidden="true" className="relative grid size-12 place-items-center">
        <span className="absolute inset-0 rounded-full border border-border" />
        <span className="sf-orbit-spin absolute inset-0 rounded-full border border-transparent border-t-[hsl(var(--accent-cool))]" />
        <span className="size-1 rounded-full bg-[hsl(var(--accent-cool))]" />
      </div>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center border border-[hsl(var(--destructive)/0.3)] bg-card px-6 py-14 text-center",
        className
      )}
    >
      <AlertTriangle aria-hidden="true" className="size-5 text-destructive" />
      <h3 className="mt-4 text-base font-medium text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/**
 * Subscription-restricted state. Renders the restriction that existing
 * product logic already resolved — it never decides entitlement itself.
 */
export function LockedState({
  title = "Available on a higher plan",
  description,
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border border-border bg-[hsl(var(--elevated))] px-6 py-14 text-center",
        className
      )}
    >
      <Lock aria-hidden="true" className="size-4 text-primary" />
      <h3 className="mt-4 text-base font-medium text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
