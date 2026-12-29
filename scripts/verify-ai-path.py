import asyncio, json
from playwright.async_api import async_playwright, expect
expect.set_options(timeout=20_000)
BASE = "http://localhost:8080"
DS = "3f2b8c1e-5a4d-4e6f-9a7b-1c2d3e4f5a6b"
ROWS = [{"Region":"North","Revenue":100,"Order Date":"2024-01-10","Customer Email":"a@x.com","Units":1},{"Region":"North","Revenue":300,"Order Date":"2024-02-11","Customer Email":"b@x.com","Units":2},{"Region":"South","Revenue":200,"Order Date":"2024-01-12","Customer Email":"","Units":3},{"Region":"South","Revenue":50,"Order Date":"2024-02-13","Customer Email":"d@x.com","Units":None},{"Region":"West","Revenue":25,"Order Date":"2024-02-14","Customer Email":"e@x.com","Units":5}]
SETUP = "async(a)=>{const fb=await import('/src/lib/firebase.ts');await fb.auth.authStateReady();await new Promise(r=>setTimeout(r,50));const lib=await import('/src/lib/datasetLibrary.ts');lib.setDatasetOwner('isolated-ai-test');if(a.save)lib.saveDataset({id:a.id,name:'Sales',columns:Object.keys(a.rows[0]),rows:a.rows,rowCount:a.rows.length});lib.setActiveDataset(a.id);}"
async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        ctx = await browser.new_context(viewport={"width":1280,"height":1800})
        page = await ctx.new_page()
        page.on("pageerror", lambda e: print("PAGEERROR:", e))
        calls = []; mode = {"v": "ok"}; others = []
        page.on("request", lambda r: "/functions/v1/" in r.url and not r.url.endswith("/ai") and others.append(r.url.split("/v1/")[-1]))
        async def ai(route):
            body = route.request.post_data_json; calls.append(body)
            def send(status, obj): return route.fulfill(status=status, content_type="application/json", body=json.dumps(obj))
            if mode["v"] == "credits": return await send(402, {"ok":False,"code":"INSUFFICIENT_CREDITS","message":"You have used all of this month's AI credits.","limit":"monthly_ai_credits","max":20,"used":20,"cost":1,"plan":"free","balance":0})
            if mode["v"] == "cannot": return await send(200, {"ok":True,"data":{"cannotAnswer":"There is no profit column in this data."}})
            if mode["v"] == "fail": return await send(502, {"ok":False,"code":"AI_FAILED","message":"AI could not answer just now. Your credit was returned."})
            t = body["task"]
            if t == "ask": return await send(200, {"ok":True,"data":{"metric":"Revenue","aggregation":"sum","groupBy":"Region","filters":[{"column":"Region","op":"neq","value":"West"}],"sort":"desc","limit":5,"chartType":"bar"}})
            if t == "insights": return await send(200, {"ok":True,"data":{"insights":[{"title":"Revenue is concentrated","explanation":"One region leads the rest.","evidenceKey":"total.Revenue","suggestedAction":"Review the leading region."},{"title":"Made up","explanation":"x","evidenceKey":"total.Nope","suggestedAction":"y"}]}})
            return await send(200, {"ok":True,"data":{"title":"Sales report","summary":"Revenue overview.","sections":[{"heading":"Totals","body":"Revenue across regions.","evidenceKeys":["total.Revenue"]}]}})
        await page.route("**/functions/v1/ai", ai)
        try:
            await page.goto(BASE + "/data-agent?demo=true&tab=chat", wait_until="domcontentloaded")
            await page.evaluate("() => { localStorage.clear(); localStorage.setItem('onboarding-completed','true'); localStorage.setItem('spaceforge-user-role','analyst'); }")
            await page.goto(BASE + "/data-agent?demo=true&tab=chat", wait_until="domcontentloaded")
            await expect(page.locator("#root")).not_to_be_empty()
            await page.evaluate(SETUP, {"id":DS,"rows":ROWS,"save":True})
            panel = page.get_by_test_id("ask-panel")
            await expect(panel.get_by_text("all 5 rows")).to_be_visible()
            await page.get_by_label("Your question").fill("revenue by region without west")
            await panel.get_by_role("button", name="Ask", exact=True).click()
            answer = page.get_by_role("region", name="Answer")
            await expect(answer.get_by_role("cell", name="400", exact=True)).to_be_visible()
            await expect(answer.get_by_text("4 of 5 rows used")).to_be_visible()
            await expect(answer.get_by_text("built-in rules")).to_have_count(0)
            await expect(answer.get_by_role("cell", name="West", exact=True)).to_have_count(0)
            b = calls[-1]
            assert set(b.keys()) == {"task","datasetId","payload"} and b["task"] == "ask" and b["datasetId"] == DS, b
            assert set(b["payload"].keys()) == {"question","columns"}, b["payload"].keys()
            assert "a@x.com" not in json.dumps(b) and "300" not in json.dumps(b), b
            print("check 1 ok: AI plan -> browser-calculated chart/table; request holds question + columns only:", [c["name"] for c in b["payload"]["columns"]])
            await answer.get_by_role("button", name="Save to dashboard").click()
            await expect(answer.get_by_role("link", name="Open dashboard")).to_be_visible()
            print("check 2 ok: save to dashboard")
            mode["v"] = "cannot"
            await page.get_by_label("Your question").fill("what is the profit")
            await panel.get_by_role("button", name="Ask", exact=True).click()
            await expect(page.get_by_text("There is no profit column in this data.")).to_be_visible()
            print("check 3 ok: cannotAnswer shown")
            mode["v"] = "credits"
            await page.get_by_label("Your question").fill("total revenue by region")
            await panel.get_by_role("button", name="Ask", exact=True).click()
            dlg = page.get_by_role("dialog", name="Monthly AI credits limit reached")
            await expect(dlg.get_by_text("You've used all 20 AI credits included in the Free plan this month.")).to_be_visible()
            await dlg.get_by_role("button", name="Not now").click()
            await expect(answer.get_by_text("used all of this month's AI credits")).to_be_visible()
            await expect(answer.get_by_text("built-in rules")).to_be_visible()
            await expect(answer.get_by_role("cell", name="400", exact=True)).to_be_visible()
            print("check 4 ok: no credits -> local rules + upgrade dialog")
            mode["v"] = "ok"
            await page.goto(BASE + "/analytics", wait_until="domcontentloaded")
            await expect(page.locator("#root")).not_to_be_empty()
            await page.evaluate(SETUP, {"id":DS,"rows":ROWS,"save":False})
            ins = page.get_by_test_id("insights-panel")
            await expect(ins.get_by_text("Each AI request uses 1 credit")).to_be_visible()
            await ins.get_by_role("button", name="Explain with AI").click()
            sec = ins.get_by_role("region", name="AI insights")
            await expect(sec.get_by_role("heading", name="Revenue is concentrated")).to_be_visible()
            await expect(sec.get_by_text("675")).to_be_visible()
            await expect(sec.get_by_text("Made up")).to_have_count(0)
            b = calls[-1]; s = json.dumps(b)
            assert b["task"] == "insights" and set(b["payload"].keys()) == {"facts","columns"}, b["payload"].keys()
            assert "Customer Email" not in s and "a@x.com" not in s, s[:400]
            print("check 5 ok: insights show browser figure; unknown evidence dropped; no personal column sent; facts:", len(b["payload"]["facts"]))
            await ins.get_by_role("button", name="Write a report").click()
            rep = ins.get_by_role("region", name="Report")
            await expect(rep.get_by_role("heading", name="Sales report")).to_be_visible()
            await expect(rep.get_by_text("675")).to_be_visible()
            print("check 6 ok: report with browser figures")
            mode["v"] = "fail"
            await ins.get_by_role("button", name="Explain with AI").click()
            await expect(ins.get_by_role("alert").filter(has_text="Your credit was returned")).to_be_visible()
            print("check 7 ok: failure shown")
            print("ai calls:", [c["task"] for c in calls], "other backend calls:", others)
        except Exception as e:
            print("FAIL", e); print((await page.locator("body").aria_snapshot())[:3000]); raise
        finally:
            await browser.close()
asyncio.run(main())
