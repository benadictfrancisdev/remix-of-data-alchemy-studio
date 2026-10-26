"""Browser regression for real file imports in browser-only sample mode.
Run: python3 scripts/verify-upload.py. No production writes or AI requests.
Authenticated cloud persistence is deliberately not certified by this check.
"""
import asyncio
import json
from pathlib import Path
import xlsxwriter
from playwright.async_api import async_playwright

OUT = Path('/tmp/browser/upload-regression')
OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://localhost:8080'

async def main():
    errors, cloud_requests = [], []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={'width': 1280, 'height': 1800})
        page.on('pageerror', lambda e: errors.append(str(e)))
        async def fence(route):
            if '/functions/v1/' in route.request.url or '/rest/v1/' in route.request.url:
                cloud_requests.append(route.request.url.split('/v1/')[-1].split('?')[0])
                await route.fulfill(status=503, content_type='application/json', body='{"success":false,"error":"Test blocks cloud writes"}')
            else:
                await route.continue_()
        await page.route('**/*', fence)
        await page.goto(BASE + '/data-agent?demo=true&tab=upload')
        await page.evaluate("""() => { localStorage.clear(); localStorage.setItem('onboarding-completed','true'); localStorage.setItem('spaceforge-user-role','analyst'); }""")
        await page.reload()

        async def upload(files):
            await page.goto(BASE + '/data-agent?demo=true&tab=upload')
            async with page.expect_file_chooser() as chooser:
                await page.get_by_role('button', name='Browse files', exact=True).click()
            await (await chooser.value).set_files(files)
            await page.wait_for_url('**tab=preview')
            await page.get_by_role('button', name='Trim text', exact=True).wait_for()
            return await page.evaluate("JSON.parse(localStorage.getItem('spaceforge-dataset-library:guest')).at(-1)")

        csv = {'name': 'upload-check.csv', 'mimeType': 'text/csv', 'buffer': b'Category,Revenue\nAlpha,100\nBeta,200\n'}
        result = await upload(csv)
        assert result['rowCount'] == 2 and result['columns'] == ['Category', 'Revenue']
        assert result['rows'][1]['Revenue'] == 200
        await page.get_by_role('cell', name='200', exact=True).wait_for()
        assert result['id'].startswith('local-')
        await page.screenshot(path=str(OUT / 'csv-preview.png'))
        await page.reload()
        await page.get_by_role('cell', name='200', exact=True).wait_for()
        result = await upload(csv)
        assert result['rows'][0]['Category'] == 'Alpha'
        result = await upload({'name': 'records.json', 'mimeType': 'application/json', 'buffer': b'[{"Category":"Gamma","Revenue":300}]'})
        assert result['rows'] == [{'Category': 'Gamma', 'Revenue': 300}]

        workbook = xlsxwriter.Workbook(str(OUT / 'book.xlsx'))
        for label, amount in [('North', 400), ('South', 500)]:
            sheet = workbook.add_worksheet(label)
            sheet.write_row(0, 0, ['Category', 'Revenue'])
            sheet.write_row(1, 0, [label, amount])
        workbook.close()
        result = await upload(str(OUT / 'book.xlsx'))
        assert result['rowCount'] == 2 and {r['Revenue'] for r in result['rows']} == {400, 500}
        result = await upload([csv, {'name': 'more.csv', 'mimeType': 'text/csv', 'buffer': b'Category,Revenue\nDelta,600\n'}])
        assert result['rowCount'] == 3 and len(result['rows']) == 3

        await page.goto(BASE + '/data-agent?demo=true&tab=upload')
        bad = {'name': 'bad.json', 'mimeType': 'application/json', 'buffer': b'not JSON'}
        await page.get_by_label('Upload data files').set_input_files(bad)
        await page.get_by_role('alert').wait_for()
        assert await page.get_by_label('Upload data files').input_value() == ''
        await page.get_by_label('Upload data files').set_input_files(bad)
        await page.get_by_role('alert').wait_for()
        assert await page.get_by_role('button', name='Browse files', exact=True).is_enabled()
        await page.screenshot(path=str(OUT / 'retry-error.png'))
        await page.get_by_label('Upload data files').set_input_files(csv)
        await page.wait_for_url('**tab=preview')
        await page.get_by_role('cell', name='200', exact=True).wait_for()
        assert not cloud_requests, cloud_requests
        assert not errors, errors
        await browser.close()
    print(json.dumps({'passed': ['CSV preview', 'reload persistence', 'same-file retry', 'JSON import', 'all Excel sheets', 'multi-file merge', 'visible malformed-file error', 'retry after error', 'no cloud writes', 'no page errors'], 'authenticated_cloud_save': 'NOT TESTED'}))

if __name__ == '__main__':
    asyncio.run(main())