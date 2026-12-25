pg.wait_for_timeout(500)
print('env seap',pg.evaluate("""JSON.stringify((()=>{const o=[];for(let x=1000;x<5000;x+=250){for(let z=3300;z>200;z-=20){if(!isSea(x,z)&&isSea(x,z+20)){o.push([x,z,+H(x,z).toFixed(1)]);break}}}return o})())"""))
