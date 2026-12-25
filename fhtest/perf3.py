exec(open('perf2.py').read())
print('env carga',pg.evaluate("(performance.now()/1000).toFixed(1)"),pg.evaluate("performance.memory?(performance.memory.usedJSHeapSize/1e6|0):0"))
for (x,z,h) in [(3100,2250,2),(3890,1900,6),(2805,2128,2.8),(3300,2300,30)]:
    pg.evaluate(f"(()=>{{const y=__g.H({x},{z})+{h};window.__cam=[{x},y,{z},{x}-10,y,{z}+10]}})()");pg.wait_for_timeout(1500)
    print('env pt',pg.evaluate("(()=>{const t0=performance.now();for(let k=0;k<4;k++){renderer.render(scene,camera);}renderer.getContext().finish();const i=renderer.info.render;return JSON.stringify([i.calls,i.triangles,((performance.now()-t0)/4).toFixed(0)])})()"))
