/**
 * SpaceForge design-system primitives.
 *
 * Rules:
 * - Presentational only. No data fetching, no RBAC, no entitlement resolution.
 * - Consume design tokens from index.css / tailwind.config.ts. Never hardcode colors.
 * - Motion uses cubic-bezier(0.16, 1, 0.3, 1); every animation degrades to a
 *   static state under prefers-reduced-motion (global rule in index.css).
 * - Buttons intentionally reuse the existing shadcn `ui/button` variants.
 */
export { Container, Section, Surface, Panel, CommandBar } from "./layout";
export { DisplayText, Heading, Eyebrow, Lede } from "./typography";
export { EmptyState, LoadingState, ErrorState, LockedState } from "./states";
export { Metric, DataBlock, DataTable } from "./data";
export type { DataColumn } from "./data";
export { Orbit, Constellation } from "./orbit";
