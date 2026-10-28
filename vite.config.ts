import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { prerenderHeadPlugin } from "./seo/prerenderHead";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    server: {
      host: "::",
      port: 8080,
    },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(env.VITE_SUPABASE_URL || "https://vebczmpouzpzzfalwsdm.supabase.co"),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(env.VITE_SUPABASE_PUBLISHABLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZlYmN6bXBvdXpwenpmYWx3c2RtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5OTE2NDYsImV4cCI6MjA4NjU2NzY0Nn0.6FjpHOGQyvYJAklpmJDFCBHQ46fPKVt17BdFJlWtjvQ"),
    },
    plugins: [react(), mode === "development" && componentTagger(), prerenderHeadPlugin(path.resolve(__dirname, "seo/route-meta.json"))].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      dedupe: ["react", "react-dom", "react/jsx-runtime", "@tanstack/react-query"],
    },
    optimizeDeps: {
      include: ["react", "react-dom", "@tanstack/react-query"],
    },
  };
});
