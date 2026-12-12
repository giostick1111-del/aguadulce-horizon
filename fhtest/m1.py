pg.wait_for_timeout(1500)
X,Z=478,873
for i,(a,bb,hh,ox,oz) in enumerate([(0,0,70,-1,1),(0,0,35,-1,1)]):
    pg.evaluate(f"(()=>{{const h=__g.H({X},{Z});window.__cam=[{X}+{ox},h+{hh},{Z}+{oz},{X},h,{Z}];const c=__g.ME;c.x={X}+200;c.z={Z};c.y=__g.H(c.x,c.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m1_{i}.png',timeout=120000)
print('env roads',pg.evaluate(f"(()=>{{const o=[];WD.roads.forEach((r,ri)=>{{for(let i=5;i<r.length-1;i+=2){{const x=r[i]*K,z=r[i+1]*K;if(Math.hypot(x-{X},z-{Z})<40){{o.push([ri,r[0],r[1]*K,WD.names[r[3]]||'',r[4],Math.round(x),Math.round(z)]);break}}}}}});return o}})()"))
