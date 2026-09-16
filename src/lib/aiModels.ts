/**
 * Reasoning modes for SpaceForge intelligence.
 * Vendor model names are intentionally never exposed — the app presents
 * white-labelled tiers and the backend maps them to the actual engine.
 */
export type ModelMode = "auto" | "swift" | "core" | "deep";

export interface ModelModeInfo {
  id: ModelMode;
  label: string;
  tagline: string;
  credits: string;
}

export const MODEL_MODES: ModelModeInfo[] = [
  { id: "auto", label: "Auto", tagline: "Picks the right engine per task", credits: "1–2 credits" },
  { id: "swift", label: "Swift", tagline: "Fastest answers, light reasoning", credits: "1 credit" },
  { id: "core", label: "Core", tagline: "Balanced analysis and depth", credits: "1 credit" },
  { id: "deep", label: "Deep Research", tagline: "Slowest, strongest multi-step reasoning", credits: "2 credits" },
];

const STORAGE_KEY = "sf_model_mode";
const EVENT = "sf-model-mode-change";

export function getModelMode(): ModelMode {
  if (typeof window === "undefined") return "auto";
  const v = window.localStorage.getItem(STORAGE_KEY) as ModelMode | null;
  return v && MODEL_MODES.some((m) => m.id === v) ? v : "auto";
}

export function setModelMode(mode: ModelMode) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, mode);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: mode }));
}

export function subscribeModelMode(cb: (mode: ModelMode) => void): () => void {
  const handler = () => cb(getModelMode());
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
