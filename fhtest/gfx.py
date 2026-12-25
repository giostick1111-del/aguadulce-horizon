import os
TAG=os.environ.get('TAG','base');MODE=os.environ.get('MODE')
pg.wait_for_timeout(1500)
if MODE is not None: pg.evaluate("m=>setLook(m)",MODE);pg.wait_for_timeout(1500)
V=eval(os.environ.get('VW','None')) or [('paseo',2805,2140,1.2),('sea',3900,1890,2.2),('calle',2300,2500,4.4),('monte',2700,1500,3.1)]
V2=[('port',2350,3000)]
for n,x,z,y in V:
    pg.evaluate(f"(()=>{{const c=__g.ME;c.x={x};c.z={z};c.yaw={y};c.vx=c.vz=c.vf=0;c.y=__g.H(c.x,c.z);window.__cam=null;camInit=false}})()")
    pg.wait_for_timeout(3500);pg.screenshot(path=f'/tmp/fhtest/g_{TAG}_{n}.png',timeout=120000)
print('env info',pg.evaluate("JSON.stringify([renderer.info.render.calls,renderer.info.programs.length])"))
