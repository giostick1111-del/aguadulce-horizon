pg.wait_for_timeout(1500)
info=pg.evaluate("""(()=>{const o=[];WD.roads.forEach((r,idx)=>{let near=false;for(let i=5;i<r.length;i+=2){const x=r[i]*K,z=r[i+1]*K;if(Math.hypot(x-640,z-1525)<45){near=true;break}}if(near){const p=[];for(let i=5;i<r.length;i+=2)p.push(Math.round(r[i]*K),Math.round(r[i+1]*K));o.push([idx,r[0],r[4],r[2],WD.names[r[3]]||'',r[1]*K,p.join(' ')])}});return JSON.stringify(o)})()""")
for l in __import__('json').loads(info):print('env',l)
def shot(name,cam):
    pg.evaluate(f"(()=>{{const c={cam};const H=__g.H;window.__cam=[c[0],H(c[0],c[2])+c[1],c[2],c[3],H(c[3],c[5])+c[4],c[5]];const m=__g.ME;m.x=c[3]+120;m.z=c[5];m.y=H(m.x,m.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m/{name}.png',timeout=120000)
shot('d_top',[640.5,40,1521,640,0,1520])
