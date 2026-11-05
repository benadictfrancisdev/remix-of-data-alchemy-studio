import { expect, test } from "bun:test";
import config from "../vercel.json";

test("Studio deep links use an extensionless SPA destination with clean URLs", () => {
  expect(config.cleanUrls).toBe(true);
  const fallback = config.rewrites.find(rule => new RegExp(`^${rule.source}$`).test("/studio"));
  expect(fallback?.destination).toBe("/index");
});

test("Studio refreshes and trailing slashes retain the SPA fallback", () => {
  for (const path of ["/studio/", "/studio?dashboard=manual", "/auth", "/explore"]) {
    const fallback = config.rewrites.find(rule => new RegExp(`^${rule.source}$`).test(path));
    expect(fallback?.destination).toBe("/index");
  }
});