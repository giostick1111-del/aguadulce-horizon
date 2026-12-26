
/* ============ COCHES v2: carrocería de superficie continua (secciones transversales),
   pasos de rueda reales, lunas transparentes con interior, faros/pilotos con luz de freno ============ */
function profTB(prof,z){let top=-9,bot=9;for(let i=0;i<prof.length;i++){const a=prof[i],b=prof[(i+1)%prof.length];if((a[0]-z)*(b[0]-z)<=0&&a[0]!==b[0]){const t=(z-a[0])/(b[0]-a[0]),y=a[1]+(b[1]-a[1])*t;top=Math.max(top,y);bot=Math.min(bot,y)}}
  if(top<-8){let bd=9;for(const p of prof){const d=Math.abs(p[0]-z);if(d<bd){bd=d;top=bot=p[1]}}}return[top,bot]}
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* carrocería v4: casco inferior + cabina, con pasos de rueda recortados de verdad, aletas, morro y zaga redondeados.
   P (9 puntos por sección) es el contrato que usa el habitáculo: 1 borde inferior, 3 costado, 4 cintura, 5 borde de ventanilla, 6 techo/capó, 8 centro */
function carGeos(ti){if(CARGEO[ti])return CARGEO[ti];const T=CARS[ti],lift=T.lift||0,W=T.W,sport=ti===2||ti===4;
  const prof=T.prof.map(p=>[p[0],p[1]+lift]),gl=T.glass.map(p=>[p[0],p[1]+lift]);
  const fz=Math.max(...prof.map(p=>p[0]))-.05,rz=Math.min(...prof.map(p=>p[0]))+.05,gz0=gl[0][0],gz1=gl[1][0],gz2=gl[2][0],gz3=gl[3][0],zB=(gz1+gz2)/2-.05,AR=.41,AY=.34;
  const raw=(z)=>profTB(prof,z),sm=(f,z,r)=>{let a=0,w=0;for(let k=-3;k<=3;k++){const q=1-Math.abs(k)/4;a+=q*f(z+k*r/3);w+=q}return a/w};
  const deck0=z=>z>=gz3?Math.min(raw(Math.min(z,fz))[0],gl[3][1]+.01):z<=gz0?Math.min(raw(Math.max(z,rz))[0],gl[0][1]+.01):gl[0][1]+(gl[3][1]-gl[0][1])*(z-gz0)/(gz3-gz0);
  const deck=z=>sm(deck0,z,.13),roof0=z=>raw(z)[0],roof=z=>Math.max(deck(z)+.002,sm(roof0,clamp(z,gz0,gz3),.07));
  const gs=(z,c,r)=>Math.exp(-((z-c)/r)*((z-c)/r));
  // estaciones: uniformes + bordes exactos de ruedas, lunas y pilares
  let Z=[];for(let i=0;i<=64;i++)Z.push(rz+(fz-rz)*i/64);for(const k of [.04,.09,.16])Z.push(rz+k,fz-k);for(const w of T.wb)for(let k=0;k<=12;k++)Z.push(w-AR*Math.cos(k/12*Math.PI));Z.push(gz0,gz1,gz2,gz3,zB-.05,zB+.05,gz0+.07,gz3-.07,gz1+.1,gz2-.1);
  Z=Z.filter(z=>z>=rz-1e-6&&z<=fz+1e-6).sort((a,b)=>a-b);const key=new Set([rz,fz,gz0,gz1,gz2,gz3,zB-.05,zB+.05,...T.wb.flatMap(w=>[w-AR,w+AR])]);{const o=[];for(const z of Z){if(o.length&&z-o[o.length-1]<.012){if(key.has(z))o[o.length-1]=z;continue}o.push(z)}Z=o}
  const pos=[],idx=[[],[],[]],sec=[];const quad=(c,a,b,c2,d)=>idx[c].push(a,b,c2,b,d,c2);
  const low=z=>{const de=Math.min(z-rz,fz-z),R=.55,q=Math.max(0,R-de)/R,red=(.17+(z>0?.05:0))*(1-Math.sqrt(Math.max(0,1-q*q)));const w=W/2-red,bot=Math.min(raw(clamp(z,rz+.05,fz-.05))[1],.33+lift)+(de<.3?(.3-de)*.12:0),d=deck(z);
    let yb=bot,fl=0;for(const wz of T.wb){const t=Math.abs(z-wz);if(t<AR)yb=Math.max(yb,AY+lift*.35+Math.sqrt(AR*AR-t*t));fl=Math.max(fl,gs(z,wz,.40))}
    const top=Math.max(d,yb+.075),fe=(sport?.045:.018)*fl,x=w+fl*(sport?.030:.018),h=top-yb;const cr=.012+.03*Math.min(1,de/.5);
    return{w,bot,yb,top,R:[[x-.055,yb-.004],[x-.006,yb+.012],[x+.004,yb+h*.30],[w+.016+fl*.012,yb+h*.60],[w+.004+fl*.006,yb+h*.80],[w-.022,top-.032+fe],[w-.075,top-.004+fe],[w*.80,top+cr*.35+fe*.5],[w*.52,d+cr*.8],[w*.26,d+cr],[0,d+cr*1.04]]}};
  const NL=11,inCab=(a,b)=>a>=gz0-.001&&b<=gz3+.001;const LW=Z.map(low);
  const put=(p,z)=>{pos.push(p[0],p[1],z);return pos.length/3-1};
  const ringV=LW.map((S,i)=>{const v=[];for(let j=0;j<NL;j++)v.push(put(S.R[j],Z[i]));for(let j=NL-2;j>=0;j--)v.push(put([-S.R[j][0],S.R[j][1]],Z[i]));return v});const NR=NL*2-1;
  for(let i=0;i<Z.length-1;i++)for(let j=0;j<NR-1;j++){const jj=j<NL-1?j:NR-2-j;if(inCab(Z[i],Z[i+1])&&jj>=7)continue;quad(jj===0||(T.off&&jj===1)?2:0,ringV[i][j],ringV[i][j+1],ringV[i+1][j],ringV[i+1][j+1])}
  // morro y zaga: anillos que se cierran con curvatura
  for(const [i,f] of [[0,-1],[Z.length-1,1]]){const base=ringV[i],S=LW[i];let cy=(S.bot+S.top)/2,prev=base;const bl=[[.975,.018],[.90,.036],[.70,.052],[.40,.062]];
    for(const [k,o] of bl){const r=base.map(v=>put([pos[v*3]*k,cy+(pos[v*3+1]-cy)*k],Z[i]+f*o));for(let j=0;j<NR;j++){const a=prev[j],b=prev[(j+1)%NR],c=r[j],d=r[(j+1)%NR];if(f>0)quad(0,a,b,c,d);else quad(0,b,a,d,c)}prev=r}
    const c=put([0,cy],Z[i]+f*.066);for(let j=0;j<NR;j++){const a=prev[j],b=prev[(j+1)%NR];if(f>0)idx[0].push(a,b,c);else idx[0].push(b,a,c)}}
  // cabina: ventanillas, montantes, lunas y techo
  const cab=z=>{const S=low(z),b=S.R[6],h=roof(z),H=h-b[1],full=Math.max(.05,Math.max(...gl.map(p=>p[1]))-b[1]),q=clamp(H/full,0,1),xb=b[0]-.004,xt=xb-(.155+(sport?.03:0))*q;const ed=Math.min(.055,H*.5);
    return{b,h,R:[[xb,b[1]-.006],[xb+(xt-xb)*.55+.012*q,b[1]+(H-ed)*.55],[xt+.012,h-ed],[xt-.035,h-.012],[xt*.62,h+.010*q],[xt*.30,h+.018*q],[0,h+.020*q]]}};
  const CZ=Z.filter(z=>z>=gz0-1e-6&&z<=gz3+1e-6),NC=7,NQ=NC*2-1,CB=CZ.map(cab),cv=CB.map((S,i)=>{const v=[];for(let j=0;j<NC;j++)v.push(put(S.R[j],CZ[i]));for(let j=NC-2;j>=0;j--)v.push(put([-S.R[j][0],S.R[j][1]],CZ[i]));return v});
  for(let i=0;i<CZ.length-1;i++){const a=CZ[i],b=CZ[i+1],m=(a+b)/2,sl=b<=gz1+.02||a>=gz2-.02;for(let j=0;j<NQ-1;j++){const jj=j<NC-1?j:NQ-2-j;let c=0;
      if(jj<2)c=Math.abs(m-zB)<.051?2:m>gz3-.10||m<gz0+.10?2:1;else if(jj===2)c=sl?0:2;else if(sl&&jj>=3)c=m>gz3-.045||m<gz0+.035?2:1;quad(c,cv[i][j],cv[i][j+1],cv[i+1][j],cv[i+1][j+1])}}
  // contrato de secciones para el habitáculo y las líneas de detalle
  Z.forEach((z,i)=>{const S=LW[i],r=S.R,k=z>gz0&&z<gz3;const P=[[0,S.bot],r[1],r[2],r[3],[r[5][0],r[5][1]]];if(k){const c=cab(z).R;P.push(c[2],c[3],c[4],c[6])}else P.push(r[6],r[7],r[8],r[10]);sec.push({z,P,k:k?1:0})});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex([...idx[0],...idx[1],...idx[2]]);
  g.addGroup(0,idx[0].length,0);g.addGroup(idx[0].length,idx[1].length,1);g.addGroup(idx[0].length+idx[1].length,idx[2].length,2);g.computeVertexNormals();
  {// orientación: si el costado mira hacia dentro se da la vuelta a todo
    const n=g.attributes.normal,v=ringV[Math.floor(Z.length/2)][3];if(n.getX(v)*pos[v*3]<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.computeVertexNormals()}}
  const at=z=>{let a=sec[0];for(const S of sec)if(Math.abs(S.z-z)<Math.abs(a.z-z))a=S;return a};
  // parches ajustados a la chapa (ópticas, parrilla, pilotos, matrícula): se proyectan rayos sobre la carrocería
  const rm=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));rm.updateMatrixWorld(true);const rc=new THREE.Raycaster();
  const hit=(x,y,f)=>{rc.set(new THREE.Vector3(x,y,f*6),new THREE.Vector3(0,0,-f));const h=rc.intersectObject(rm,false)[0];if(!h)return null;const n=h.face.normal.clone();if(n.z*f<0)n.negate();return[h.point,n]};
  const patches=(f,L,off)=>{const P=[],N=[],U=[],I=[];for(const [c,nx,ny] of L){const b=P.length/3,o=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,x=(c[0][0]*(1-u)+c[1][0]*u)*(1-v)+(c[3][0]*(1-u)+c[2][0]*u)*v,y=(c[0][1]*(1-u)+c[1][1]*u)*(1-v)+(c[3][1]*(1-u)+c[2][1]*u)*v;const h=hit(x,y,f)||hit(x*.96,y,f)||hit(x*.9,y,f);const p=h?h[0]:new THREE.Vector3(x,y,f>0?fz:rz),n=h?h[1]:new THREE.Vector3(0,0,f);P.push(p.x+n.x*off,p.y+n.y*off,p.z+n.z*off);N.push(n.x,n.y,n.z);U.push(u,v)}
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i,q=a+1,r=a+nx+1,s=r+1;const flip=(P[q*3]-P[a*3])*f<0;if(flip)I.push(a,r,q,q,r,s);else I.push(a,q,r,q,s,r)}}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));h.setIndex(I);h.computeVertexNormals();return h};
  const both=(q,nx,ny)=>[[q,nx,ny],[q.map(p=>[-p[0],p[1]]),nx,ny]],hw=at(fz-.1).P[3][0],hr=at(rz+.1).P[3][0],l=lift;
  // esquinas (x,y) por modelo: faro, parrilla, toma inferior, piloto, faldón
  const ST=[{h:[[.40,.60],[.86,.625],[.84,.735],[.46,.665]],g:[.40,.585,.36,.655],t:[.56,.42,.50,.515],r:[[.50,.80],[.87,.80],[.88,.915],[.56,.905]],d:[.62,.35,.56,.45]},
    {h:[[.46,.655],[.90,.67],[.90,.755],[.50,.725]],g:[.40,.545,.44,.72],t:[.64,.38,.56,.47],r:[[.36,.80],[.90,.79],[.90,.885],[.40,.865]],d:[.66,.36,.58,.46]},
    {h:[[.52,.555],[.92,.60],[.90,.665],[.56,.615]],g:[.50,.44,.44,.545],t:[.80,.34,.74,.405],r:[[.42,.735],[.93,.735],[.93,.80],[.44,.79]],d:[.74,.33,.62,.47]},
    {h:[[.56,.80],[.92,.80],[.92,.915],[.56,.915]],g:[.52,.76,.52,.92],t:[.66,.50,.60,.62],r:[[.74,.86],[.93,.86],[.93,1.10],[.78,1.10]],d:[.66,.46,.62,.58]},
    {h:[[.56,.475],[.94,.53],[.90,.60],[.64,.535]],g:[.30,.36,.26,.42],t:[.88,.34,.80,.425],r:[[.34,.79],[.93,.79],[.93,.835],[.36,.835]],d:[.80,.33,.66,.52]}][ti]||null;
  const tz4=a=>[[-a[0],a[1]+l],[a[0],a[1]+l],[a[2],a[3]+l],[-a[2],a[3]+l]],sc=(q,h)=>q.map(p=>[p[0]*h/.93,p[1]+l]);
  const D={head:patches(1,both(sc(ST.h,hw),10,4),.007),grille:patches(1,[[tz4(ST.g),14,5]],.006),intake:patches(1,[[tz4(ST.t),16,4]],.006),tail:patches(-1,both(sc(ST.r,hr),10,4),.007),diff:patches(-1,[[tz4(ST.d),14,4]],.006),
    bar:patches(-1,[[tz4([ST.r[0][0]*hr/.93+.02,(ST.r[0][1]+ST.r[3][1])/2-.012,ST.r[0][0]*hr/.93+.02,(ST.r[0][1]+ST.r[3][1])/2+.012]),14,1]],.008),
    pf:hit(0,(ti===3?.70:ti===4?.44:ti===2?.42:.50)+l,1),pr:hit(0,(ti===0?.66:ti===3?.74:.60)+l,-1)};
  // forros de los pasos de rueda y piso
  const al=new THREE.CylinderGeometry(AR+.004,AR+.004,.34,20,1,true,-Math.PI/2,Math.PI);al.rotateX(-Math.PI/2);al.rotateZ(0);
  return CARGEO[ti]={body:g,fz:fz+.066,rz:rz-.066,at,sec,D,AR,AY:AY+lift*.35}}
