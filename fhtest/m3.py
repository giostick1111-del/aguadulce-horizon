pg.wait_for_timeout(1500)
views=[(479,850,479,890),(486,915,480,870),(470,885,485,870),(500,875,470,880)]
for i,(ex,ez,tx,tz) in enumerate(views):
    pg.evaluate(f"(()=>{{window.__cam=[{ex},__g.H({ex},{ez})+1.8,{ez},{tx},__g.H({tx},{tz})+.5,{tz}];const c=__g.ME;c.x={ex}+200;c.z={ez};c.y=__g.H(c.x,c.z)}})()")
    pg.wait_for_timeout(2500);pg.screenshot(path=f'/tmp/fhtest/bots_out/m3_{i}.png',timeout=120000)
