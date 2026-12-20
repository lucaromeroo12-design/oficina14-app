# Graba un reel animado en HTML cuadro por cuadro. Uso: python3 grabar_reel.py pagina.html salida_dir segundos
# La página tiene que exponer window.render(t) que dibuja el instante t (segundos).
import asyncio, os, sys
from playwright.async_api import async_playwright
async def main(html, out, seg):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_timeout(1200)
        for f in range(int(seg * 30)):
            await pg.evaluate(f'render({f/30})')
            await pg.screenshot(path=f'{out}/{f:04d}.jpg', type='jpeg', quality=92)
        await b.close()
asyncio.run(main(sys.argv[1], sys.argv[2], float(sys.argv[3])))
# Después: ffmpeg -framerate 30 -i out/%04d.jpg -i musica.wav -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1 -shortest reel.mp4
