"""Isolated Slice 3 browser checks. No authenticated/live integration claims.
Run: python3 scripts/verify-slice3-ui.py
Screenshots/results: /tmp/browser/slice3. Requires available Python Playwright.
"""
import asyncio, json, re, os
from pathlib import Path
from datetime import datetime, timezone
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path('/tmp/browser/slice3'); OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://localhost:8080'
WIDTHS = [1440, 1280, 1024, 768, 390, 320]
results, errors, blocked = [], [], []

def record(name, passed, detail=''):
    results.append({'check': name, 'passed': bool(passed), 'detail': detail})

async def fence(route):
    req = route.request
    if ('/functions/v1/' in req.url or '/rest/v1/' in req.url or '/auth/v1/' in req.url) and req.url.startswith('https:'):
        blocked.append({'method':req.method,'path':req.url.split('/functions/v1/')[-1].split('?')[0] if '/functions/v1/' in req.url else 'cloud-read'})
        await route.fulfill(status=503,content_type='application/json',body=json.dumps({'success':False,'error':'Isolated test: cloud disabled'})); return
    await route.continue_()

async def setup(context):
    await context.route('**/*', fence)
    page = await context.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    await page.goto(BASE+'/overview')
    await page.evaluate("""() => { localStorage.clear(); localStorage.setItem('onboarding-completed','true');localStorage.setItem('spaceforge-user-role','analyst');localStorage.setItem('theme','light'); }""")
    return page

async def fixture(page):
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')
    datasets=[{'id':'fixture-a','name':'Same name','columns':['date','amount','label'],'rows':[{'date':today,'amount':12,'label':'  Alpha  '},{'date':'2020-01-01','amount':24,'label':None}], 'rowCount':20,'sampledRowCount':2,'savedAt':1,'state':'raw'}, {'id':'fixture-b','name':'Same name','columns':['date','amount','label'],'rows':[{'date':today,'amount':99,'label':'Beta'}],'rowCount':None,'sampledRowCount':1,'savedAt':2,'state':'raw'}]
    await page.evaluate("""items=> {localStorage.setItem('spaceforge-dataset-library:guest',JSON.stringify(items));localStorage.setItem('spaceforge-active-dataset-id:guest','fixture-a');} """,datasets)

async def visit(page, route):
    await page.goto(BASE+route,wait_until='domcontentloaded'); await page.wait_for_timeout(450)

async def workflow(browser,width):
    context=await browser.new_context(viewport={'width':width,'height':1800 if width>=768 else 844},accept_downloads=True)
    page=await setup(context);await fixture(page)
    await visit(page,'/data-agent?demo=true&tab=preview')
    record(f'{width}: actual rows',await page.get_by_role('cell',name='12',exact=True).count()==1)
    record(f'{width}: sampled disclosed','20 original' in await page.locator('body').inner_text())
    await page.get_by_role('button',name='Trim text',exact=True).click();await page.reload();await page.wait_for_timeout(450)
    state=await page.evaluate("JSON.parse(localStorage.getItem('spaceforge-dataset-library:guest')).find(d=>d.id==='fixture-a')")
    record(f'{width}: clean reload',state['cleanedRows'][0]['label']=='Alpha' and state['rows'][0]['label']=='  Alpha  ')
    await page.screenshot(path=str(OUT/f'after-data-{width}.png'))
    async with page.expect_download() as d: await page.get_by_role('button',name='CSV',exact=True).click()
    download=await d.value;path=await download.path();text=Path(path).read_text()
    record(f'{width}: CSV real download','Alpha' in text and '24' in text)
    await page.get_by_role('combobox',name='Active dataset').click();await page.get_by_role('option').filter(has_text='1 rows').click()
    record(f'{width}: same-name switch',await page.get_by_role('cell',name='99',exact=True).count()==1)
    record(f'{width}: unknown total','total unavailable' in await page.locator('body').inner_text())
    await visit(page,'/overview');await page.get_by_role('button',name='Select',exact=True).click();await page.wait_for_timeout(200)
    record(f'{width}: overview subscription',await page.evaluate("localStorage.getItem('spaceforge-active-dataset-id:guest')")=='fixture-a')
    await visit(page,'/analytics');await page.get_by_role('button',name='7d',exact=True).click();await page.wait_for_timeout(200)
    record(f'{width}: filtered scope','1 analyzed' in await page.locator('body').inner_text() and '1 / 2 rows' in await page.locator('body').inner_text())
    await page.screenshot(path=str(OUT/f'after-analytics-{width}.png'))
    await visit(page,'/data-agent?demo=true&tab=upload');await page.get_by_role('button',name='Understand',exact=True).click();await page.go_back();await page.wait_for_timeout(250)
    record(f'{width}: browser back','tab=upload' in page.url and await page.get_by_role('heading',name='Upload',exact=True).count()==1)
    await page.go_forward();await page.wait_for_timeout(250);record(f'{width}: browser forward','tab=preview' in page.url)
    if width<768:
        await page.get_by_role('button',name='Tools',exact=True).click()
        record(f'{width}: all mobile tools',await page.get_by_role('dialog').get_by_role('button',name='Live Connectors',exact=True).count()==1)
        await page.keyboard.press('Escape')
    if width<1280:
        await page.get_by_role('button',name='Open workspace navigation').click()
        nav=page.get_by_role('navigation',name='Mobile workspace');record(f'{width}: six destinations',await nav.get_by_role('link').count()==8)
        await nav.get_by_role('link',name='Decisions',exact=True).click()
    else: await page.get_by_role('navigation',name='Workspace').get_by_role('link',name='Decisions',exact=True).click()
    await page.wait_for_timeout(250);record(f'{width}: findings identity','Same name' in await page.locator('body').inner_text())
    await visit(page,'/dashboards');await page.get_by_role('button',name='Save',exact=True).click();await page.wait_for_timeout(200)
    record(f'{width}: unauthenticated save truthful','Sign in' in await page.locator('body').inner_text())
    await page.get_by_role('button',name='Open',exact=True).click();dialog=page.get_by_role('dialog');box=await dialog.bounding_box()
    record(f'{width}: dialog fit',box is not None and box['x']>=0 and box['x']+box['width']<=width+1);await page.keyboard.press('Escape')
    await page.wait_for_timeout(300)
    record(f'{width}: dialog dismissed',await page.get_by_role('dialog').count()==0)
    await page.screenshot(path=str(OUT/f'after-dashboard-{width}.png'))
    if width<768:
        await page.get_by_role('button',name='Add chart',exact=True).click();record(f'{width}: mobile chart tools',await page.get_by_role('dialog').get_by_role('tab',name='Charts',exact=True).count()==1);await page.keyboard.press('Escape')
    await context.close()