function wheelGeos(){if(CARGEO.wheel)return CARGEO.wheel;
  const tp=[];const R=.34,Wd=.125;for(let k=0;k<=8;k++){const a=-Math.PI/2+k/8*Math.PI;tp.push(new THREE.Vector2(R-.045+Math.cos(a)*.045,Math.sin(a)*Wd))}
  const tire=new THREE.LatheGeometry([new THREE.Vector2(.22,-Wd),...tp,new THREE.Vector2(.22,Wd)],22);tire.rotateZ(Math.PI/2);
  const rimFace=new THREE.CylinderGeometry(.225,.225,.03,20);rimFace.rotateZ(Math.PI/2);
  const barrel=new THREE.CylinderGeometry(.215,.215,.22,18,1,true);barrel.rotateZ(Math.PI/2);
  const disc=new THREE.CylinderGeometry(.18,.18,.025,18);disc.rotateZ(Math.PI/2);
  return CARGEO.wheel={tire,rimFace,barrel,disc}}
const sport4=ti=>ti===2||ti===4;
/* dibujo interior de faros (0) y pilotos (1): proyectores, guía LED y bisel */
function lampTex(k){const K='lt'+k;if(CARGEO[K])return CARGEO[K];const m=cvs(256,96),e=cvs(256,96),g=m.getContext('2d'),h=e.getContext('2d');h.fillStyle='#000';h.fillRect(0,0,256,96);
  if(!k){const q=g.createLinearGradient(0,0,0,96);q.addColorStop(0,'#2a2e34');q.addColorStop(1,'#0c0e11');g.fillStyle=q;g.fillRect(0,0,256,96);for(const x of [92,170]){const r=g.createRadialGradient(x,50,3,x,50,30);r.addColorStop(0,'#ffffff');r.addColorStop(.35,'#cfd8e4');r.addColorStop(.7,'#59626e');r.addColorStop(1,'#15181c');g.fillStyle=r;g.beginPath();g.arc(x,50,30,0,TAU);g.fill();
      const t=h.createRadialGradient(x,50,1,x,50,20);t.addColorStop(0,'#ffffff');t.addColorStop(.6,'#8f9ab0');t.addColorStop(1,'#000000');h.fillStyle=t;h.beginPath();h.arc(x,50,20,0,TAU);h.fill()}
    for(const c of [g,h]){c.strokeStyle='#ffffff';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(16,16);c.lineTo(20,82);c.lineTo(226,86);c.stroke()}}
  else{g.fillStyle='#4a0307';g.fillRect(0,0,256,96);g.fillStyle='#1c0002';g.fillRect(0,40,256,14);for(const c of [g,h]){c.fillStyle=c===g?'#c4101c':'#ffffff';c.fillRect(10,10,236,20);c.fillRect(10,62,236,18);c.fillRect(226,10,20,70)}}
  const o={m:tex(m),e:tex(e)};return CARGEO[K]=o}
