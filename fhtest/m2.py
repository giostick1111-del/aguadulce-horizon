pg.wait_for_timeout(500)
print('env R',pg.evaluate("""(()=>[6,14,747,748,749,750].map(ri=>{const r=WD.roads[ri];const p=[];for(let i=5;i<r.length-1;i+=2)p.push([Math.round(r[i]*K),Math.round(r[i+1]*K)]);return [ri,r.slice(0,5),p.length,p.filter(q=>Math.hypot(q[0]-478,q[1]-873)<80)]}))()"""))
