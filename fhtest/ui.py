pg.wait_for_timeout(1000)
for m in ['noche','clasico','dia','atardecer','noche','atardecer']:
    pg.evaluate("m=>setLook(m)",m);pg.wait_for_timeout(700)
print('env post',pg.evaluate("JSON.stringify([POST.on,!!POST.sc,renderer.info.memory.textures,aq.stage])"))
pg.evaluate("(()=>{const c=__g.ME;c.x=2805;c.z=2128;c.yaw=-1.02;c.y=__g.H(c.x,c.z);camInit=false;toggleMenu(true)})()");pg.wait_for_timeout(500)
print('env tabs',pg.evaluate("[...document.querySelectorAll('#menu button')].map(b=>b.textContent).slice(0,14).join('|')"))
pg.evaluate("(()=>{const b=[...document.querySelectorAll('#menu button')].find(b=>/ajust/i.test(b.textContent));b&&b.click()})()");pg.wait_for_timeout(900);pg.screenshot(path='/tmp/fhtest/g_ui_0.png')
pg.click('[data-look=dia]');pg.wait_for_timeout(900);print('env sel',pg.evaluate("S.set.look+LK.k"));pg.evaluate("toggleMenu(false);camInit=false");pg.wait_for_timeout(3500);pg.screenshot(path='/tmp/fhtest/g_ui_1.png')