function grilleTex(){if(CARGEO.gr)return CARGEO.gr;const c=cvs(256,64),g=c.getContext('2d');g.fillStyle='#020203';g.fillRect(0,0,256,64);g.strokeStyle='#2c3036';g.lineWidth=2;for(let y=0;y<6;y++)for(let x=0;x<24;x++){const X=x*11+(y%2)*5.5,Y=y*11+5;g.beginPath();for(let k=0;k<=6;k++){const a=k/6*TAU;g.lineTo(X+Math.cos(a)*5,Y+Math.sin(a)*5)}g.stroke()}g.strokeStyle='#50565e';g.lineWidth=4;g.strokeRect(1,1,254,62);return CARGEO.gr=tex(c)}
function mkCarModel(ti,ci){if(CARS[ti].bike)return mkBikeModel(ti,ci);const T=CARS[ti],G=carGeos(ti),g=new THREE.Group(),lift=T.lift||0,W=T.W;
  const paint=new THREE.MeshPhysicalMaterial?new THREE.MeshPhysicalMaterial({color:new THREE.Color(PAINT[ci%PAINT.length]).convertSRGBToLinear(),metalness:.55,roughness:.36,clearcoat:.8,clearcoatRoughness:.05,envMap,envMapIntensity:.72}):new THREE.MeshStandardMaterial({color:new THREE.Color(PAINT[ci%PAINT.length]),metalness:.6,roughness:.3,envMap});
  const glassM=new THREE.MeshStandardMaterial({envMap,color:0x05090c,metalness:.5,roughness:.03,envMapIntensity:1.5,transparent:true,opacity:.52,side:THREE.DoubleSide,depthWrite:false});
  const under=stdMat('under',{envMapIntensity:.25,color:0x060607,metalness:.1,roughness:.9,side:THREE.DoubleSide});
  const trim=stdMat('trim',{color:0x08090a,metalness:.3,roughness:.55}),chrome=stdMat('chrome',{color:0xdfe3e6,metalness:1,roughness:.12}),black=stdMat('blackgl',{color:0x050607,metalness:.6,roughness:.15});
  const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);if(HQ)o.castShadow=true;g.add(o);return o};
  const bm=add(G.body,[paint,glassM,under]);bm.renderOrder=1;const fz=G.fz,rz=G.rz,D=G.D;
  const rTop=profTB(T.prof.map(p=>[p[0],p[1]+lift]),rz+.12)[0],cz=(T.glass[1][0]+T.glass[2][0])/2,belt=T.glass[0][1]+lift,roofY=T.glass[1][1]+lift;
  // bajos: piso y forros oscuros de los pasos de rueda
  add(boxG(W-.34,.05,fz-rz-.5),under,0,.27+lift,(fz+rz)/2);
  for(const wz of T.wb)for(const s of [-1,1]){const a=add(hcG('arco'+G.AR,()=>{const q=new THREE.CylinderGeometry(G.AR+.006,G.AR+.006,.36,20,1,true,0,Math.PI);q.rotateZ(Math.PI/2);return q}),under,s*(W/2-.21),G.AY,wz);const w=add(hcG('arcoT'+G.AR,()=>new THREE.CircleGeometry(G.AR+.006,20,0,Math.PI)),under,s*(W/2-.385),G.AY,wz,0,Math.PI/2)}
  // ópticas y parrilla ceñidas a la chapa
  const HT=lampTex(0),TT=lampTex(1);
  const HLm=new THREE.MeshStandardMaterial({color:0xffffff,map:HT.m,emissive:0xf2f5ff,emissiveMap:HT.e,emissiveIntensity:1.5,metalness:.2,roughness:.08,envMap,envMapIntensity:1.2});
  const TLm=new THREE.MeshStandardMaterial({color:0xffffff,map:TT.m,emissive:0xff1420,emissiveMap:TT.e,emissiveIntensity:.6,metalness:.2,roughness:.12,envMap,envMapIntensity:1});
  const RVm=new THREE.MeshStandardMaterial({color:0x999999,emissive:0xffffff,emissiveIntensity:0,roughness:.2});
  add(D.head,HLm);add(D.tail,TLm);if(ti!==0&&ti!==3)add(D.bar,TLm);const gm=stdMat('parrilla',{color:0xffffff,map:grilleTex(),metalness:.5,roughness:.35,envMapIntensity:.5});add(D.grille,gm);add(D.intake,gm);add(D.diff,gm);
  add(boxG(.12,.03,.02),RVm,0,(ti===3?.53:.44)+lift,rz-.004);
  for(const s of [-1,1]){
    // retrovisores
    const mz=T.glass[3][0]-.18,mb=G.at(mz);{const mo=add(sphG(.1,12,8),paint,s*(mb.P[3][0]+.11),belt+.07,mz,0,0,0);mo.scale.set(1.05,.62,.8);add(boxG(.1,.012,.03),new THREE.MeshStandardMaterial({color:0x7a4a00,emissive:0xff9a1a,emissiveIntensity:.25}),s*(mb.P[3][0]+.14),belt+.05,mz+.07);add(boxG(.16,.09,.01),stdMat('mirG',{color:0xb8c4cc,metalness:1,roughness:.05}),s*(mb.P[3][0]+.11),belt+.07,mz-.075)}add(boxG(.06,.03,.06),trim,s*(mb.P[3][0]+.01),belt+.03,mz);
    // manetas y línea de puerta
    add(boxG(.012,.025,.14),chrome,s*(G.at(cz).P[4][0]+.004),belt-.12,cz+.25);add(boxG(.012,.025,.14),chrome,s*(G.at(cz-.8).P[4][0]+.004),belt-.12,cz-.6);
    add(boxG(.006,.55,.006),trim,s*(G.at(zB_(T)).P[3][0]+.012),belt-.32,zB_(T))}
  const ex=sport4(ti)?[-.36,-.26,.26,.36]:ti===3?[.42]:[.40];for(const x of ex){add(cylG(.036,.04,.12,14),chrome,x*W/1.8,.345+lift,rz+.05,Math.PI/2);add(cylG(.028,.028,.13,12),under,x*W/1.8,.345+lift,rz+.048,Math.PI/2)}
  if(T.wing){const wz=rz+.28,wy=rTop+.18+(ti===4?.02:0);add(boxG(W*.84,.035,.3),black,0,wy,wz,-.08);for(const s of [-1,1]){add(boxG(.03,.2,.14),black,s*W*.3,wy-.1,wz+.03);add(boxG(.02,.12,.32),black,s*W*.42,wy+.02,wz)}}
  else if(ti===0||ti===3)add(rboxG(W*.62,.03,.2,.012),paint,0,roofY+.01,T.glass[1][0]-.05,-.12);else add(rboxG(W*.66,.022,.1,.01),paint,0,rTop+.015,rz+.16,-.25);
  if(T.off){const ry=profTB(T.prof.map(p=>[p[0],p[1]+lift]),cz)[0];for(const e of [-1,1])add(boxG(.04,.04,1.9),trim,e*W*.36,ry+.04,cz-.1);}
  // ruedas: neumático con flanco redondeado, llanta de radios, disco y pinza
  const wheels=[];const WG=wheelGeos();const tire=stdMat('tire',{color:0x050505,envMapIntensity:.3,metalness:0,roughness:.92}),rim=stdMat('rim'+ti,{color:ti===4?0x0c0d0f:ti===3?0x3a3d40:0x6e7378,metalness:1,roughness:.3,envMapIntensity:.8}),
    disc=stdMat('disc',{color:0x6d7073,metalness:.9,roughness:.45}),cal=stdMat('cal'+ti,{color:ti>=2?0xd41b1b:0x333538,metalness:.4,roughness:.4});
  const spokeN=ti===4?10:ti===2?7:5,spk=boxG(.03,.2,.045);
  for(const [sx,wz] of [[1,T.wb[1]],[-1,T.wb[1]],[1,T.wb[0]],[-1,T.wb[0]]]){const piv=new THREE.Group();piv.position.set(sx*(W/2-.13),.34,wz);const spin=new THREE.Group();piv.add(spin);
    const t=new THREE.Mesh(WG.tire,tire);spin.add(t);const br=new THREE.Mesh(WG.barrel,rim);spin.add(br);
    const face=new THREE.Group();face.position.x=sx*.1;spin.add(face);const hub=new THREE.Mesh(cylG(.05,.05,.04,10),chrome);hub.rotation.z=Math.PI/2;face.add(hub);
    for(let k=0;k<spokeN;k++){const s=new THREE.Mesh(spk,rim);const a=k/spokeN*TAU;s.position.set(0,Math.cos(a)*.11,Math.sin(a)*.11);s.rotation.x=a;face.add(s)}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.215,.018,4,20),rim);ring.rotation.y=Math.PI/2;face.add(ring);for(let k=0;k<5;k++){const a2=k/5*TAU,n=new THREE.Mesh(cylG(.011,.011,.03,6),chrome);n.rotation.z=Math.PI/2;n.position.set(sx*.012,Math.cos(a2)*.035,Math.sin(a2)*.035);face.add(n)}
    const d=new THREE.Mesh(WG.disc,disc);d.position.x=sx*.02;piv.add(d);const c=new THREE.Mesh(boxG(.06,.12,.16),cal);c.position.set(sx*.05,.1,wz>0?-.1:.1);piv.add(c);
    if(HQ)t.castShadow=true;g.add(piv);wheels.push({piv,spin,front:wz>0})}
  if(!HQ){const b=new THREE.Mesh(new THREE.PlaneGeometry(W+1,T.L+1),new THREE.MeshBasicMaterial({map:TX.blob,transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.y=.06;b.renderOrder=6;g.add(b)}
  const INT=carDetail(g,T,G,ti,ci);
  const body=new THREE.Group();while(g.children.length){const o=g.children[0];g.remove(o);body.add(o)}g.add(body);
  g.userData={wheels,body,paint,tail:TLm,rev:RVm,head:HLm,int:INT,glass:glassM};slimCar(g,ti);return g}
/* une las piezas fijas que comparten material (de ~120 mallas por coche a ~35). No toca nada que se mueva o se oculte: volante, conductor, brazos, espejo, ruedas */
const SLIM=new Map();
function slimCar(g,ti){const keep=new Set(),scan=(v,d)=>{if(!v||typeof v!=='object'||d>3)return;if(v.isObject3D){keep.add(v);return}if(v.isMaterial||v.isTexture||v.isVector3||v.nodeType)return;for(const k in v)scan(v[k],d+1)};scan(g.userData.int,0);for(const w of g.userData.wheels){keep.add(w.piv);keep.add(w.spin)}keep.add(g.userData.body);
  g.updateMatrixWorld(true);let ri=0;for(const root of [g,...keep]){const R=ri++;if(root.isMesh)continue;const L=[],walk=o=>{for(const c of o.children){if(keep.has(c))continue;if(c.isMesh&&!c.isInstancedMesh&&!Array.isArray(c.material)&&!c.children.length&&c.visible&&c.geometry.attributes.normal)L.push(c);else if(!c.isMesh)walk(c)}};walk(root);if(L.length<2)continue;
    const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),G=new Map();for(const o of L){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z),a=o.geometry.attributes,k=o.material.uuid+(r<.22?'s':'b')+(a.uv?'u':'')+o.renderOrder+(o.castShadow&&r>=.22?'c':'');let q=G.get(k);if(!q)G.set(k,q={l:[],m:o.material,uv:!!a.uv,ro:o.renderOrder,cs:o.castShadow&&r>=.22,r:0});q.l.push(o);q.r=Math.max(q.r,r)}
    let gi=0;for(const q of G.values()){const I=gi++;if(q.l.length<2){const o=q.l[0];o.castShadow=q.cs;continue}let nv=0;for(const o of q.l)nv+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;const key=ti+'|'+R+'|'+I+'|'+nv+'|'+q.l.length;let geo=SLIM.get(key);
      if(!geo){const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=q.uv?new Float32Array(nv*2):null,C=q.m.vertexColors?new Float32Array(nv*3).fill(1):null,v=new THREE.Vector3(),M=new THREE.Matrix4(),NM=new THREE.Matrix3();let w=0;
        for(const o of q.l){M.multiplyMatrices(inv,o.matrixWorld);NM.getNormalMatrix(M);const flip=M.determinant()<0,a=o.geometry.attributes,ix=o.geometry.index,n=ix?ix.count:a.position.count;for(let t=0;t<n;t+=3)for(let e=0;e<3;e++){const j=t+(flip?2-e:e),i=ix?ix.getX(j):j;v.fromBufferAttribute(a.position,i).applyMatrix4(M);P[w*3]=v.x;P[w*3+1]=v.y;P[w*3+2]=v.z;v.fromBufferAttribute(a.normal,i).applyMatrix3(NM).normalize();N[w*3]=v.x;N[w*3+1]=v.y;N[w*3+2]=v.z;if(U){U[w*2]=a.uv.getX(i);U[w*2+1]=a.uv.getY(i)}if(C&&a.color){C[w*3]=a.color.getX(i);C[w*3+1]=a.color.getY(i);C[w*3+2]=a.color.getZ(i)}w++}}
        geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)geo.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.computeBoundingSphere();SLIM.set(key,geo)}
      const o=new THREE.Mesh(geo,q.m);o.castShadow=q.cs;o.receiveShadow=q.l[0].receiveShadow;o.renderOrder=q.ro;o.userData.lr=q.r;for(const p of q.l)p.parent.remove(p);root.add(o)}}}
function zB_(T){return(T.glass[1][0]+T.glass[2][0])/2-.05}
/* luces de freno y marcha atrás */
function carLights(c,brk){const u=c.m.userData;if(!u.tail)return;const b=brk?3.2:.6;if(Math.abs(u.tail.emissiveIntensity-b)>.01)u.tail.emissiveIntensity=b;const r=c.vf<-.5?1.2:0;if(u.rev.emissiveIntensity!==r)u.rev.emissiveIntensity=r}
