
/* ============ FACHADAS DE AGUADULCE (atlas de 4x8 casillas; casilla = 6 m x 3 m) ============
   Se pintan dos láminas a la vez: el color y los «datos» (R = relieve, G = cristal, B = altura dentro del hueco, 0 arriba y 1 abajo).
   Con los datos el shader hunde las ventanas, proyecta la sombra del dintel, baja cada persiana a una altura distinta y enseña el interior.
   Coordenadas lógicas de siempre: 512x256 por casilla. */
function paintAtlas(){
  const SC=UHQ?2:1,CW=512,CH=256,A=cvs(CW*4*SC,CH*8*SC),g=A.getContext('2d'),DS=SC/2,D=cvs(CW*4*DS,CH*8*DS),d=D.getContext('2d');g.scale(SC,SC);d.scale(DS,DS);
  const R=lcg(4242),r=()=>R(),WH=180;// 180 = plano de la pared
  const cell=(i,fn)=>{const x=(i%4)*CW,y=Math.floor(i/4)*CH;for(const q of [g,d]){q.save();q.translate(x,y);q.beginPath();q.rect(0,0,CW,CH);q.clip()}d.fillStyle=`rgb(${WH},0,0)`;d.fillRect(0,0,CW,CH);fn();g.restore();d.restore()};
  const F=(c,x,y,w,h,ht)=>{if(c){g.fillStyle=c;g.fillRect(x,y,w,h)}if(ht!==undefined){d.fillStyle=`rgb(${ht},0,0)`;d.fillRect(x,y,w,h)}};
  const plaster=(c,grime)=>{g.fillStyle=c||'#f3f0ea';g.fillRect(0,0,CW,CH);
    for(let i=0;i<46;i++){const x=r()*CW,y=r()*CH,q=20+r()*70,gr=g.createRadialGradient(x,y,0,x,y,q),dk=r()<.6;gr.addColorStop(0,dk?'rgba(70,58,44,.045)':'rgba(255,255,255,.07)');gr.addColorStop(1,dk?'rgba(70,58,44,0)':'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-q,y-q,q*2,q*2)}
    for(let i=0;i<9000;i++){const v=r();g.fillStyle=v<.55?`rgba(40,30,20,${r()*.07})`:`rgba(255,255,255,${r()*.09})`;const q=.5+r()*1.4;g.fillRect(r()*CW,r()*CH,q,q)}
    for(let i=0;i<2600;i++){const v=WH-5+r()*10|0;d.fillStyle=`rgb(${v},0,0)`;d.fillRect(r()*CW,r()*CH,1.5+r()*2,1.5+r()*2)}
    if(grime!==false)for(let i=0;i<5;i++){const x=r()*CW,w=2+r()*7,q=g.createLinearGradient(0,0,0,CH*.8);q.addColorStop(0,'rgba(70,60,50,.09)');q.addColorStop(1,'rgba(70,60,50,0)');g.fillStyle=q;g.fillRect(x,0,w,CH*.8)}};
  const glass=(x,y,w,h,ht)=>{const q=g.createLinearGradient(x,y,x+w*.4,y+h);q.addColorStop(0,'#5d7686');q.addColorStop(.5,'#2c3a44');q.addColorStop(1,'#3e505c');g.fillStyle=q;g.fillRect(x,y,w,h);
    const t=d.createLinearGradient(0,y,0,y+h);t.addColorStop(0,`rgb(${ht||42},255,0)`);t.addColorStop(1,`rgb(${ht||42},255,255)`);d.fillStyle=t;d.fillRect(x,y,w,h)};
  /* hueco completo: jambas hundidas, cristal, carpintería, cajón, vierteaguas y reguero de suciedad debajo */
  const win=(x,y,w,h,o)=>{o=o||{};const c=o.c||'#d3d7d9',m=o.m===undefined?1:o.m,fw=o.fw||6;
    if(o.sur){F(o.sur,x-13,y-15,w+26,h+(o.door?15:28),208);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x-13,y-15,w+26,1.5)}
    glass(x,y,w,h);for(const [a,b,e,f] of [[x,y,w,fw],[x,y+h-fw,w,fw],[x,y,fw,h],[x+w-fw,y,fw,h]])F(c,a,b,e,f,92);
    for(let k=1;k<=m;k++)F(c,x+w*k/(m+1)-3,y,6,h,92);if(o.tr)F(c,x,y+h*o.tr,w,5,92);
    g.fillStyle='rgba(0,0,0,.30)';g.fillRect(x+fw,y+fw,w-fw*2,1.5);
    if(!o.door&&o.sill!==false){F(o.sill||'#e4dccb',x-9,y+h,w+18,8,232);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x-9,y+h+8,w+18,3);
      for(const e of [x-6,x+w+1]){const q=g.createLinearGradient(0,y+h+8,0,y+h+70);q.addColorStop(0,'rgba(60,50,38,.20)');q.addColorStop(1,'rgba(60,50,38,0)');g.fillStyle=q;g.fillRect(e,y+h+8,5,62)}}};
  const reja=(x,y,w,h,c)=>{const B=(a,b,e,f)=>F(c||'#262626',a,b,e,f,236);for(let k=x+6;k<x+w;k+=11)B(k,y,2.4,h);B(x,y,w,3.4);B(x,y+h-3.4,w,3.4);B(x,y+h*.5,w,2.6)};
  const ac=(x,y)=>{F('#dfe1e1',x,y,60,42,255);g.fillStyle='#b4b8b9';for(let k=0;k<6;k++)g.fillRect(x+4,y+7+k*5,30,2);g.fillStyle='#6f7476';g.beginPath();g.arc(x+46,y+21,10,0,TAU);g.fill();g.fillStyle='#a5aaac';g.beginPath();g.arc(x+46,y+21,3,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+42,60,4)};
  const slab=(c)=>{F(c||'#eee8dc',0,CH-13,CW,13,212);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,CH-1.5,CW,1.5);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,CH-13,CW,1.5)};
  const pipe=(x,c)=>{F(c||'#cfc9bd',x,0,7,CH,228);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x+5,0,2,CH);F('#a9a499',x-1,120,9,5,236)};
  const plinth=(h,c)=>{F(c||'#b9ab92',0,CH-h,CW,h,204);noise(g,0,CH-h,CW,h,900,.14);g.fillStyle='rgba(0,0,0,.22)';for(let x=0;x<CW;x+=64)g.fillRect(x,CH-h,1.5,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,CH-h,CW,1.5)};
  const brick=(cols,mort)=>{g.fillStyle=mort;g.fillRect(0,0,CW,CH);d.fillStyle='rgb(158,0,0)';d.fillRect(0,0,CW,CH);let row=0;for(let y=0;y<CH;y+=5.82,row++)for(let x=-(row%2)*10.67;x<CW;x+=21.33){const c=cols[Math.floor(r()*cols.length)],q=r()*18-9;F(`rgb(${c[0]+q|0},${c[1]+q*.7|0},${c[2]+q*.6|0})`,x+.7,y+.6,20,4.7,WH-4+r()*8|0)}};
  const panel=(x,y,w,h,c,n)=>{F(c,x,y,w,h,120);for(let k=0;k<n;k++){F(null,x,y+h*k/n,w,2,96);g.fillStyle='rgba(0,0,0,.24)';g.fillRect(x,y+h*k/n,w,2);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y+h*k/n+2,w,1.2)}};
  const door=(x,y,w,h,c)=>{F('#e6dfd0',x-10,y-10,w+20,h+10,206);F(c,x,y,w,h,104);for(let i=0;i<6;i++){const a=x+w*.10+(i%2)*w*.44,b=y+h*.06+Math.floor(i/2)*h*.31;F('rgba(0,0,0,.22)',a,b,w*.36,h*.25,92);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(a,b+h*.25-1.5,w*.36,1.5)}F('#d0a93a',x+w-12,y+h*.52,5,12,140)};
  const lamp=(x,y)=>{F('#1f1f1f',x,y,8,14,255);g.fillStyle='#fff0c0';g.fillRect(x+1.5,y+3,5,8)};
  // 0: piso con puerta de terraza + ventana (Carlos III)
  cell(0,()=>{plaster('#f4f1ea');win(70,40,92,204,{door:1,c:'#d9dcdc'});win(330,70,112,112,{});ac(236,150);slab();pipe(492)});
  // 1: dos ventanas con recercado y barandilla de forja
  cell(1,()=>{plaster('#f5f2ea');for(const x of [78,322]){win(x,54,112,138,{sur:'#fbf8f0',c:'#c2c6c8'});F('#d9d2c4',x-16,194,144,9,240);reja(x-14,146,140,48,'#2e2e2e')}slab()});
  // 2: primera línea: cristaleras de suelo a techo
  cell(2,()=>{g.fillStyle='#f7f7f5';g.fillRect(0,0,CW,CH);glass(8,24,496,216);for(let x=8;x<=504;x+=124)F('#e9ebeb',x-4,24,8,216,110);F('#fbfbfa',0,0,CW,24,214);F('#f1f1ef',0,238,CW,18,214);F('#dcdedf',8,24,496,4,100);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(0,254,CW,2)});
  // 3: chalé, planta alta: arco encalado con reja
  cell(3,()=>{plaster('#fbfaf6');for(const x of [90,330]){for(const [q,c] of [[g,'#efe9db'],[d,'rgb(210,0,0)']]){q.fillStyle=c;q.beginPath();q.moveTo(x-11,192);q.lineTo(x-11,82);q.arc(x+46,82,57,Math.PI,0);q.lineTo(x+103,192);q.closePath();q.fill()}
    win(x,80,92,108,{sill:'#b5653f',c:'#8a5a36'});reja(x-4,80,100,108)}});
  // 4: nave de chapa
  const chapa=(c)=>{g.fillStyle=c;g.fillRect(0,0,CW,CH);for(let k=0;k<CW;k+=16){const q=g.createLinearGradient(k,0,k+16,0);q.addColorStop(0,'rgba(255,255,255,.26)');q.addColorStop(.4,'rgba(255,255,255,.05)');q.addColorStop(.55,'rgba(0,0,0,.20)');q.addColorStop(1,'rgba(0,0,0,.04)');g.fillStyle=q;g.fillRect(k,0,16,CH);F(null,k,0,8,CH,200);F(null,k+8,0,8,CH,150)}F('#a9aeb1',0,0,CW,6,215);noise(g,0,0,CW,CH,1200,.08);for(let i=0;i<9;i++){const x=r()*CW,q=g.createLinearGradient(0,0,0,CH*.8);q.addColorStop(0,'rgba(120,80,45,.16)');q.addColorStop(1,'rgba(120,80,45,0)');g.fillStyle=q;g.fillRect(x,6,3+r()*8,CH*.8)}};
  cell(4,()=>chapa('#c3c8cb'));
  // 5, 12, 21, 22: locales comerciales
  const shop=(sign,fr,o)=>{o=o||{};plaster('#efece5',false);F(sign,0,0,CW,48,226);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,0,CW,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,48,CW,3);
    const y=o.y||58,b=o.b||238;glass(14,y,484,b-y,70);for(const x of o.v||[14,200,306,492])F(fr,x-4,y,8,b-y,112);F(fr,10,y-3,492,7,112);F(fr,10,b-4,492,8,112);F(o.zc||'#8d8a84',0,b+3,CW,CH-b-3,206);noise(g,0,b,CW,CH-b,300,.16);for(const x of [0,CW-10])F(o.pil||'#ded6c6',x,48,10,b-44,214);
    if(o.door!==0)F(fr,228,150,4,44,150)};
  cell(5,()=>shop('#3d4a57','#c4c9cc'));cell(12,()=>shop('#6b4a2e','#4b3524',{zc:'#5b4634'}));cell(21,()=>shop('#1d2024','#26292c',{y:54,b:248,v:[14,132,250,368,492],zc:'#2a2c2f'}));
  cell(22,()=>{shop('#8c2f2a','#aab0b3',{v:[14,250,492]});F('#aeb3b5',16,58,228,184,130);for(let y=58;y<242;y+=8){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(16,y,228,2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(16,y+2,228,1.5);F(null,16,y,228,3,112)}});
  // 6, 23: portales
  cell(6,()=>{plaster('#efe9dc');plinth(48,'#c9baa0');F('#e4dccb',178,34,156,222,212);win(192,48,128,208,{door:1,c:'#8f969c',fw:8,tr:.24});F('#2c2c2c',342,140,20,34,212);F('#f3e6b0',234,24,44,12,214);for(const x of [46,396]){win(x,66,76,108,{m:1});reja(x-4,66,84,108)}});
  cell(23,()=>{plaster('#efe9dc');for(let y=0;y<CH;y+=32)for(let x=-((y/32)%2)*32;x<CW;x+=64){const v=r()*22-11;F(`rgb(${186+v|0},${170+v|0},${146+v|0})`,x+1,y+1,62,30,196+r()*10|0)}F('#6d4a2d',160,30,192,226,150);win(176,44,160,212,{door:1,c:'#7a5533',fw:10,m:1,tr:.22});F('#e9e4d8',120,22,272,10,250);F('#2b2b2b',372,130,20,38,216);lamp(140,70)});
  // 7, 20: chalé, planta baja
  cell(7,()=>{plaster('#fbf9f3');plinth(34,'#c3b496');door(70,64,104,192,'#5f3d24');lamp(190,86);win(300,80,130,110,{sill:'#b5653f',c:'#8a5a36'});reja(296,80,138,110);for(let i=0;i<5;i++){F('#a85a34',304+i*26,196,18,15,250);g.fillStyle=['#3f7a35','#4d8a3a','#356b2c'][i%3];for(let k=0;k<9;k++){g.beginPath();g.arc(305+i*26+r()*17,186+r()*12,3+r()*3,0,TAU);g.fill()}g.fillStyle=['#e8e2d6','#d8433a','#f2efe6','#e6a13a'][i%4];for(let k=0;k<4;k++){g.beginPath();g.arc(306+i*26+r()*15,184+r()*9,1.6,0,TAU);g.fill()}}});
  cell(20,()=>{plaster('#faf7f0');plinth(30,'#bfb29a');F('#e6dfd0',30,48,250,208,206);panel(42,60,226,196,'#e2e0da',7);door(348,64,92,192,'#3f5a4c');lamp(322,84);lamp(456,84)});
  // 8, 24: pared lisa; monocapa con juntas
  cell(8,()=>{plaster('#f2efe8')});
  cell(24,()=>{plaster('#f1ede4');for(const y of [0,85,170])F('rgba(60,50,40,.28)',0,y,CW,2,140);for(const x of [0,170,341])F('rgba(60,50,40,.22)',x,0,2,CH,140);for(let i=0;i<7;i++){const x=r()*CW,q=g.createLinearGradient(0,0,0,CH);q.addColorStop(0,'rgba(60,50,40,.13)');q.addColorStop(1,'rgba(60,50,40,0)');g.fillStyle=q;g.fillRect(x,0,4+r()*16,CH)}});
  // 9, 27: cubiertas planas
  cell(9,()=>{for(let y=0;y<CH;y+=16)for(let x=0;x<CW;x+=32){const v=r()*26-13;F(`rgb(${186+v|0},${140+v*.8|0},${112+v*.7|0})`,x+1,y+.7,30,14.6,WH-3+r()*6|0)}g.strokeStyle='rgba(120,100,84,.6)';g.lineWidth=1.4;g.beginPath();for(let k=0;k<=CW;k+=32){g.moveTo(k,0);g.lineTo(k,CH)}for(let k=0;k<=CH;k+=16){g.moveTo(0,k);g.lineTo(CW,k)}g.stroke();
    for(let i=0;i<20;i++){const x=r()*CW,y=r()*CH,q=20+r()*60,t=g.createRadialGradient(x,y,0,x,y,q);t.addColorStop(0,'rgba(60,48,38,.17)');t.addColorStop(1,'rgba(60,48,38,0)');g.fillStyle=t;g.fillRect(x-q,y-q,q*2,q*2)}noise(g,0,0,CW,CH,1800,.13)});
  cell(27,()=>{g.fillStyle='#b9b4a8';g.fillRect(0,0,CW,CH);for(let i=0;i<14;i++){const v=165+r()*36|0;F(`rgba(${v},${v-3},${v-11},.7)`,r()*CW,r()*CH,40+r()*120,20+r()*60,WH+2)}for(let x=0;x<CW;x+=128){F('rgba(60,58,52,.35)',x,0,3,CH,190)}for(let i=0;i<16;i++){const x=r()*CW,y=r()*CH,q=16+r()*50,t=g.createRadialGradient(x,y,0,x,y,q);t.addColorStop(0,'rgba(50,46,40,.22)');t.addColorStop(1,'rgba(50,46,40,0)');g.fillStyle=t;g.fillRect(x-q,y-q,q*2,q*2)}noise(g,0,0,CW,CH,6000,.22)});
  // 10, 28: teja árabe (hiladas a lo largo de la pendiente)
  const teja=(base)=>{const nx=20,ny=12,w=CW/nx,h=CH/ny;F('#5a2a18',0,0,CW,CH,60);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const c=base[Math.floor(r()*base.length)],v=r()*24-12,X=x*w,Y=y*h;const q=g.createLinearGradient(X,0,X+w,0),L=k=>`rgb(${clamp((c[0]+v)*k,0,255)|0},${clamp((c[1]+v*.7)*k,0,255)|0},${clamp((c[2]+v*.5)*k,0,255)|0})`;
      q.addColorStop(0,L(.42));q.addColorStop(.22,L(.92));q.addColorStop(.45,L(1.12));q.addColorStop(.72,L(.86));q.addColorStop(1,L(.36));g.fillStyle=q;g.fillRect(X,Y,w,h-.6);const t=d.createLinearGradient(X,0,X+w,0);t.addColorStop(0,'rgb(70,0,0)');t.addColorStop(.25,'rgb(170,0,0)');t.addColorStop(.47,'rgb(205,0,0)');t.addColorStop(.72,'rgb(165,0,0)');t.addColorStop(1,'rgb(66,0,0)');d.fillStyle=t;d.fillRect(X,Y,w,h);
      g.fillStyle='rgba(20,8,2,.42)';g.fillRect(X,Y+h-2.6,w,2.6);g.fillStyle='rgba(255,220,190,.14)';g.fillRect(X+w*.2,Y,w*.55,1.4)}for(let i=0;i<14;i++){const x=r()*CW,y=r()*CH,q=16+r()*50,t=g.createRadialGradient(x,y,0,x,y,q);t.addColorStop(0,'rgba(50,46,30,.26)');t.addColorStop(1,'rgba(50,46,30,0)');g.fillStyle=t;g.fillRect(x-q,y-q,q*2,q*2)}noise(g,0,0,CW,CH,1400,.12)};
  cell(10,()=>teja([[178,92,60],[190,104,68],[164,80,52],[196,118,80]]));cell(28,()=>teja([[170,112,78],[150,92,62],[186,132,94],[140,84,60]]));
  cell(11,()=>{g.fillStyle='#eef2f3';g.fillRect(0,0,CW,CH);for(let k=0;k<CW;k+=32)F('rgba(120,140,150,.4)',k,0,3,CH,210);F('rgba(255,255,255,.6)',0,120,CW,12)});
  cell(13,()=>{plaster('#ece8df');plinth(42,'#c2b499');F('#ddd5c6',44,50,424,206,206);panel(56,62,400,194,'#a4aaae',12)});
  // 14, 18: ladrillo visto (bloques de los 70)
  cell(14,()=>{brick([[176,112,84],[160,98,72],[186,124,92],[150,90,68],[170,104,76]],'#b8a995');F('#e4ddcf',0,0,CW,14,214);for(const x of [80,320])win(x,60,112,130,{c:'#b8bcbe',sill:'#e8e2d6'});slab('#ded6c8')});
  cell(18,()=>{brick([[132,86,66],[118,76,60],[142,96,74],[108,70,56]],'#a89c8c');F('#e9e5dc',0,CH-26,CW,26,218);for(const x of [66,300])win(x,46,150,150,{c:'#f0f0ee',m:1,sur:'#e9e5dc'})});
  cell(15,()=>{g.fillStyle='#a19c94';g.fillRect(0,0,CW,CH);for(let i=0;i<9000;i++){const v=110+r()*110|0;F(`rgba(${v},${v-3},${v-9},.75)`,r()*CW,r()*CH,1+r()*2.6,1+r()*2,160+r()*50|0)}});
  // 16: bloque moderno: corredera ancha + ventana vertical + paño de lamas de madera
  cell(16,()=>{plaster('#f7f6f2');win(40,30,152,214,{door:1,c:'#4a4f53',fw:5});win(300,52,64,150,{c:'#4a4f53',m:0,sill:'#d8d5cd'});F('#8d6844',384,30,96,214,196);for(let y=30;y<244;y+=8)F('rgba(40,22,8,.45)',384,y,96,2.4,160);slab('#ffffff')});
  // 17: bloque ochentero con recercados y cornisa
  cell(17,()=>{plaster('#f3ede0');win(70,40,92,204,{door:1,sur:'#fffaf0',c:'#e9e9e6'});win(320,62,132,122,{sur:'#fffaf0',c:'#e9e9e6'});F('#fffaf0',0,0,CW,12,232);slab('#fffaf0');pipe(250,'#e0d6c4')});
  // 19: chalé con contraventanas
  cell(19,()=>{plaster('#fbf8f1');for(const x of [92,332]){win(x,66,88,116,{c:'#f4f2ec',sill:'#d8cdb8'});for(const q of [x-50,x+94]){F('#54705f',q,64,44,120,222);for(let y=70;y<180;y+=6)F('rgba(0,0,0,.28)',q+5,y,34,2,206)}}});
  // 25: oficinas: ventana corrida entre paneles
  cell(25,()=>{plaster('#eceae5',false);F('#d5d6d6',0,0,CW,62,200);F('#d5d6d6',0,206,CW,50,200);for(const x of [0,128,256,384])F('rgba(0,0,0,.25)',x,0,2.5,CH,150);glass(0,62,CW,144,60);for(let x=0;x<=CW;x+=64)F('#8d9498',x-3,62,6,144,110);F('#8d9498',0,60,CW,5,110);F('#8d9498',0,203,CW,6,150)});
  // 26: mampostería
  cell(26,()=>{F('#8b7f6c',0,0,CW,CH,120);for(let y=0;y<CH;){const h=16+r()*16;for(let x=-r()*30;x<CW;){const w=26+r()*44,v=r()*44-22;F(`rgb(${178+v|0},${162+v|0},${134+v*.9|0})`,x+1.5,y+1.5,w-3,h-3,175+r()*50|0);x+=w}y+=h}noise(g,0,0,CW,CH,5000,.18)});
  // 29: terrazas cerradas con aluminio
  cell(29,()=>{plaster('#f2ede2');F('#e9e2d4',20,150,472,90,212);glass(20,36,472,114,54);for(let x=20;x<=492;x+=78.7)F('#cfd4d6',x-3,36,6,114,112);F('#cfd4d6',18,33,476,6,112);F('#cfd4d6',18,146,476,7,220);slab()});
  // 30: apartamentos de playa con techo de madera
  cell(30,()=>{g.fillStyle='#f4f2ed';g.fillRect(0,0,CW,CH);F('#9c7448',0,0,CW,26,226);for(let x=0;x<CW;x+=14)F('rgba(40,22,8,.35)',x,0,1.6,26,206);glass(10,30,360,212);for(const x of [10,130,250,370])F('#3a3e41',x-3,30,6,212,110);F('#d9cdb8',376,26,126,216,196);for(let y=26;y<242;y+=27)F('rgba(60,45,30,.25)',376,y,126,1.6,176);slab('#ffffff')});
  // 31: celosía / casetón
  cell(31,()=>{plaster('#f4f0e6');for(let y=20;y<230;y+=26)for(let x=20;x<490;x+=26)F('rgba(50,40,30,.62)',x+3,y+3,18,18,70)});
  const mk=(c,srgb)=>{const t=tex(c);if(!srgb)t.encoding=THREE.LinearEncoding;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=UHQ?8:4;return t};TX.dat=mk(D);return mk(A,true)}
