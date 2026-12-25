pg.wait_for_timeout(800);pg.add_style_tag(content='#hud{opacity:0!important}')
k=0
for ti,ci in [(0,0),(1,3),(2,1),(3,5),(4,2),(7,3)]:
    for a in ([3.5,.6]):
        pg.evaluate(f"(()=>{{if(__g.ME.t!=={ti})setCarType(__g.ME,{ti},{ci});const c=__g.ME;c.x=3130;c.z=2700;c.x=2805;c.z=2120;c.yaw=1.2;c.vx=c.vz=c.vf=0;c.y=__g.H(c.x,c.z);window.__cam=[c.x+Math.sin(c.yaw+{a})*5,c.y+1.5,c.z+Math.cos(c.yaw+{a})*5,c.x,c.y+.6,c.z]}})()")
        pg.wait_for_timeout(1300);pg.screenshot(path=f'/tmp/fhtest/g_car_{k:02d}.png',timeout=120000);k+=1
