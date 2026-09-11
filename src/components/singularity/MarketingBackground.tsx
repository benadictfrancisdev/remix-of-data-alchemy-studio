export type AmbientVariant = "horizon" | "core" | "spiral" | "eclipse" | "drift" | "lens";

interface Props {
  variant?: AmbientVariant;
}

/**
 * Ambient deep-space backdrop. Each variant is a different reading of the same
 * black-hole language so every route feels related but never identical.
 */
export default function MarketingBackground({ variant = "horizon" }: Props) {
  return (
    <div className={`singularity-ambient singularity-ambient--${variant}`} aria-hidden="true">
      <div className="singularity-ambient__stars" />
      <div className="singularity-ambient__horizon" />
      <div className="singularity-ambient__disc" />
      <div className="singularity-ambient__rings">
        <span />
        <span />
        <span />
      </div>
      <div className="singularity-ambient__vignette" />
    </div>
  );
}