function makeTextures2(){
  // aceras: baldosa hidráulica gris de 4 pastillas (la típica de las aceras), con juntas, tono variable y suciedad
  TX.walk=tileTex(512,512,(g,w,h)=>{const n=8,s=w/n;g.fillStyle='#8f8c86';g.fillRect(0,0,w,h);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=168+Math.random()*26|0,r=v,gg=v-3,b=v-9;g.fillStyle=`rgb(${r},${gg},${b})`;g.fillRect(x*s+1.5,y*s+1.5,s-3,s-3);
      const q=s/2;for(let a=0;a<2;a++)for(let c=0;c<2;c++){const px=x*s+a*q+q/2,py=y*s+c*q+q/2;const gr=g.createRadialGradient(px-4,py-4,2,px,py,q*.46);gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(0,0,0,.10)');g.fillStyle=gr;g.fillRect(x*s+a*q+5,y*s+c*q+5,q-10,q-10)}
      g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;g.beginPath();g.moveTo(x*s+s/2,y*s+4);g.lineTo(x*s+s/2,y*s+s-4);g.moveTo(x*s+4,y*s+s/2);g.lineTo(x*s+s-4,y*s+s/2);g.stroke()}
    for(let i=0;i<22;i++){g.fillStyle=`rgba(${40+Math.random()*30|0},${35+Math.random()*25|0},30,${.04+Math.random()*.07})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,8+Math.random()*40,6+Math.random()*26,Math.random()*3,0,TAU);g.fill()}
    noise(g,0,0,w,h,9000,.12)});
  // paseo marítimo: losa de piedra clara color arena con despiece a matajunta y una cenefa terracota
  TX.prom=tileTex(512,512,(g,w,h)=>{g.fillStyle='#bfae95';g.fillRect(0,0,w,h);const rh=64;
    for(let y=0;y<h/rh;y++){const off=(y&1)*64;for(let x=-1;x<w/128+1;x++){const v=Math.random()*18-9;g.fillStyle=`rgb(${222+v|0},${206+v|0},${180+v|0})`;g.fillRect(x*128+off+1.5,y*rh+1.5,125,rh-3)}}
    g.fillStyle='#b5654a';g.fillRect(0,h/2-10,w,20);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,h/2-11,w,1.5);g.fillRect(0,h/2+9.5,w,1.5);
    for(let i=0;i<18;i++){g.fillStyle=`rgba(90,70,50,${.03+Math.random()*.05})`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,10+Math.random()*50,8+Math.random()*30,Math.random()*3,0,TAU);g.fill()}
    noise(g,0,0,w,h,9000,.1)});
  TX.rail=tileTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f4f4f2';g.fillRect(0,0,w,7);g.fillRect(0,h-5,w,5);for(let x=3;x<w;x+=10)g.fillRect(x,0,3,h)});
  TX.railGlass=tileTex(64,64,(g,w,h)=>{g.fillStyle='rgba(170,210,225,.38)';g.fillRect(0,0,w,h);g.fillStyle='#e9eef0';g.fillRect(0,0,w,6);g.fillRect(0,0,3,h)});
  TX.balus=tileTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f3efe6';g.fillRect(0,0,w,9);g.fillRect(0,h-8,w,8);for(let x=8;x<w;x+=16){g.beginPath();g.ellipse(x,h/2,5,16,0,0,TAU);g.fill();g.fillRect(x-2.5,9,5,h-17)}});
  TX.awn=tileTex(64,64,(g,w,h)=>{for(let x=0;x<w;x+=16){g.fillStyle=(x/16)%2?'#ffffff':'#bdbdbd';g.fillRect(x,0,16,h)}g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,h-6,w,6)});
}
