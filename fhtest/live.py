# abre site/index.html exactamente como se publica, en PC y movil, SIN ayudas de prueba, y juega: todos los mensajes de consola
import re,sys,time
from playwright.sync_api import sync_playwright
src=open('/home/claude/aguadulce-horizon/site/index.html').read().replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
open('/tmp/fhtest/live.html','w').write(src)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,mob in enumerate([False,True]):
        ctx=b.new_context(viewport={'width':844,'height':390} if mob else {'width':1280,'height':720},is_mobile=mob,has_touch=mob,device_scale_factor=2 if mob else 1);pg=ctx.new_page();log=[]
        pg.on('pageerror',lambda e:log.append('PE '+str(e)[:300]));pg.on('console',lambda m:log.append(m.type+' '+m.text[:300]))
        pg.goto('file:///tmp/fhtest/live.html');t=time.time()
        try: pg.wait_for_function("document.getElementById('load').hidden",timeout=180000)
        except Exception as e: log.append('NO CARGA')
        print('mob' if mob else 'pc','carga',round(time.time()-t,1));pg.wait_for_timeout(1500);pg.screenshot(path=f'g_lv{n}0.png',timeout=120000)
        try:
            pg.fill('#nick','Prueba');pg.evaluate("document.querySelector('#lf').requestSubmit()");pg.wait_for_timeout(4000);pg.screenshot(path=f'g_lv{n}1.png',timeout=120000)
            pg.keyboard.down('w');pg.wait_for_timeout(15000);pg.keyboard.up('w');pg.screenshot(path=f'g_lv{n}2.png',timeout=120000)
        except Exception as e: log.append('X '+str(e)[:200])
        print('\n'.join(sorted(set(l for l in log if 'TUNNEL' not in l and 'ERR_' not in l))[:20]));ctx.close()
    b.close()
