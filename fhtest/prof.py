from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page();c=pg.context.new_cdp_session(pg);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':2000});c.send('Profiler.start')
    pg.goto('file:///tmp/fhtest/index.html');pg.wait_for_function("document.getElementById('load').hidden",timeout=180000);r=c.send('Profiler.stop')['profile'];print(pg.evaluate("JSON.stringify(window.__bt)"))
    n={x['id']:x for x in r['nodes']};d={};par={}
    for x in r['nodes']:
        for k in x.get('children',[]):par[k]=x['id']
    tot={};dt=r['timeDeltas']
    self={}
    for s,t in zip(r['samples'],dt):
        self[s]=self.get(s,0)+t/1000
    inc={}
    for i,t in self.items():
        f=n[i]['callFrame'];k=f['functionName']+':'+str(f['lineNumber']);d[k]=d.get(k,0)+t
        seen=set();j=i
        while j:
            f=n[j]['callFrame'];k=f['functionName']+':'+str(f['lineNumber'])
            if k not in seen: seen.add(k);inc[k]=inc.get(k,0)+t
            j=par.get(j)
    print('SELF',[(k,round(v)) for k,v in sorted(d.items(),key=lambda q:-q[1])[:18]]);print('INC',[(k,round(v)) for k,v in sorted(inc.items(),key=lambda q:-q[1])[:34]])
    b.close()
