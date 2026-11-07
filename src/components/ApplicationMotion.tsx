import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Presentation only: animate visible sections once; never hide unloaded content. */
export default function ApplicationMotion() {
  const { pathname } = useLocation();
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet<Element>();
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || preference.matches) return;
        observer.unobserve(entry.target);
        const animation = entry.target.animate(
          [{ opacity: 0.65, translate: "0 12px" }, { opacity: 1, translate: "0 0" }],
          { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" },
        );
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      });
    }, { threshold: 0.08 });
    const discover = () => {
      document.querySelectorAll("main > section, .sf-home main > section, .workspace-content > div > header, .workspace-content > div > section, [data-scroll-reveal]").forEach(element => {
        if (seen.has(element) || element.closest('[role="dialog"], [role="alertdialog"]')) return;
        seen.add(element);
        if (!preference.matches) observer.observe(element);
      });
    };
    const mutations = new MutationObserver(discover);
    mutations.observe(document.body, { childList: true, subtree: true });
    const stop = () => { if (preference.matches) { observer.disconnect(); animations.forEach(animation => animation.cancel()); animations.clear(); } else discover(); };
    preference.addEventListener("change", stop);
    discover();
    return () => { mutations.disconnect(); observer.disconnect(); animations.forEach(animation => animation.cancel()); preference.removeEventListener("change", stop); };
  }, [pathname]);
  return null;
}