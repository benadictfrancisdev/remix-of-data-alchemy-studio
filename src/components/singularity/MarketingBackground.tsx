export type AmbientVariant = "horizon" | "core" | "spiral" | "eclipse" | "drift" | "lens";
// Compatibility adapter: public pages inherit the shared neutral theme.
export default function MarketingBackground(_: { variant?: AmbientVariant }) { return null; }
