import fs from "fs";
import { renderHead, type RouteMeta } from "../seo/prerenderHead";

const meta: Record<string, RouteMeta> = JSON.parse(fs.readFileSync("seo/route-meta.json", "utf8"));
const sitemap = fs.readFileSync("public/sitemap.xml", "utf8");
const index = fs.readFileSync("index.html", "utf8");
let fail = 0;
const check = (ok: boolean, msg: string) => { if (!ok) { fail++; console.error("FAIL", msg); } };

const locs = [...sitemap.matchAll(/<loc>https:\/\/www\.spaceforge\.in([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
for (const l of locs) check(!!meta[l], `sitemap route ${l} has preview metadata`);
const titles = Object.values(meta).map((m) => m.title);
check(new Set(titles).size === titles.length, "titles are unique");

const html = renderHead(index, "/founder", meta["/founder"]);
check(html.includes(`<link rel="canonical" href="https://www.spaceforge.in/founder"`), "founder canonical points to itself");
check(html.includes(`property="og:url" content="https://www.spaceforge.in/founder"`), "founder og:url points to itself");
check(html.includes("founder-benadict-francis.jpg"), "founder share image uses founder photo");

const robots = fs.readFileSync("public/robots.txt", "utf8");
check((robots.match(/User-agent:/g) || []).length === 1, "robots has a single crawler group");
for (const p of ["/app/", "/data-agent", "/shared/"]) check(robots.includes(`Disallow: ${p}`), `robots blocks ${p}`);

console.log(fail ? `${fail} failed` : `all route-meta checks passed (${locs.length} routes)`);
process.exit(fail ? 1 : 0);
