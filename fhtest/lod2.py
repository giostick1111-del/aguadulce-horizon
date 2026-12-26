print('env bt2',pg.evaluate("JSON.stringify(window.__bt2)"))
pg.add_style_tag(content='#hud{opacity:0!important}')
pg.evaluate("(()=>{aq.wait=1e9;const c=ME;c.x=2797;c.z=2146;c.yaw=-1;c.y=__g.H(c.x,c.z);c.vx=c.vz=c.vf=0;setLook('dia')})()")
k=0
for ti in range(5):
    pg.evaluate(f"setCarType(ME,{ti},{ti});camMode=0")
    for a,h,r in [(3.6,1.7,5),(.7,1.5,5)]:
        pg.evaluate(f"(()=>{{const c=ME;window.__cam=[c.x+Math.sin(c.yaw+{a})*{r},c.y+{h},c.z+Math.cos(c.yaw+{a})*{r},c.x,c.y+.6,c.z]}})()");pg.wait_for_timeout(1200);pg.screenshot(path=f'/tmp/fhtest/g_l{k:02d}.png',timeout=120000);k+=1
    print('env piezas',ti,pg.evaluate("(()=>{let a=0,b=0;ME.m.traverse(o=>{if(o.isMesh){b++;if(o.layers.mask)a++}});return a+'/'+b})()"))
pg.evaluate("window.__cam=null;camMode=2;setCarType(ME,1,3)");pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/g_l{k:02d}.png',timeout=120000)
