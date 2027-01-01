"""Regression check for cleaning a large browser-only dataset.
Run: python3 scripts/verify-cleaned-large.py. Uses a 6,001-row local CSV; no cloud or AI calls.
"""
import asyncio
import json
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright, expect

BASE = "http://localhost:8080"
ORIGIN = urlsplit(BASE)[:2]
OUT = Path("/tmp/browser/cleaned-large")
OUT.mkdir(parents=True, exist_ok=True)
expect.set_options(timeout=30_000)

async def main():
    errors = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await context.new_page()
        page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
        page.on("response", lambda r: errors.append(f"HTTP {r.status}: {r.url}") if r.status >= 400 and urlsplit(r.url)[:2] == ORIGIN else None)
        page.on("requestfailed", lambda r: errors.append(f"REQFAIL: {r.url} ({r.failure})") if "ERR_ABORTED" not in (r.failure or "") and urlsplit(r.url)[:2] == ORIGIN else None)
        try:
            await page.goto(BASE + "/data-agent?demo=true&tab=upload", wait_until="domcontentloaded")
            await page.evaluate("""async () => {
              localStorage.clear(); sessionStorage.clear();
              localStorage.setItem('onboarding-completed','true');
              localStorage.setItem('spaceforge-user-role','analyst');
              await new Promise(resolve => { const r = indexedDB.deleteDatabase('spaceforge-full-datasets'); r.onsuccess = r.onerror = r.onblocked = () => resolve(); });
            }""")
            await page.reload(wait_until="domcontentloaded")
            rows = ["Category,Revenue"] + [f'" Region {i} ",{i + 1}' for i in range(6001)]
            await page.get_by_label("Upload data files", exact=True).set_input_files({
                "name": "large-clean.csv", "mimeType": "text/csv", "buffer": "\n".join(rows).encode()
            })
            await page.wait_for_url("**tab=preview")
            await expect(page.get_by_role("button", name="Trim text", exact=True)).to_be_visible()
            await expect(page.get_by_text("6,001", exact=False).first).to_be_visible()
            print("check 1 ok: uploaded 6,001 rows with padded text")

            await page.get_by_role("button", name="Trim text", exact=True).click()
            await expect(page.get_by_role("button", name="Trim text", exact=True)).to_be_enabled()
            count = await page.evaluate("""async () => {
              const items = JSON.parse(localStorage.getItem('spaceforge-dataset-library:guest') || '[]');
              const d = items.find(x => x.state === 'cleaned');
              if (!d) return null;
              const db = await new Promise((resolve, reject) => { const r = indexedDB.open('spaceforge-full-datasets', 1); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
              const meta = await new Promise((resolve, reject) => { const r = db.transaction('metadata').objectStore('metadata').get(JSON.stringify(['guest', d.id + ':cleaned'])); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
              db.close();
              return meta ? meta.count : null;
            }""")
            assert count == 6001, f"full cleaned row count was {count}"
            await page.screenshot(path=str(OUT / "cleaned.png"))
            print("check 2 ok: Trim text saved all 6,001 cleaned rows")

            await page.goto(BASE + "/data-agent?demo=true&tab=chat", wait_until="domcontentloaded")
            ask = page.get_by_test_id("ask-panel")
            await expect(ask).to_be_visible()
            await expect(ask.get_by_role("alert").filter(has_text="Only")).to_have_count(0)
            await ask.get_by_label("Your question", exact=True).fill("total Revenue by Category")
            await ask.get_by_role("button", name="Ask", exact=True).click()
            await expect(ask.get_by_role("region", name="Answer", exact=True)).to_be_visible()
            await expect(ask.get_by_text("6,001 of 6,001 rows used", exact=True)).to_be_visible()
            await page.screenshot(path=str(OUT / "ask.png"))
            print("check 3 ok: Ask opens and calculates from all cleaned rows")

            await page.goto(BASE + "/analytics", wait_until="domcontentloaded")
            insights = page.get_by_test_id("insights-panel")
            await expect(insights).to_be_visible()
            await expect(insights.get_by_role("alert").filter(has_text="Only")).to_have_count(0)
            await expect(insights.get_by_text("Calculated from all 6,001 rows", exact=False)).to_be_visible()
            await expect(insights.get_by_role("heading", name="Calculated results", exact=True)).to_be_visible()
            await page.screenshot(path=str(OUT / "insights.png"))
            print("check 4 ok: Insights opens with all cleaned rows")
            assert not errors, errors
        except Exception:
            print("FAILED at", page.url)
            print(await page.locator("body").aria_snapshot())
            await page.screenshot(path=str(OUT / "failure.png"))
            raise
        finally:
            await browser.close()

asyncio.run(main())
