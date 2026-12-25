import os
TAG=os.environ['TAG'];MODES=os.environ['MODES'].split(',')
pg.wait_for_timeout(1000);pg.add_style_tag(content='#hud{opacity:0!important}')
print('env why',pg.evaluate("""JSON.stringify((()=>{let o=[];for(const b of BL){const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(Math.hypot(cx-2860,cz-2130)<70&&b.area>200)o.push([cx|0,cz|0,b.kind,b.lv,b.use,b.year,b.area|0,b.pubT||''])}return o.slice(0,14)})())"""))
CAMS=eval(os.environ['CAMS'])
for m in MODES:
    pg.evaluate("m=>setLook(m)",m);pg.wait_for_timeout(800)
    for i,(x,z,h,yaw,p) in enumerate(CAMS):
        pg.evaluate(f"(()=>{{const c=__g.ME;const q=[{x},{z}];c.x={x}+Math.sin({yaw})*8;c.z={z}+Math.cos({yaw})*8;c.yaw={yaw};c.vx=c.vz=c.vf=0;c.y=__g.H(c.x,c.z);const y=Math.max(0,__g.H({x},{z}))+{h};window.__cam=[{x},y,{z},{x}+Math.sin({yaw})*20,y+{p},{z}+Math.cos({yaw})*20]}})()")
        pg.wait_for_timeout(2600);pg.screenshot(path=f'/tmp/fhtest/g_{TAG}_{m}{i}.png',timeout=120000)
