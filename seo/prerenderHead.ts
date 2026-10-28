import fs from "fs";
import path from "path";
import type { Plugin } from "vite";

export const SITE_ORIGIN = "https://www.spaceforge.in";

export interface RouteMeta {
  title: string;
  description: string;
  image?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const setAttr = (html: string, re: RegExp, value: string) =>
  html.replace(re, (_m, pre: string, post: string) => `${pre}${esc(value)}${post}`);

/** Rewrites the static head of index.html so non-JS crawlers see per-page tags. */
export function renderHead(html: string, route: string, meta: RouteMeta): string {
  const url = `${SITE_ORIGIN}${route === "/" ? "/" : route.replace(/\/+$/, "")}`;
  let out = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  const pairs: Array<[RegExp, string]> = [
    [/(<meta name="description" content=")[^"]*(")/, meta.description],
    [/(<meta property="og:title" content=")[^"]*(")/, meta.title],
    [/(<meta property="og:description" content=")[^"]*(")/, meta.description],
    [/(<meta name="twitter:title" content=")[^"]*(")/, meta.title],
    [/(<meta name="twitter:description" content=")[^"]*(")/, meta.description],
    [/(<meta property="og:url" content=")[^"]*(")/, url],
    [/(<link rel="canonical" href=")[^"]*(")/, url],
  ];
  if (meta.image) {
    pairs.push([/(<meta property="og:image" content=")[^"]*(")/, meta.image]);
    pairs.push([/(<meta name="twitter:image" content=")[^"]*(")/, meta.image]);
  }
  for (const [re, v] of pairs) out = setAttr(out, re, v);
  return out;
}

export function prerenderHeadPlugin(metaFile: string): Plugin {
  let outDir = "dist";
  return {
    name: "spaceforge-prerender-head",
    apply: "build",
    configResolved(c) {
      outDir = path.resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const routes: Record<string, RouteMeta> = JSON.parse(fs.readFileSync(metaFile, "utf8"));
      const indexPath = path.join(outDir, "index.html");
      const base = fs.readFileSync(indexPath, "utf8");
      for (const [route, meta] of Object.entries(routes)) {
        const html = renderHead(base, route, meta);
        if (route === "/") {
          fs.writeFileSync(indexPath, html);
          continue;
        }
        const rel = route.replace(/^\/+|\/+$/g, "");
        fs.mkdirSync(path.join(outDir, rel), { recursive: true });
        fs.writeFileSync(path.join(outDir, rel, "index.html"), html);
        fs.writeFileSync(path.join(outDir, `${rel}.html`), html);
      }
    },
  };
}
