// The browser's shared invoke wrapper sends an `x-request-id` header with every call.
// A function whose preflight does not allow it is blocked by the browser for every
// signed-in user, so each browser-called function must allow that header.
import { expect, test } from "bun:test";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "supabase", "functions");
// Called only by outside services, never by the browser.
const SERVER_ONLY = new Set(["razorpay-webhook"]);

test("the browser wrapper still sends the tracing header this rule protects", () => {
  expect(readFileSync(join(import.meta.dir, "..", "src", "lib", "patchSupabaseFunctions.ts"), "utf8")).toContain('headers["x-request-id"]');
});

test("every browser-called function allows the x-request-id header", () => {
  const blocked: string[] = [];
  for (const name of readdirSync(ROOT)) {
    const file = join(ROOT, name, "index.ts");
    if (name.startsWith("_") || SERVER_ONLY.has(name) || !existsSync(file)) continue;
    const source = readFileSync(file, "utf8");
    const ok = source.includes("../_shared/cors.ts") || /Access-Control-Allow-Headers[^\n]*\n?[^\n]*x-request-id/i.test(source);
    if (!ok) blocked.push(name);
  }
  expect(blocked).toEqual([]);
});

test("the shared headers add x-request-id to the standard list", () => {
  expect(readFileSync(join(ROOT, "_shared", "cors.ts"), "utf8")).toContain(", x-request-id");
});
