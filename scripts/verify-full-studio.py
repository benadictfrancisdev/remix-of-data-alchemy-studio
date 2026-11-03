import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True);c=await b.new_context(viewport={'width':1280,'height':1800});page=await c.new_page();errors=[];calls=[];page.on('pageerror',lambda e:errors.append(str(e)))
  async def block(r):calls.append(r.request.url);await r.fulfill(status=503,body='{"success":false}')
  await page.route('**/functions/v1/**',block);await page.goto('http://localhost:8080');await page.evaluate('''()=>{localStorage.setItem('spaceforge-dataset-library:guest',JSON.stringify([{id:'staff',name:'Employees',columns:['employee_id','department'],rows:[{employee_id:'001',department:'Sales'},{employee_id:'002',department:'Support'}],rowCount:2,sampledRowCount:2,savedAt:Date.now()},{id:'sales',name:'Sales',columns:['staff_code','revenue'],rows:[{staff_code:'001',revenue:1}],rowCount:12001,sampledRowCount:1,savedAt:Date.now()}]));localStorage.setItem('spaceforge-active-dataset-id:guest','sales');}''');await page.goto('http://localhost:8080/studio')
  Path('/tmp/browser/full-studio/all.csv').write_text('staff_code,revenue\n'+''.join(f'{"001" if i%2==0 else "002"},{i+1}\n' for i in range(12001)))
  await page.get_by_label('Restore full source file').set_input_files('/tmp/browser/full-studio/all.csv');await page.get_by_text('12,001 available rows',exact=False).wait_for(timeout=60000)
  await page.get_by_role('button',name='KPI card',exact=True).click();await page.get_by_label('Visual title').fill('Full revenue');await page.get_by_role('button',name='Save visualization',exact=True).click()
  revenue=page.get_by_role('article').filter(has=page.get_by_role('heading',name='Full revenue',exact=True));await revenue.get_by_text('72,018,001',exact=True).wait_for()
  await page.reload();await revenue.get_by_text('72,018,001',exact=True).wait_for(timeout=60000)
  async def choice(label,option):await page.get_by_role('combobox',name=label,exact=True).click();await page.get_by_role('option',name=option,exact=True).click()
  await choice('Dataset','Employees');await page.get_by_role('button',name='KPI card',exact=True).click();await page.get_by_label('Visual title').fill('Linked revenue');await choice('Visualization dataset','Sales');await choice('Y-axis / measure','revenue · number');await page.get_by_role('button',name='Save visualization',exact=True).click();linked=page.get_by_role('article').filter(has=page.get_by_role('heading',name='Linked revenue',exact=True));await linked.get_by_text('72,018,001',exact=True).wait_for()
  await choice('Employee ID field','employee_id');await page.get_by_role('button',name='Employee dataset links',exact=False).click();await choice('Linked dataset','Sales');await choice('Linked employee ID field','staff_code');await page.get_by_role('button',name='Validate & link',exact=True).click()
  await page.get_by_role('button',name='All employees',exact=True).click();await page.get_by_role('checkbox',name='Employee 001',exact=True).check();await page.keyboard.press('Escape');await linked.get_by_text('36,012,001',exact=True).wait_for(timeout=60000)
  await page.reload();await linked.get_by_text('36,012,001',exact=True).wait_for(timeout=60000);await page.get_by_role('button',name='View records Linked revenue',exact=True).click();await page.get_by_text('6,001 matching records',exact=False).wait_for();await page.get_by_role('button',name='Next',exact=True).click();await page.get_by_text('Page 2 of 121',exact=True).wait_for();await page.get_by_role('button',name='Close',exact=True).click()
  await page.screenshot(path='/tmp/browser/full-studio/linked.png');await page.get_by_role('button',name='Clear all',exact=True).click();await linked.get_by_text('72,018,001',exact=True).wait_for();assert not errors,errors;assert not any('data-agent' in u for u in calls),calls
  meta=await page.evaluate('''async()=>{const s=await import('/src/lib/fullDatasetStore.ts');return {a:await s.getFullDatasetMeta('guest','sales'),b:await s.getFullDatasetMeta('another-account','sales')}}''');assert meta['a']['count']==12001 and meta.get('b') is None
  print('PASS 12001 CSV rows → exact total 72018001 → reload → explicit employee link → exact 001 total 36012001 → reload → 6001 supporting records with pagination → clear; account isolated; no AI; no page errors')
  await b.close()
asyncio.run(main())
