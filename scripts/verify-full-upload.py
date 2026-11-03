import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(headless=True);c=await b.new_context(viewport={'width':1280,'height':1800});page=await c.new_page();calls=[]
  async def block(r):calls.append(r.request.url);await r.fulfill(status=503,body='{"success":false}')
  await page.route('**/functions/v1/**',block)
  Path('/tmp/browser/full-upload/large.csv').write_text('employee_id,revenue\n'+''.join(f'001,{i+1}\n' for i in range(12001)))
  await page.goto('http://localhost:8080/data-agent?demo=true&tab=upload');await page.locator('input[type=file]').set_input_files('/tmp/browser/full-upload/large.csv')
  await page.get_by_text('Stored all 12,001 rows',exact=False).wait_for(timeout=60000)
  result=await page.evaluate('''async()=>{const l=await import('/src/lib/datasetLibrary.ts');const f=await import('/src/lib/fullDatasetStore.ts');const d=l.getActiveDataset();const all=await f.readFullDataset('guest',d.id);return {count:all.meta.count,last:all.rows.at(-1),preview:d.rows.length}}''');assert result['count']==12001 and result['last']['employee_id']=='001' and result['preview']<=2000,result
  await page.goto('http://localhost:8080/data-agent?demo=true&tab=upload');await page.locator('input[type=file]').set_input_files('/tmp/browser/full-upload/three.xlsx');await page.get_by_text('Stored all 6,300 rows',exact=False).wait_for(timeout=60000)
  result=await page.evaluate('''async()=>{const l=await import('/src/lib/datasetLibrary.ts');const f=await import('/src/lib/fullDatasetStore.ts');const d=l.getActiveDataset();const all=await f.readFullDataset('guest',d.id);return {count:all.meta.count,sheets:[...new Set(all.rows.map(r=>r.__sheet))],last:all.rows.at(-1)}}''');assert result['count']==6300 and len(result['sheets'])==3 and result['last']['employee_id']=='002',result
  assert not any('save-dataset' in u or 'data-agent' in u for u in calls),calls
  print('PASS actual demo upload: 12001 CSV rows and last exact ID; 6300 rows across 3 Excel sheets; all full rows in IndexedDB; compact previews; no cloud or AI uploads.')
  await b.close()
asyncio.run(main())
