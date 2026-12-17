import json
pg.wait_for_timeout(1500)
info=pg.evaluate("""(()=>{const o=[];WD.roads.forEach((r,idx)=>{for(let i=5;i<r.length;i+=2){const x=r[i]*K,z=r[i+1]*K;if(Math.hypot(x-133,z-2808)<40){o.push([idx,r[0],r[4],WD.names[r[3]]||'',r.length,Math.round(x),Math.round(z),r[1]*K]);break}}});return JSON.stringify(o)})()""")
print('env roads',info)
V=[('a_top',[110,__import__('json') and 0,2830,133,0,2808]),]
def shot(name,cam):
    pg.evaluate(f"(()=>{{const c={cam};const H=__g.H;window.__cam=[c[0],H(c[0],c[2])+c[1],c[2],c[3],H(c[3],c[5])+c[4],c[5]];const m=__g.ME;m.x=c[3]+120;m.z=c[5];m.y=H(m.x,m.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m/{name}.png',timeout=120000)
shot('a_top',[118,60,2826,133,0,2808])
shot('a_gr',[175,2,2800,120,1,2810])
shot('a_gr2',[100,2,2815,150,1,2805])
shot('b_top',[610,45,1540,624,0,1526])
shot('b_gr',[655,2,1511,624,0,1526])
