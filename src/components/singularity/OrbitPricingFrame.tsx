import type { ReactNode } from "react";

export default function OrbitPricingFrame({ children }: { children: ReactNode }) {
  return (
    <div className="orbit-pricing-frame">
      <div className="pricing-orbits" aria-hidden="true">
        <span /><span /><span /><span />
        <i />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}