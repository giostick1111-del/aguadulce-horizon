from playwright.sync_api import sync_playwright
ERR=open('err.py').read()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,(mob,q,look) in enumerate([(True,None,'atardecer'),(True,0,'dia'),(False,2,'clasico')]):
        ctx=b.new_context(viewport={'width':844,'height':390},is_mobile=mob,has_touch=mob,device_scale_factor=1);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('ag3d',JSON.stringify({nick:'Bot',set:{look:'%s'%s}}))"%(look,'' if q is None else ',q:%d'%q))
        pg.goto('file:///tmp/fhtest/index.html#');pg.wait_for_function("document.getElementById('load').hidden",timeout=180000);pg.wait_for_timeout(1500)
        for i,(x,z,h,yaw,pt) in enumerate([(2805,2128,2.8,-1.02,.2),(3100,2250,2,-.6,.1)]):
            pg.evaluate(f"(()=>{{const c=__g.ME;c.x={x}+Math.sin({yaw})*8;c.z={z}+Math.cos({yaw})*8;c.yaw={yaw};c.vx=c.vz=c.vf=0;c.y=__g.H(c.x,c.z);const y=__g.H({x},{z})+{h};window.__cam=[{x},y,{z},{x}+Math.sin({yaw})*20,y+{pt},{z}+Math.cos({yaw})*20]}})()");pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/g_mm_{n}{i}.png',timeout=120000)
        print(mob,q,look,pg.evaluate("[QL,FQ.value,aq.stage].join()"),errs[:2]);exec(ERR);ctx.close()
    b.close()
