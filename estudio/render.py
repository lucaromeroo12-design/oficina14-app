import asyncio,sys,glob,os
from playwright.async_api import async_playwright
async def main(pat,w,h):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        pg=await b.new_page(viewport={'width':w,'height':h})
        for f in sorted(glob.glob(pat)):
            await pg.goto('file://'+f); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f.replace('.html','.png'))
        await b.close()
asyncio.run(main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3])))
