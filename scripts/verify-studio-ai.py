import asyncio,json
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True);c=await b.new_context(viewport={'width':1280,'height':1800});page=await c.new_page();calls=[]
  async def ai(route):
   body=route.request.post_data_json;calls.append(body)
   assert 'data' not in body and 'rows' not in body['dataset']
   if len(calls)>1: return await route.fulfill(status=503,content_type='application/json',body=json.dumps({'success':False,'error':'AI temporarily unavailable'}))
   visual={'id':'','title':'AI Revenue','datasetId':'ai-fixture','kind':'bar','dimension':'Month','dateGrain':'month','measure':{'field':'Revenue','agg':'sum'},'filters':[]}
   await route.fulfill(status=200,content_type='application/json',body=json.dumps({'success':True,'data':{'visuals':[visual,{**visual,'title':'AI Total','kind':'kpi','dimension':None,'dateGrain':None}],'warnings':[]}}))
  await page.route('**/functions/v1/data-agent',ai)
  await page.goto('http://localhost:8080');await page.wait_for_timeout(500)
  await page.evaluate('''async()=>{const lib=await import('/src/lib/datasetLibrary.ts');lib.setDatasetOwner('isolated-ai-test');lib.saveDataset({id:'ai-fixture',name:'Sales',columns:['Month','Revenue'],rows:[{Month:'2026-01-01',Revenue:100},{Month:'2026-02-01',Revenue:200}],rowCount:2});lib.setActiveDataset('ai-fixture');}''')
  await page.goto('http://localhost:8080/studio');await page.wait_for_timeout(500);await page.evaluate("async()=>{const lib=await import('/src/lib/datasetLibrary.ts');lib.setDatasetOwner('isolated-ai-test');lib.setActiveDataset('ai-fixture');}")
  await page.get_by_role('button',name='Create with AI',exact=True).click();await page.get_by_label('Chart prompt').fill('Create monthly revenue line chart')
  await page.get_by_role('combobox',name='Chart preference').click();await page.get_by_role('option',name='Line chart',exact=True).click()
  await page.get_by_role('button',name='Review AI plan').click()
  await page.get_by_role('button',name='Generate & save 1 visual',exact=True).wait_for()
  await page.get_by_role('button',name='Generate & save 1 visual',exact=True).click();await page.get_by_role('heading',name='AI Revenue',exact=True).wait_for()
  tiles=await page.evaluate("JSON.parse(localStorage.getItem('spaceforge-studio:isolated-ai-test:ai-fixture'))");assert tiles[0]['kind']=='line'
  await page.get_by_role('button',name='Create with AI',exact=True).click();await page.get_by_label('Chart prompt').fill('Create monthly revenue');await page.get_by_role('button',name='Review AI plan').click();await page.get_by_role('alert').wait_for()
  assert await page.get_by_label('Chart prompt').input_value()=='Create monthly revenue'
  await page.get_by_role('button',name='Create manually',exact=True).click();await page.get_by_label('Visual title').fill('Offline total')
  await page.get_by_role('combobox',name='Chart type',exact=True).click();await page.get_by_role('option',name='KPI card',exact=True).click();await page.get_by_role('button',name='Generate & save 1 visual',exact=True).click()
  assert len(calls)==2
  print('PASS intercepted AI → strict partial plan → explicit line override → save; AI outage → prompt retained → manual KPI; two requests only, metadata only. Not live AI/auth verification.')
  await b.close()
asyncio.run(main())
