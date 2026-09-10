import { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared orbit / node visual grammar. All SpaceForge module iconography
 * uses this one grammar so the six domains read as one system.
 * Purely decorative — always aria-hidden.
 */

export function Orbit({
  children,
  className,
  tone = "cool",
}: {
  children?: ReactNode;
  className?: string;
  tone?: "cool" | "warm";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-16 place-items-center rounded-full border",
        tone === "cool"
          ? "border-[hsl(var(--accent-cool)/0.24)] text-[hsl(var(--accent-cool))]"
          : "border-[hsl(var(--primary)/0.28)] text-primary",
        className
      )}
    >
      <span className="absolute -inset-2 rounded-full border border-foreground/[0.07]" />
      {children}
    </span>
  );
}

/** Small static constellation motif for empty states and quiet accents. */
export function Constellation({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 80"
      className={cn("w-28 text-[hsl(var(--accent-cool))]", className)}
    >
      <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.35">
        <path strokeDasharray="4 8" d="M20 60 L48 26 L84 40 L104 18" />
        <path strokeDasharray="4 8" d="M48 26 L60 66 L84 40" />
      </g>
      {[
        [20, 60],
        [48, 26],
        [84, 40],
        [104, 18],
        [60, 66],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="currentColor" />
      ))}
    </svg>
  );
}
