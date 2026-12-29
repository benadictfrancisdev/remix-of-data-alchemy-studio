"""Browser check for the remaining Data tools (reports, anomaly watch, hypothesis, data check) on the shared AI service.
Run: python3 scripts/verify-ai-briefs.py. Uses an isolated fixture and a stand-in AI reply; no cloud calls.
Steps B2-B4 open admin-only tabs: remove "hypothesis" and "anomaly_watch" from HIDDEN_DATA_TABS for the run, then restore.
"""
import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright, expect
expect.set_options(timeout=20_000)
BASE = "http://localhost:8080"
SHOTS = Path("/tmp/browser/briefs/screenshots"); SHOTS.mkdir(parents=True, exist_ok=True)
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

            body = page.locator("body")
            # ---------- signed out: calculated results, reason, no AI call
            await open_tab("stakeholder_report", False, save=True)
            brief = page.get_by_test_id("ai-brief")
            await expect(brief.get_by_role("heading", name="Stakeholder Report")).to_be_visible()
            await expect(brief.get_by_role("button", name="Write the report")).to_be_disabled()
            await expect(brief.get_by_text("Sign in to add AI explanations.")).to_be_visible()
            await expect(brief.get_by_text("Total Revenue").first).to_be_visible()
            await expect(body).not_to_contain_text("switched off")
            assert calls == [], calls
            print("A1 ok: Stakeholder Report signed out -> calculated results, sign-in reason, no AI call")

            await open_tab("preview", False)
            await page.get_by_role("button", name="Validate").click()
            await expect(toast("Checked all 24 rows")).to_be_visible()
            assert calls == [], calls
            print("A2 ok: data check runs in the browser on all rows")

            # ---------- signed-in stand-in + intercepted AI
            await open_tab("stakeholder_report", True)
            brief = page.get_by_test_id("ai-brief")
            await brief.get_by_role("button", name="Write the report").click()
            await expect(brief.get_by_role("heading", name="Sales report")).to_be_visible()
            await expect(brief.get_by_text("Mock body.")).to_be_visible()
            report = brief.get_by_role("region", name="Report")
            print("B1 ok: report written; evidence line:", (await report.get_by_role("listitem").first.inner_text()))

            await open_tab("anomaly_watch", True)
            brief = page.get_by_test_id("ai-brief")
            await expect(brief.get_by_role("heading", name="Anomaly Watch")).to_be_visible()
            await brief.get_by_role("button", name="Explain with AI").click()
            await expect(brief.get_by_role("heading", name="Mock headline")).to_be_visible()
            sent = calls[-1]["payload"]["facts"]
            assert all(f["key"].split(".")[0] in ("outliers", "missing", "change") for f in sent), [f["key"] for f in sent]
            print("B2 ok: Anomaly Watch explained; only its own results sent:", sorted({f["key"].split(".")[0] for f in sent}))

            await open_tab("hypothesis", True)
            g = page.get_by_test_id("group-comparison")
            result = g.get_by_role("region", name="Test result")
            await expect(result).to_contain_text("One-way ANOVA")
            await expect(result.get_by_role("row")).to_have_count(4)
            print("B3 ok: hypothesis result calculated:", (await result.locator("p").first.inner_text()))
            await g.get_by_role("button", name="Explain with AI").click()
            await expect(g.get_by_role("article", name="AI explanation")).to_contain_text("Mock explanation.")
            assert [f["key"] for f in calls[-1]["payload"]["facts"]] == ["compare.Revenue.Region"], calls[-1]["payload"]["facts"]
            print("B4 ok: hypothesis explained from one calculated result")

            for b in calls:
                assert sorted(b.keys()) == ["datasetId", "payload", "task"], b.keys()
                raw = json.dumps(b); assert "@x.com" not in raw and "rows" not in b["payload"], raw[:300]
            await expect(body).not_to_contain_text("switched off")
            print("B5 ok: every AI request is {task,datasetId,payload}, no rows or email values; tasks:", [b["task"] for b in calls])
            print("other backend calls (blocked):", sorted(set(others)), "page errors:", errs)
        except Exception as e:
            print("FAILED:", e)
            print((await page.locator("body").aria_snapshot())[:3000])
            raise
        finally:
            await browser.close()

asyncio.run(main())