async def route_coverage(browser):
    patterns=re.findall(r'<Route\s+path="([^"]+)"', (ROOT/'src/App.tsx').read_text())
    replacements={':token':'slice3-invalid',':slug':'shopify-sales-data',':module':'overview',':eventId':'00000000-0000-0000-0000-000000000000'}
    for width in [1280,390]:
        context=await browser.new_context(viewport={'width':width,'height':1800 if width==1280 else 844});page=await setup(context)
        for pattern in patterns:
            route=pattern
            for key,value in replacements.items():route=route.replace(key,value)
            if route=='*':route='/slice3-missing'
            if route=='/data-agent':route+='?demo=true&tab=upload'
            await visit(page,route)
            text=await page.locator('body').inner_text()
            overflow=await page.evaluate('document.documentElement.scrollWidth>innerWidth+1')
            record(f'route {width}: {pattern}',not overflow and 'failed to load' not in text.lower() and len(text)>10, 'overflow' if overflow else page.url.removeprefix(BASE))
            slug='not-found' if pattern=='*' else (re.sub(r'[^a-zA-Z0-9]+','-',pattern).strip('-') or 'home')
            await page.screenshot(path=str(OUT/f'route-{width}-{slug}.png'))
        await context.close()

async def sample_workflow(browser):
    context=await browser.new_context(viewport={'width':1280,'height':1800});page=await setup(context)
    await visit(page,'/data-agent?demo=true&tab=upload')
    await page.get_by_role('button').filter(has_text='Sales Analytics').click();await page.wait_for_timeout(600)
    record('sample: actual rows loaded',await page.get_by_role('button',name='Trim text',exact=True).count()==1 and '500' in await page.locator('body').inner_text())
    await page.get_by_role('button',name='Validate',exact=True).click();await page.wait_for_timeout(600)
    validation_text=await page.locator('body').inner_text()
    record('network failure is not validation success','Validation complete' not in validation_text and ('test' in validation_text.lower() or 'fail' in validation_text.lower()))
    await visit(page,'/data-agent?demo=true&tab=chat')
    record('question composer named',await page.get_by_role('textbox',name='Ask a question about this dataset').count()==1 and await page.get_by_role('button',name='Send question').count()==1)
    await visit(page,'/data-agent?demo=true&tab=live_connectors');await page.wait_for_timeout(1000)
    record('connectors sign-in state', 'Sign in to manage connections' in await page.locator('body').inner_text())
    await page.get_by_role('button',name='New Connection',exact=True).click()
    record('connectors retain honest catalogue', 'Tally' in await page.get_by_role('dialog').inner_text())
    await context.close()

async def main():
    async with async_playwright() as p:
        browser=await p.chromium.launch(headless=True)
        for width in WIDTHS: await workflow(browser,width)
        await route_coverage(browser)
        await sample_workflow(browser)
        context=await browser.new_context(viewport={'width':1280,'height':1800},reduced_motion='reduce');page=await setup(context);await visit(page,'/overview');await page.get_by_role('button',name='Switch to dark mode').click();await page.reload();await page.wait_for_timeout(250)
        record('dark preference retained','dark' in (await page.locator('html').get_attribute('class') or ''))
        await page.screenshot(path=str(OUT/'after-dark-overview.png'));await context.close();await browser.close()
    record('no unhandled exceptions',not errors, '; '.join(errors))
    output={'isolated':True,'authenticated_integrations':'NOT TESTED','checks':results,'page_errors':errors,'cloud_requests_intercepted':len(blocked)}
    (OUT/'results.json').write_text(json.dumps(output,indent=2))
    failed=[r for r in results if not r['passed']]
    print(json.dumps({'passed':len(results)-len(failed),'failed':failed,'errors':errors,'output':str(OUT/'results.json')},indent=2))
    if failed:raise SystemExit(1)

if __name__=='__main__':asyncio.run(main())
