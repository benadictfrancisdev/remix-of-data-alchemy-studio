import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True);c=await b.new_context(viewport={'width':1280,'height':1800});page=await c.new_page();errors=[];calls=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  async def blocked(route):
   calls.append(route.request.url);await route.fulfill(status=503,content_type='application/json',body='{"success":false,"error":"offline"}')
  await page.route('**/functions/v1/**',blocked)
  await page.goto('http://localhost:8080');await page.evaluate('''()=>{localStorage.setItem('spaceforge-dataset-library:guest',JSON.stringify([{id:'manual-check',name:'Sales',columns:['employee_id','employee_name','department','date','sales','profit'],rows:[{employee_id:'EMP001',employee_name:'Alex',department:'Sales',date:'2026-01-01',sales:100,profit:20},{employee_id:'EMP002',employee_name:'Bea',department:'Sales',date:'2026-01-20',sales:50,profit:10},{employee_id:'EMP001',employee_name:'Alex',department:'Sales',date:'2026-02-01',sales:200,profit:50},{employee_id:'EMP1',employee_name:'Alex',department:'Support',date:'2026-02-01',sales:30,profit:5}],rowCount:4,sampledRowCount:4,savedAt:Date.now()}]));localStorage.setItem('spaceforge-active-dataset-id:guest','manual-check')}''')
  await page.goto('http://localhost:8080/studio');await page.get_by_role('heading',name='Dashboard Studio',exact=True).wait_for()
  await page.get_by_role('button',name='Add visualization',exact=True).click()
  await page.get_by_label('Visual title',exact=True).fill('Monthly sales')
  async def choice(label,option):
   await page.get_by_role('combobox',name=label,exact=True).click();await page.get_by_role('option',name=option,exact=True).click()
  await choice('Chart type','Line chart');await choice('X-axis / category','date · date');await choice('Y-axis / measure','sales · number')
  await page.wait_for_timeout(400);await page.get_by_label('Live chart preview').screenshot(path='/tmp/browser/manual-studio/live.png')
  await page.get_by_role('button',name='Save visualization',exact=True).click();await page.get_by_role('heading',name='Monthly sales',exact=True).wait_for()
  await page.get_by_role('button',name='KPI card',exact=True).click();await page.get_by_label('Visual title').fill('Total sales');await choice('Y-axis / measure','sales · number');await page.get_by_role('button',name='Save visualization',exact=True).click()
  total=page.get_by_role('article').filter(has=page.get_by_role('heading',name='Total sales',exact=True))
  await total.get_by_text('380',exact=True).wait_for()
  await choice('Employee ID field','employee_id');await page.get_by_role('button',name='All employees',exact=True).click();await page.get_by_role('checkbox',name='Employee EMP001',exact=True).check();await page.keyboard.press('Escape')
  await total.get_by_text('300',exact=True).wait_for();await page.reload();await page.get_by_role('button',name='1 employees',exact=True).wait_for();await total.get_by_text('300',exact=True).wait_for()
  await page.get_by_role('button',name='View records Monthly sales',exact=True).click();await page.get_by_role('heading',name='Supporting records · Monthly sales',exact=True).wait_for();assert await page.get_by_role('cell',name='EMP001',exact=True).count()==2;assert await page.get_by_role('cell',name='EMP002',exact=True).count()==0
  async with page.expect_download() as dl:await page.get_by_role('button',name='Export records',exact=True).click()
  download=await dl.value;await download.save_as('/tmp/browser/manual-studio/records.csv');assert 'EMP002' not in Path('/tmp/browser/manual-studio/records.csv').read_text()
  await page.get_by_role('button',name='Close',exact=True).click();await page.get_by_role('button',name='Clear all',exact=True).click();await total.get_by_text('380',exact=True).wait_for()
  await page.get_by_role('button',name='Edit Monthly sales',exact=True).click();await choice('Chart type','Bar chart');await choice('Y-axis / measure','profit · number');await page.get_by_role('button',name='Save visualization',exact=True).click();await page.reload()
  saved=await page.evaluate("JSON.parse(localStorage.getItem('spaceforge-studio:guest:manual-check'))");assert saved[0]['kind']=='bar' and saved[0]['measure']['field']=='profit'
  await page.get_by_role('button',name='More filters',exact=True).click();await page.get_by_role('button',name='Filter',exact=True).click();await choice('Filter field 1','department · text');await page.get_by_label('Filter value 1').fill('Missing');await page.get_by_text('No records match these filters. Edit the filters to continue.').first.wait_for()
  await page.get_by_role('button',name='Clear all',exact=True).click();await page.screenshot(path='/tmp/browser/manual-studio/dashboard.png')
  await page.set_viewport_size({'width':390,'height':844});await page.get_by_role('button',name='Add visualization',exact=True).click();await page.wait_for_timeout(300);await page.screenshot(path='/tmp/browser/manual-studio/mobile.png');assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors;assert not any('data-agent' in u for u in calls),calls
  print('PASS manual line auto-preview → KPI 380 → employee EMP001 300 → reload → supporting records/export → clear 380 → bar/profit edit/reload → empty filter → mobile. No AI calls; page errors:',errors)
  await b.close()
asyncio.run(main())
