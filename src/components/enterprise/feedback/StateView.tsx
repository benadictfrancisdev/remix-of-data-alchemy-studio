import { ReactNode } from "react";
import { EmptyState, ErrorState, LoadingState, LockedState } from "@/components/spaceforge";

type Kind = "empty" | "loading" | "error" | "permission" | "success";

interface StateViewProps {
  kind: Kind;
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Backwards-compatible wrapper kept for existing call sites.
 * Rendering is delegated to the shared SpaceForge state primitives so the
 * whole application shows one feedback language.
 */
export function StateView({ kind, title, description, action, className }: StateViewProps) {
  if (kind === "loading") return <LoadingState label={title ?? "Loading"} className={className} />;
  if (kind === "error")
    return <ErrorState title={title} description={description} action={action} className={className} />;
  if (kind === "permission")
    return <LockedState title={title} description={description} action={action} className={className} />;
  return (
    <EmptyState
      title={title ?? (kind === "success" ? "Done" : "Nothing here yet")}
      description={description}
      action={action}
      className={className}
    />
  );
}
