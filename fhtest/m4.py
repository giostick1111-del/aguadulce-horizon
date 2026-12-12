pg.wait_for_timeout(1500)
X,Z=198,2719
pg.evaluate(f"(()=>{{const h=__g.H({X},{Z});window.__cam=[{X}-1,h+50,{Z}+1,{X},h,{Z}];const c=__g.ME;c.x={X}+200;c.z={Z};c.y=__g.H(c.x,c.z)}})()")
pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m4_0.png',timeout=120000)
print('env roads',pg.evaluate(f"(()=>{{const o=[];WD.roads.forEach((r,ri)=>{{const p=[];let near=false;for(let i=5;i<r.length-1;i+=2){{const x=r[i]*K,z=r[i+1]*K;p.push([Math.round(x),Math.round(z)]);if(Math.hypot(x-{X},z-{Z})<40)near=true}}if(near)o.push([ri,r.slice(0,5),WD.names[r[3]]||'',p.filter(q=>Math.hypot(q[0]-{X},q[1]-{Z})<60)])}});return o}})()"))
prof=pg.evaluate(f"(()=>{{const o=[];for(let d=-30;d<=30;d+=2.5)o.push(+__g.H({X}+d,{Z}).toFixed(2));return o}})()")
print('env profx',prof)
prof=pg.evaluate(f"(()=>{{const o=[];for(let d=-30;d<=30;d+=2.5)o.push(+__g.H({X},{Z}+d).toFixed(2));return o}})()")
print('env profz',prof)
