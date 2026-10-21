import { useCallback, useEffect, useState } from "react";

const KEY = "sf-motion-paused";

/** Homepage animation state: paused by user toggle (persisted) or by OS reduced-motion. */
export function useHeroMotion() {
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(() => {
    try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const toggle = useCallback(() => {
    setPaused((p) => {
      const next = !p;
      try { localStorage.setItem(KEY, next ? "1" : "0"); } catch { /* ignore */ }
      return next;
    });
  }, []);

  return { still: paused || reduced, paused, reduced, toggle };
}
