import { cn } from "@/lib/utils";

type Severity = "info" | "warn" | "error" | "critical";
type Status = "pending" | "processing" | "processed" | "failed" | "skipped" | "connected" | "degraded" | "disconnected" | "error";

const SEV: Record<Severity, string> = {
  info: "bg-muted text-muted-foreground border-border",
  warn: "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] dark:text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30",
  error: "bg-destructive/10 text-destructive border-destructive/30",
  critical: "bg-destructive text-destructive-foreground border-destructive",
};

const STAT: Record<string, string> = {
  processed: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] dark:text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
  connected: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] dark:text-[hsl(var(--success))] border-[hsl(var(--success))]/30",
  processing: "bg-[hsl(var(--accent-cool))]/10 text-[hsl(var(--accent-cool))] dark:text-[hsl(var(--accent-cool))] border-[hsl(var(--accent-cool))]/30",
  pending: "bg-muted text-muted-foreground border-border",
  failed: "bg-destructive/10 text-destructive border-destructive/30",
  error: "bg-destructive/10 text-destructive border-destructive/30",
  degraded: "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] dark:text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30",
  skipped: "bg-muted text-muted-foreground border-border",
  disconnected: "bg-muted text-muted-foreground border-border",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border uppercase tracking-wide", SEV[severity])}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border uppercase tracking-wide", STAT[status] ?? STAT.pending)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
