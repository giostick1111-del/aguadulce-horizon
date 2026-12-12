pg.wait_for_timeout(1500)
views=[(195,2695,200,2735),(201,2745,196,2705),(193,2690,201,2740)]
for i,(ex,ez,tx,tz) in enumerate(views):
    pg.evaluate(f"(()=>{{window.__cam=[{ex},__g.H({ex},{ez})+1.6,{ez},{tx},__g.H({tx},{tz})+.3,{tz}];const c=__g.ME;c.x={ex}+200;c.z={ez};c.y=__g.H(c.x,c.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m5_{i}.png',timeout=120000)
print('env along',pg.evaluate("(()=>{const o=[];for(let t=0;t<=1;t+=.05){const x=193+(202-193)*t,z=2674+(2747-2674)*t;o.push([Math.round(z),+__g.H(x,z).toFixed(2)])}return o})()"))
