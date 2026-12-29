import os
import asyncio
import json
import re
import secrets
import time
from pathlib import Path
from playwright.async_api import async_playwright, expect

BASE = "http://localhost:8080"
ROOT = Path(__file__).parent
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
expect.set_options(timeout=20_000)

EMAIL = f"spaceforge-live-{int(time.time())}-{secrets.token_hex(3)}@example.com"
PASSWORD = "Aa1!" + secrets.token_urlsafe(18)
CREDS = ROOT / "creds.json"
CREDS.write_text(json.dumps({"email": EMAIL, "password": PASSWORD}))
CREDS.chmod(0o600)

CSV = ROOT / "sales.csv"
with CSV.open("w") as f:
    f.write("Order Date,Region,Product,Revenue,Units,Customer Email\n")
    for i in range(120):
        month = i % 12 + 1
        day = i % 27 + 1
        region = ["North", "South", "East", "West"][i % 4]
        product = ["Alpha", "Beta", "Gamma"][i % 3]
        revenue = 250 + (i % 12) * 55 + (i % 4) * 90 + (i % 3) * 25
        units = 3 + i % 17
        f.write(f"2024-{month:02d}-{day:02d},{region},{product},{revenue},{units},customer{i}@example.com\n")

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await context.new_page()
        page.set_default_timeout(30_000)
        page_errors = []
        console_errors = []
        ai_calls = []
        page.on("pageerror", lambda e: (page_errors.append(str(e)), print("PAGEERROR:", e)))
        page.on("request", lambda r: print("AI REQUEST", r.method, r.url) if "/functions/v1/ai" in r.url else None)
        page.on("response", lambda r: print("AI RESPONSE", r.status, r.url) if "/functions/v1/ai" in r.url else None)
        page.on("console", lambda m: m.type == "error" and console_errors.append(m.text))
        account_created = False
        test_error = None
        cleanup_error = None

        async def click_ai(button, task):
            async with page.expect_response(lambda r: "/functions/v1/ai" in r.url and r.request.method == "POST", timeout=60_000) as info:
                await button.click()
            response = await info.value
            try:
                body = await response.json()
            except Exception:
                body = {"unreadable": (await response.text())[:300]}
            request = response.request.post_data_json
            if response.status != 200 or not isinstance(body, dict) or body.get("ok") is not True:
                raise RuntimeError(f"{task} failed: HTTP {response.status}; {json.dumps(body)[:800]}")
            if not isinstance(request, dict) or set(request) != {"task", "datasetId", "payload"} or request.get("task") != task:
                raise RuntimeError(f"{task} sent an unexpected request shape")
            payload = request["payload"]
            if set(payload) != {"facts", "columns"}:
                raise RuntimeError(f"{task} sent unexpected payload fields: {list(payload)}")
            raw = json.dumps(payload)
            if "Customer Email" in raw or "@example.com" in raw or "rows" in payload:
                raise RuntimeError(f"{task} sent private columns or row values")
            facts = payload["facts"]
            valid_keys = {fact["key"] for fact in facts}
            if task == "insights":
                insights = body["data"].get("insights")
                if not insights:
                    raise RuntimeError("Insights returned successfully but produced no insights")
                unknown = [i.get("evidenceKey") for i in insights if i.get("evidenceKey") not in valid_keys]
                if unknown:
                    raise RuntimeError(f"Insights returned unknown evidence keys: {unknown}")
            else:
                data = body["data"]
                if not data.get("title") or not data.get("summary") or not data.get("sections"):
                    raise RuntimeError("Report returned successfully but was incomplete")
                unknown = [k for s in data["sections"] for k in s.get("evidenceKeys", []) if k not in valid_keys]
                if unknown:
                    raise RuntimeError(f"Report returned unknown evidence keys: {unknown}")
            ai_calls.append({"task": task, "facts": len(facts)})
            print(f"live AI ok: {task}, {len(facts)} calculated facts, no rows or email values sent")
            return body

        async def cleanup():
            async with page.expect_response(lambda r: "/functions/v1/plan-usage" in r.url and r.request.method == "POST") as usage_info:
                await page.goto(BASE + "/billing", wait_until="domcontentloaded")
            usage_response = await usage_info.value
            usage_body = await usage_response.json()
            if usage_response.status == 200 and usage_body.get("success"):
                used = usage_body["data"]["usage"]["ai_credits_used"]
                print("credits used by temporary account:", used)
                if not test_error and used != len(ai_calls):
                    raise RuntimeError(f"Expected {len(ai_calls)} AI credits to be used, backend reported {used}")
            button = page.get_by_role("button", name="Delete my account", exact=True)
            await expect(button).to_be_visible()
            await button.click()
            dialog = page.get_by_role("dialog", name="Delete your account?", exact=True)
            await dialog.get_by_label("Type DELETE to confirm").fill("DELETE")
            await dialog.get_by_label("Your password").fill(PASSWORD)
            async with page.expect_response(lambda r: "/functions/v1/delete-account" in r.url and r.request.method == "POST") as info:
                await dialog.get_by_role("button", name="Delete permanently", exact=True).click()
            response = await info.value
            body = await response.json()
            if response.status != 200 or not body.get("success"):
                raise RuntimeError(f"Account cleanup failed: HTTP {response.status}; {json.dumps(body)[:500]}")
            await expect(page).to_have_url(re.compile(re.escape(BASE) + r"/$"))
            CREDS.unlink(missing_ok=True)
            print("cleanup ok: temporary account and its data deleted")

        try:
            await page.goto(BASE + "/auth", wait_until="domcontentloaded")
            await page.evaluate("() => { localStorage.setItem('onboarding-completed','true'); localStorage.setItem('spaceforge-user-role','analyst'); }")
            await page.reload(wait_until="domcontentloaded")
            await page.get_by_role("tab", name="Sign Up", exact=True).click()
            await page.get_by_label("Display Name", exact=True).fill("Live AI Check")
            await page.get_by_label("Email", exact=True).filter(visible=True).fill(EMAIL)
            await page.get_by_label("Password", exact=True).filter(visible=True).fill(PASSWORD)
            await page.get_by_role("button", name="Create Account", exact=True).click()
            account_created = True
            await expect(page.get_by_role("link", name="Upload a file", exact=True)).to_be_visible()
            print("check 1 ok: temporary account created and signed in")

            await page.goto(BASE + "/data-agent?tab=upload", wait_until="domcontentloaded")
            upload = page.get_by_label("Upload data files", exact=True)
            await expect(upload).to_be_attached()
            async with page.expect_response(lambda r: "/functions/v1/save-dataset" in r.url and r.request.method == "POST") as info:
                await upload.set_input_files(str(CSV))
            saved = await info.value
            saved_body = await saved.json()
            if saved.status != 200 or not saved_body.get("success"):
                raise RuntimeError(f"Dataset upload failed: HTTP {saved.status}; {json.dumps(saved_body)[:600]}")
            summary = page.get_by_role("region", name="Upload summary", exact=True)
            await expect(summary).to_be_visible()
            await expect(summary).to_contain_text("120 rows")
            print("check 2 ok: 120-row account dataset uploaded and saved")
            await page.screenshot(path=str(SHOTS / "1_upload.png"))

            if os.environ.get("ONLY_BRIEFS"):
                meter = page.get_by_test_id("credit-meter").filter(visible=True)
                tools = [("narrative_full", "Full Narrative", "Write the narrative", "report"),
                         ("anomaly_watch", "Anomaly Watch", "Explain with AI", "insights"),
                         ("decision_intel", "Decisions", "Suggest next steps", "insights"),
                         ("ai_scientist", "AI Scientist", "Explain with AI", "insights")]
                for n, (tab, heading, button, task) in enumerate(tools, start=1):
                    await page.goto(BASE + f"/data-agent?tab={tab}", wait_until="domcontentloaded")
                    brief = page.get_by_test_id("ai-brief")
                    await expect(brief.get_by_role("heading", name=heading, exact=True)).to_be_visible()
                    await expect(meter).to_contain_text(f"{n - 1} used / {21 - n} remaining")
                    await click_ai(brief.get_by_role("button", name=button, exact=True), task)
                    if task == "report":
                        region = brief.get_by_role("region", name="Report", exact=True)
                        await expect(region.get_by_role("button", name="Copy", exact=True)).to_be_visible()
                    else:
                        region = brief.get_by_role("region", name="AI explanations", exact=True)
                        await expect(region.locator("article").first).to_contain_text("Suggested next step:")
                    await expect(brief).not_to_contain_text("AI wording was not added")
                    # The box must catch up on this same screen, without moving anywhere.
                    await expect(meter).to_contain_text(f"{n} used / {20 - n} remaining")
                    await brief.screenshot(path=str(SHOTS / f"brief_{tab}.png"))
                    await meter.screenshot(path=str(SHOTS / f"meter_{tab}.png"))
                    print(f"brief check {n} ok: {heading} returned real AI wording; AI Credits box shows {n} used on the same screen")
                if page_errors:
                    raise RuntimeError(f"Page errors occurred: {page_errors}")
                print("all live brief checks passed; AI calls:", ai_calls)
                return
            await page.goto(BASE + "/analytics", wait_until="domcontentloaded")
            insights = page.get_by_test_id("insights-panel")
            await expect(insights).to_contain_text("Calculated from all 120 rows")
            if not os.environ.get("ONLY_VISUAL"):
                await click_ai(insights.get_by_role("button", name="Explain with AI", exact=True), "insights")
                explained = insights.get_by_role("region", name="AI insights", exact=True)
                await expect(explained).to_be_visible()
                await expect(explained.locator("article").first).to_be_visible()
                await expect(explained.locator("article").first).to_contain_text("Suggested next step:")
                print("check 3 ok: Insights returned real AI explanations with browser-calculated evidence")
                await page.screenshot(path=str(SHOTS / "2_insights.png"))

                await click_ai(insights.get_by_role("button", name="Write a report", exact=True), "report")
                report = insights.get_by_role("region", name="Report", exact=True)
                await expect(report).to_be_visible()
                await expect(report.get_by_role("heading", level=2)).to_be_visible()
                await expect(report.get_by_role("button", name="Copy", exact=True)).to_be_visible()
                print("check 4 ok: Insights wrote a real AI report with evidence")
                await page.screenshot(path=str(SHOTS / "3_insights_report.png"))

                await page.goto(BASE + "/data-agent?tab=report", wait_until="domcontentloaded")
                generate = page.get_by_role("button", name="Generate Report", exact=True)
                await expect(generate).to_be_visible()
                await click_ai(generate, "report")
                await expect(page.locator("[data-sonner-toast]").filter(has_text="Report generated with AI wording")).to_be_visible()
                await expect(page.get_by_role("button", name="Export PDF", exact=True)).to_be_visible()
                await expect(page.get_by_text("120 records", exact=False)).to_be_visible()
                print("check 5 ok: Full Report generated with real AI wording and all 120 records")
                await page.screenshot(path=str(SHOTS / "4_full_report.png"))

                await page.goto(BASE + "/data-agent?tab=stakeholder_report", wait_until="domcontentloaded")
                brief = page.get_by_test_id("ai-brief")
                await expect(brief.get_by_role("heading", name="Stakeholder Report", exact=True)).to_be_visible()
                await click_ai(brief.get_by_role("button", name="Write the report", exact=True), "report")
                stakeholder = brief.get_by_role("region", name="Report", exact=True)
                await expect(stakeholder).to_be_visible()
                await expect(stakeholder.get_by_role("button", name="Copy", exact=True)).to_be_visible()
                await expect(brief).not_to_contain_text("AI wording was not added")
                print("check 6 ok: Stakeholder Report generated with real AI wording")
                await page.screenshot(path=str(SHOTS / "5_stakeholder.png"))

            await page.goto(BASE + "/data-agent?tab=visualize", wait_until="domcontentloaded")
            await page.get_by_role("tab", name="AI Report", exact=True).click()
            await expect(page.get_by_text("AI Visualization Report")).to_be_visible()
            active = page.get_by_role("tab", name="AI Report", exact=True)
            await expect(active).to_have_attribute("data-state", "active")
            await page.wait_for_function("""() => { const e = document.querySelector('[role=tab][data-state=active][class*="active]:bg-primary"]'); if (!e) return false; const c = getComputedStyle(e); return c.color === 'rgb(10, 10, 10)' && c.backgroundColor === 'rgb(250, 250, 250)'; }""")
            print("check 7a ok: selected tab is dark text on the light fill")
            await page.screenshot(path=str(SHOTS / "6a_tab.png"))
            visual_generate = page.get_by_role("button", name="Generate Report", exact=True)
            visual_body = await click_ai(visual_generate, "insights")
            await expect(page.locator("[data-sonner-toast]").filter(has_text="Report generated with AI explanations")).to_be_visible()
            await page.get_by_role("tabpanel", name="AI Report").get_by_role("tab", name="Insights", exact=True).click()
            title = visual_body["data"]["insights"][0]["title"]
            await expect(page.get_by_text(title, exact=True)).to_be_visible()
            await expect(page.get_by_role("tabpanel", name="AI Report").get_by_role("button", name="Export PDF", exact=True)).to_be_visible()
            print("check 7 ok: AI Visualization Report generated and displayed real AI explanations")
            await page.screenshot(path=str(SHOTS / "6_visual_report.png"))

            if page_errors:
                raise RuntimeError(f"Page errors occurred: {page_errors}")
            print("all live checks passed; AI calls:", ai_calls)
        except Exception as error:
            test_error = error
            print("FAILED at", page.url)
            print(await page.locator("body").aria_snapshot())
            await page.screenshot(path=str(SHOTS / "failure.png"))
        finally:
            if account_created:
                try:
                    await cleanup()
                except Exception as error:
                    cleanup_error = error
                    print("CLEANUP FAILED:", error)
            await browser.close()

        if test_error:
            raise test_error
        if cleanup_error:
            raise cleanup_error
        if console_errors:
            print("console errors seen (review):", console_errors[:8])

asyncio.run(main())
