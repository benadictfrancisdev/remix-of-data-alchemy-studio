"""Browser check for the older Data screens (Charts, Full Report, Power BI) on the shared AI service.
Run: python3 scripts/verify-older-ai.py. Uses an isolated fixture and a stand-in AI reply; no cloud calls.
"""
import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright, expect
expect.set_options(timeout=20_000)
BASE = "http://localhost:8080"
SHOTS = Path("/tmp/browser/older-ai/screenshots"); SHOTS.mkdir(parents=True, exist_ok=True)
DS = "3f2b8c1e-5a4d-4e6f-9a7b-1c2d3e4f5a6b"
ROWS = []
for m in range(8):
    for i, region in enumerate(["North", "South", "West"]):
        ROWS.append({"Region": region, "Revenue": 100 + 20 * m + 15 * i + (7 if (m + i) % 3 == 0 else 0), "Units": 5 + m + i, "Order Date": f"2024-{m+1:02d}-1{i}", "Customer Email": f"p{m}{i}@x.com"})
SETUP = "async(a)=>{const fb=await import('/src/lib/firebase.ts');await fb.auth.authStateReady();await new Promise(r=>setTimeout(r,50));if(a.user)Object.defineProperty(fb.auth,'currentUser',{configurable:true,get:()=>({uid:'isolated-older-ai',email:'t@example.com',getIdToken:async()=>'test-token'})});const lib=await import('/src/lib/datasetLibrary.ts');lib.setDatasetOwner('isolated-older-ai');if(a.save)lib.saveDataset({id:a.id,name:'Sales',columns:Object.keys(a.rows[0]),rows:a.rows,rowCount:a.rows.length});lib.setActiveDataset(a.id);}"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width": 1280, "height": 1800})
        page = await ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: (errs.append(str(e)), print("PAGEERROR:", e)))
        calls, others = [], []
        async def fence(route):
            url = route.request.url
            if url.endswith("/functions/v1/ai"):
                body = route.request.post_data_json; calls.append(body)
                t = body["task"]
                if t == "ask": data = {"metric": "Revenue", "aggregation": "sum", "groupBy": "Region", "filters": [], "sort": "desc", "limit": 5, "chartType": "bar"}
                elif t == "insights": data = {"insights": [{"title": "Mock headline", "explanation": "Mock explanation.", "evidenceKey": body["payload"]["facts"][0]["key"], "suggestedAction": "Mock action."}]}
                else: data = {"title": "Sales report", "summary": "Mock summary.", "sections": [{"heading": "Mock section", "body": "Mock body.", "evidenceKeys": [body["payload"]["facts"][0]["key"]]}]}
                return await route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True, "data": data}))
            if "/functions/v1/" in url or "/rest/v1/" in url:
                others.append(url.split("/v1/")[-1].split("?")[0])
                return await route.fulfill(status=503, content_type="application/json", body='{"success":false,"error":"Test blocks cloud calls"}')
            await route.continue_()
        await page.route("**/*", fence)
        toast = lambda text: page.locator("[data-sonner-toast]").filter(has_text=text).first

        async def open_tab(tab, user, save=False):
            await page.goto(f"{BASE}/data-agent?demo=true&tab={tab}", wait_until="domcontentloaded")
            await expect(page.locator("#root")).not_to_be_empty()
            await page.evaluate(SETUP, {"id": DS, "rows": ROWS, "save": save, "user": user})

        try:
            await page.goto(BASE + "/data-agent?demo=true&tab=upload", wait_until="domcontentloaded")
            await page.evaluate("() => { localStorage.clear(); localStorage.setItem('onboarding-completed','true'); localStorage.setItem('spaceforge-user-role','analyst'); }")

            # ---------- A: signed out -> calculated results, plain reason, no AI call
            await open_tab("report", False, save=True)
            await page.get_by_role("button", name="Generate Report").click()
            await expect(toast("Report calculated from your data. Sign in to add AI explanations.")).to_be_visible()
            await expect(page.locator("body")).to_contain_text("Total Revenue")
            await expect(page.locator("body")).not_to_contain_text("switched off")
            assert calls == [], calls
            print("A1 ok: Full Report signed out -> calculated report, sign-in reason, no AI call")

            await open_tab("visualize", False)
            await page.get_by_role("tab", name="AI Chat").click()
            box = page.get_by_placeholder("Ask about your data visualizations...")
            await box.fill("What trends stand out?"); await box.press("Enter")
            await expect(page.get_by_text("Calculated from your data:")).to_be_visible()
            await expect(page.get_by_text("Sign in to add AI explanations.").first).to_be_visible()
            assert calls == [], calls
            print("A2 ok: Charts chat signed out -> calculated highlights + reason")

            # ---------- B: signed-in stand-in + intercepted AI
            await open_tab("visualize", True)
            await page.get_by_role("tab", name="AI Chat").click()
            box = page.get_by_placeholder("Ask about your data visualizations...")
            await box.fill("What trends stand out?"); await box.press("Enter")
            await expect(page.get_by_text("Mock headline").first).to_be_visible()
            await expect(page.get_by_text("Mock explanation. Mock action.").first).to_be_visible()
            await box.fill("revenue by region"); await box.press("Enter")
            msg = page.get_by_text("Total Revenue by Region").first
            await expect(msg).to_be_visible()
            print("B1 ok: Charts chat -> AI wording + AI-planned, browser-calculated answer:", (await msg.inner_text()).replace("\n", " | "))
            await page.get_by_role("tab", name="AI Report").click()
            await page.get_by_role("button", name="Generate Report").click()
            await expect(toast("Report generated with AI explanations")).to_be_visible()
            await page.get_by_role("tabpanel", name="AI Report").get_by_role("tab", name="Insights").click()
            await expect(page.get_by_role("tabpanel", name="Insights").get_by_text("Mock headline").first).to_be_visible()
            print("B2 ok: Charts AI report")

            await open_tab("report", True)
            await page.get_by_role("button", name="Generate Report").click()
            await expect(toast("Report generated with AI wording")).to_be_visible()
            await expect(page.get_by_text("Sales report").first).to_be_visible()
            await expect(page.get_by_text("Mock section: Mock body.").first).to_be_visible()
            print("B3 ok: Full Report with AI wording + calculated figures")

            await open_tab("power_bi", True)
            await page.locator("button:has(svg.lucide-sparkles)").filter(visible=True).first.click()
            await expect(toast("AI explained 1 results on this dashboard")).to_be_visible()
            await expect(page.locator(".recharts-wrapper").first).to_be_visible()
            print("B4 ok: Power BI AI dashboard; charts:", await page.locator(".recharts-wrapper").count())
            await page.screenshot(path=str(SHOTS / "powerbi.png"))
            await page.get_by_role("button", name="Edit", exact=True).click()
            ed = page.get_by_placeholder("Describe a chart to add, e.g. total sales by region")
            await ed.fill("revenue by region"); await ed.press("Enter")
            await expect(toast('Added "Total Revenue by Region"')).to_be_visible()
            print("B5 ok: Power BI editor added an AI-planned tile")
            await page.get_by_role("button", name="Predictions").click()
            await expect(toast("Added projections to")).to_be_visible()
            proj = page.get_by_test_id("tile-projection").first
            await expect(proj).to_be_visible()
            print("B6 ok: projections:", await proj.inner_text())
            await page.get_by_role("button", name="Score").click()
            await expect(page.get_by_text("/100").first).to_be_visible()
            await expect(page.get_by_text("Coverage")).to_be_visible()
            print("B7 ok: dashboard score shown")
            await page.keyboard.press("Escape")
            await page.get_by_role("button", name="KPI Graph").click()
            await expect(page.get_by_role("dialog").get_by_text("it does not show that one causes the other")).to_be_visible()
            print("B8 ok: measure links dialog")
            await page.keyboard.press("Escape")
            await page.get_by_role("button", name="Intent Build").click()
            await page.get_by_role("dialog").get_by_text("Revenue Growth", exact=True).click()
            await expect(toast('tiles for Revenue Growth, led by "Total Revenue by Region"')).to_be_visible()
            print("B10 ok: goal dashboard built locally with one AI-chosen chart")
            note = page.get_by_test_id("insights-note")
            if not await note.count(): await page.get_by_role("button", name="Insights", exact=True).click()
            await expect(note).to_contain_text("Calculated from your data")
            n_before = len(calls)
            await page.get_by_role("button", name="Explain with AI (uses one credit)").click()
            await expect(page.get_by_text("Mock headline").first).to_be_visible()
            assert len(calls) == n_before + 1, (n_before, len(calls))
            print("B11 ok: insights panel shows calculated results for free; AI only on request (one call)")
            await expect(page.locator("body")).not_to_contain_text("switched off")
            for b in calls:
                assert set(b.keys()) == {"task", "datasetId", "payload"} and b["datasetId"] == DS, b.keys()
                s = json.dumps(b)
                assert "Customer Email" not in s or b["task"] == "ask", s[:300]
                assert "@x.com" not in s, s[:300]
            print("B9 ok: every AI request is {task,datasetId,payload}, no rows or email values; tasks:", [c["task"] for c in calls])
            print("other backend calls (blocked):", sorted(set(others)), "page errors:", errs)
        except Exception as e:
            print("FAILED at", page.url, e)
            print((await page.locator("body").aria_snapshot())[:3500])
            await page.screenshot(path=str(SHOTS / "failure.png"))
            raise
        finally:
            await browser.close()
asyncio.run(main())
