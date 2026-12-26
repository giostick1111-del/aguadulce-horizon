print('env bt2',pg.evaluate("JSON.stringify(window.__bt2)"))
pg.evaluate("(()=>{startRace(EVENTS[0],{online:false});camMode=0})()");pg.wait_for_timeout(9000)
print('env lod',pg.evaluate("(()=>{const n=c=>{let a=0,b=0;c.m.traverse(o=>{if(o.isMesh){b++;if(o.layers.mask)a++}});return [a,b]};return JSON.stringify({me:n(ME),o:OTHER.map(n),calls:renderer.info.render.calls})})()"));pg.screenshot(path='/tmp/fhtest/g_l0.png',timeout=120000)
pg.evaluate("camMode=2");pg.wait_for_timeout(3000);pg.screenshot(path='/tmp/fhtest/g_l1.png',timeout=120000)
