pg.wait_for_timeout(1500)
info=pg.evaluate("""(()=>{const o=[];for(const idx of [242,744,745,1216]){const r=WD.roads[idx];const p=[];for(let i=5;i<r.length;i+=2)p.push(Math.round(r[i]*K),Math.round(r[i+1]*K));o.push([idx,p])}return JSON.stringify(o)})()""")
print('env pts',info)
def shot(name,cam):
    pg.evaluate(f"(()=>{{const c={cam};const H=__g.H;window.__cam=[c[0],H(c[0],c[2])+c[1],c[2],c[3],H(c[3],c[5])+c[4],c[5]];const m=__g.ME;m.x=c[3]+120;m.z=c[5];m.y=H(m.x,m.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m/{name}.png',timeout=120000)
shot('c_top',[133,150,2810,133,0,2808])
shot('c_gr',[60,3,2830,133,1,2808])
