pg.wait_for_timeout(1500)
views=[(195,2715,207,2752,1.6),(209,2732,209,2752,6),(185,2740,210,2752,4)]
for i,(ex,ez,tx,tz,hh) in enumerate(views):
    pg.evaluate(f"(()=>{{window.__cam=[{ex},__g.H({ex},{ez})+{hh},{ez},{tx},__g.H({tx},{tz}),{tz}];const c=__g.ME;c.x={ex}+200;c.z={ez};c.y=__g.H(c.x,c.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m6_{i}.png',timeout=120000)
print('env R',pg.evaluate("(()=>[105,106,103,1019].map(ri=>{const r=WD.roads[ri];const p=[];for(let i=5;i<r.length-1;i+=2)p.push([Math.round(r[i]*K),Math.round(r[i+1]*K)]);return [ri,p.slice(0,4),p.slice(-3)]}))()"))
print('env h',pg.evaluate("(()=>{const o=[];for(let x=200;x<=222;x+=2)o.push([x,+__g.H(x,2748).toFixed(2),+__g.H(x,2752).toFixed(2)]);return o})()"))
