import { ReactNode, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState, ErrorState, LoadingState } from "./states";

/** Metric readout. Renders values; it never fetches its own data. */
export function Metric({
  label,
  value,
  unit,
  delta,
  deltaDirection,
  hint,
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  delta?: string;
  deltaDirection?: "up" | "down" | "flat";
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("border border-border bg-card p-4", className)}>
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-light tabular-nums text-foreground">
        {value}
        {unit && <span className="ml-1 text-sm text-muted-foreground">{unit}</span>}
      </p>
      {delta && (
        <p
          className={cn(
            "mt-1 font-mono text-[11px] tabular-nums",
            deltaDirection === "up" && "text-[hsl(var(--success))]",
            deltaDirection === "down" && "text-destructive",
            (!deltaDirection || deltaDirection === "flat") && "text-muted-foreground"
          )}
        >
          {deltaDirection === "up" ? "▲ " : deltaDirection === "down" ? "▼ " : ""}
          {delta}
        </p>
      )}
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Key/value technical readout, monospace, table-like rather than prose. */
export function DataBlock({
  rows,
  className,
}: {
  rows: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-border border border-border bg-card", className)}>
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {row.label}
          </dt>
          <dd className="font-mono text-sm tabular-nums text-foreground">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface DataColumn<T> {
  key: string;
  header: string;
  numeric?: boolean;
  sortable?: boolean;
  width?: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

/**
 * Enterprise table: hairline separators, monospace right-aligned numerics,
 * client-side sorting, and built-in loading / empty / error states.
 * It receives structured data — it implements no business or plan logic.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  loading,
  error,
  emptyTitle = "No records",
  emptyDescription,
  onRetry,
  className,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  caption?: string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: ReactNode;
  className?: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((c) => c.key === sort.key);
    if (!column?.sortValue) return rows;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = column.sortValue!(a);
      const bv = column.sortValue!(b);
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor;
      return String(av).localeCompare(String(bv)) * factor;
    });
  }, [rows, sort, columns]);

  if (loading) return <LoadingState className={className} />;
  if (error)
    return <ErrorState description={error} action={onRetry} className={className} />;
  if (!rows.length)
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} className={className} />
    );

  return (
    <div className={cn("w-full overflow-x-auto border border-border bg-card", className)}>
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-border">
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  style={column.width ? { width: column.width } : undefined}
                  aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"}
                  className={cn(
                    "px-4 py-2.5 font-mono text-[10px] font-normal uppercase tracking-[0.14em] text-muted-foreground",
                    column.numeric ? "text-right" : "text-left"
                  )}
                >
                  {column.sortable && column.sortValue ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSort((prev) =>
                          prev?.key === column.key
                            ? { key: column.key, dir: prev.dir === "asc" ? "desc" : "asc" }
                            : { key: column.key, dir: "asc" }
                        )
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 uppercase tracking-[0.14em] hover:text-foreground",
                        active && "text-foreground"
                      )}
                    >
                      {column.header}
                      {active ? (
                        sort!.dir === "asc" ? (
                          <ArrowUp className="size-3" aria-hidden="true" />
                        ) : (
                          <ArrowDown className="size-3" aria-hidden="true" />
                        )
                      ) : (
                        <ChevronsUpDown className="size-3 opacity-50" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr
              key={getRowId(row)}
              className="border-b border-border last:border-0 transition-colors hover:bg-[hsl(var(--elevated))]"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    "px-4 py-3 align-middle text-foreground",
                    column.numeric
                      ? "text-right font-mono tabular-nums"
                      : "text-left"
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
