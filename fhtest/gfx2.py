import os
TAG=os.environ['TAG'];MODES=os.environ['MODES'].split(',')
pg.wait_for_timeout(1000);pg.add_style_tag(content='#hud{opacity:0!important}')
exec(open("err.py").read())
CAMS=eval(os.environ['CAMS'])
for m in MODES:
    pg.evaluate("m=>setLook(m)",m);pg.wait_for_timeout(800)
    for i,(x,z,h,yaw,p) in enumerate(CAMS):
        pg.evaluate(f"(()=>{{const c=__g.ME;const q=[{x},{z}];c.x={x}+Math.sin({yaw})*8;c.z={z}+Math.cos({yaw})*8;c.yaw={yaw};c.vx=c.vz=c.vf=0;c.y=__g.H(c.x,c.z);const y=Math.max(0,__g.H({x},{z}))+{h};window.__cam=[{x},y,{z},{x}+Math.sin({yaw})*20,y+{p},{z}+Math.cos({yaw})*20]}})()")
        pg.wait_for_timeout(2600);pg.screenshot(path=f'/tmp/fhtest/g_{TAG}_{m}{i}.png',timeout=120000)
