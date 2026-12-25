/* ============ NATURALEZA Y SUELO: hojas con recorte, hierba 3D, materiales del terreno y sombra de contacto ============ */
/* máscara del pueblo vista desde arriba: R = sombra de contacto junto a edificios, G = suelo libre (sin calles, aceras, casas ni playa) */
function paintWMask(){const W=UHQ?4096:2048,Hh=Math.round(W*WD.H/WD.W),c=cvs(W,Hh),g=c.getContext('2d'),k=W/WD.W;g.scale(k,k);g.lineJoin='round';g.lineCap='round';g.fillStyle='#fff';g.fillRect(0,0,WD.W,WD.H);g.globalCompositeOperation='multiply';
  const path=(f,o)=>{let x=0,y=0;const n=(f.length-o)/2;for(let i=0;i<n;i++){x+=f[o+i*2];y+=f[o+i*2+1];i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
  const BB=WD.blds.filter((b,i)=>b[0]!==6&&!BDROP.has(i)),batch=(fn)=>{for(let i=0;i<BB.length;i+=300){g.beginPath();for(let j=i;j<Math.min(BB.length,i+300);j++)path(BB[j],3);fn()}};
  for(const [w,v] of [[62,238],[42,232],[26,224],[12,210]]){g.strokeStyle=`rgb(${v},255,255)`;g.lineWidth=w;batch(()=>g.stroke())}
  g.fillStyle=g.strokeStyle='rgb(150,0,255)';g.lineWidth=9;batch(()=>{g.fill();g.stroke()});
  g.strokeStyle='rgb(255,0,255)';for(const r of WD.roads){if(r[0]===10)continue;g.beginPath();g.moveTo(r[5],r[6]);for(let i=7;i<r.length;i+=2)g.lineTo(r[i],r[i+1]);g.lineWidth=r[1]+(r[0]>=1&&r[0]<=4?46:r[0]===0?30:r[0]===8?0:16);g.stroke()}
  g.fillStyle='rgb(255,0,255)';for(const t of [2,3,5,6,9]){g.beginPath();for(const a of WD.areas)if(a[0]===t)path(a,2);g.fill()}
  if(WD.pools){g.strokeStyle='rgb(255,0,255)';g.lineWidth=20;g.beginPath();for(const p of WD.pools)path(p,0);g.fill();g.stroke()}
  const s=WD.sea;g.beginPath();g.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)g.lineTo(s[i],s[i+1]);g.closePath();g.fill();g.lineWidth=60;g.stroke();
  const t=new THREE.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t}
/* sombra de contacto junto a las fachadas para aceras, calzadas y plazas */
function aoRoad(m){const b=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=sh=>{if(b)b(sh);sh.uniforms.tWM={value:TX.wmask};
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tWM;').replace('#include <aomap_fragment>',`#include <aomap_fragment>
 {vec2 wp=(cameraPosition+vFW).xz/vec2(${WM.toFixed(2)},${HM.toFixed(2)});float ao=texture2D(tWM,vec2(wp.x,1.0-wp.y)).r;reflectedLight.indirectDiffuse*=mix(.42,1.0,ao);reflectedLight.directDiffuse*=mix(.72,1.0,ao);}`)};
  const kk=key&&key.toString().indexOf('vroad')>=0?key():'';m.customProgramCacheKey=()=>'ao'+kk;return m}
/* materiales del suelo en mosaico: hierba, tierra con piedras y gravilla fina */
function groundTiles(){const N=UHQ?1024:512,q=N/512;
  const wrap=(g,fn,x,y,m)=>{for(const a of [0,-1,1])for(const b of [0,-1,1]){const X=x+a*N,Y=y+b*N;if(X>-m&&X<N+m&&Y>-m&&Y<N+m)fn(X,Y)}};
  const blot=(g,n,cs,r0,r1,al)=>{for(let i=0;i<n;i++){const x=Math.random()*N,y=Math.random()*N,r=(r0+Math.random()*(r1-r0))*q,c=cs[i%cs.length];wrap(g,(X,Y)=>{const t=g.createRadialGradient(X,Y,0,X,Y,r);t.addColorStop(0,`rgba(${c},${al})`);t.addColorStop(1,`rgba(${c},0)`);g.fillStyle=t;g.fillRect(X-r,Y-r,r*2,r*2)},x,y,r)}};
  TX.gGrass=tileTex(N,N,g=>{g.fillStyle='#4b5528';g.fillRect(0,0,N,N);blot(g,60,['96,92,48','52,66,26','112,100,58'],30,90,.4);for(let i=0;i<26000;i++){const x=Math.random()*N,y=Math.random()*N,a=Math.random()*TAU,l=(4+Math.random()*9)*q,v=Math.random(),k=i/26000;const c=v<.16?[156+k*30,142+k*28,84]:[52+k*66+Math.random()*18,70+k*76+Math.random()*18,24+k*28];
      g.strokeStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},.85)`;g.lineWidth=(.7+Math.random()*.8)*q;wrap(g,(X,Y)=>{g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.5+2,Y+Math.sin(a)*l*.5,X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke()},x,y,14*q)}});
  TX.gSoil=tileTex(N,N,g=>{g.fillStyle='#9a7f58';g.fillRect(0,0,N,N);blot(g,90,['126,98,64','178,154,116','104,84,58','160,132,92'],24,90,.42);for(let i=0;i<30000;i++){const v=Math.random();g.fillStyle=v<.5?`rgba(60,42,24,${Math.random()*.28})`:`rgba(226,206,168,${Math.random()*.28})`;const s=(.6+Math.random()*1.8)*q;g.fillRect(Math.random()*N,Math.random()*N,s,s)}
    for(let i=0;i<620;i++){const x=Math.random()*N,y=Math.random()*N,r=(1.2+Math.pow(Math.random(),3)*8)*q,v=120+Math.random()*80|0,a=Math.random()*3;wrap(g,(X,Y)=>{g.fillStyle='rgba(40,28,16,.42)';g.beginPath();g.ellipse(X+r*.3,Y+r*.35,r*1.05,r*.8,a,0,TAU);g.fill();g.fillStyle=`rgb(${v+14},${v+2},${v-20})`;g.beginPath();g.ellipse(X,Y,r,r*.74,a,0,TAU);g.fill();g.fillStyle='rgba(255,244,220,.26)';g.beginPath();g.ellipse(X-r*.25,Y-r*.25,r*.5,r*.34,a,0,TAU);g.fill()},x,y,12*q)}
    for(let i=0;i<900;i++){const x=Math.random()*N,y=Math.random()*N,a=Math.random()*TAU,l=(4+Math.random()*10)*q;g.strokeStyle=['rgba(196,178,116,.55)','rgba(120,112,58,.5)','rgba(88,66,38,.5)'][i%3];g.lineWidth=.9*q;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}});
  TX.gConc=tileTex(N/2,N/2,(g,w)=>{g.fillStyle='#a8a398';g.fillRect(0,0,w,w);for(let i=0;i<16000;i++){const v=90+Math.random()*150|0;g.fillStyle=`rgba(${v},${v-3},${v-10},.35)`;const s=.6+Math.random()*1.6;g.fillRect(Math.random()*w,Math.random()*w,s,s)}});
  for(const t of [TX.gGrass,TX.gSoil,TX.gConc]){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=UHQ?12:4}}
function groundMat(gt){groundTiles();TX.wmask=paintWMask();const mat=new THREE.MeshLambertMaterial({map:gt});
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tG:{value:TX.gGrass},tS:{value:TX.gSoil},tC:{value:TX.gConc},tWM:{value:TX.wmask}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vSlp;varying float vGy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSlp=1.0-normal.y;vGy=position.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D tG,tS,tC,tWM;varying float vSlp;varying float vGy;float gDir=1.0,gAO=1.0;\n${VNOISE}
${UHQ?'':'#define g2(t,p) mapTexelToLinear(texture2D(t,p)).rgb\n#define g2x'}
vec3 ${UHQ?'g2':'g3'}(sampler2D t,vec2 p){vec3 a=mapTexelToLinear(texture2D(t,p)).rgb,b=mapTexelToLinear(texture2D(t,vec2(p.y*.31-p.x*.22,p.x*.31+p.y*.22)+.37)).rgb;return a*.62+b*.38;}`)
     .replace('#include <map_fragment>',`vec3 mc=mapTexelToLinear(texture2D(map,vUv)).rgb;vec2 gw=vUv*vec2(${WM.toFixed(2)},${HM.toFixed(2)});float D=length(vFW);
 vec4 wm=texture2D(tWM,vUv);float ml=dot(mc,vec3(.3,.59,.11));
 // la ortofoto (1 m por píxel) solo decide QUÉ hay y su tono; el grano lo ponen los materiales
 float nz=vn(gw*.33)*.6+vn(gw*1.4)*.4;float gr=smoothstep(-.012,.022,mc.g-max(mc.r,mc.b*1.05)+(nz-.5)*.02);float sat=max(mc.r,max(mc.g,mc.b))-min(mc.r,min(mc.g,mc.b));float cn=(1.0-smoothstep(.10,.24,sat/max(ml,.02)))*(1.0-gr)*(1.0-step(.5,wm.g)*.75);
 float steep=smoothstep(.12,.32,vSlp);gr*=1.0-steep*.7;cn*=1.0-steep;
 float sa=smoothstep(1.25,.45,vGy)*(1.0-steep);
 vec3 dG=g2(tG,gw/2.6),dS=g2(tS,gw/3.4),dC=g2(tC,gw/2.2);
 float lum=clamp(ml/.17,.45,1.6);
 vec3 cG=dG*mix(vec3(.70,.72,.66),vec3(1.12,.98,.74),vn(gw*.045)*.7+vn(gw*.21)*.3)*mix(.58,1.0,lum*.62);cG=mix(cG,dS*vec3(.72,.74,.60),smoothstep(.58,.80,vn(gw*.17+11.0))*.55);
 vec3 cS=dS*mix(vec3(.90),mc/max(ml,.03)*.88,.35)*mix(.64,1.05,lum*.6)*(.82+.32*vn(gw*.021));cS=mix(vec3(dot(cS,vec3(.3,.59,.11))),cS,.72);cS=mix(cS,dG*vec3(1.05,.95,.80),smoothstep(.55,.78,vn(gw*.09+3.0)*.65+vn(gw*.8)*.35)*.5*(1.0-cn));
 vec3 cC=dC*mix(vec3(1.0),mc/max(ml,.03),.35)*clamp(ml/.30,.5,1.35);
 vec3 c=mix(cS,cG,gr);c=mix(c,cC,cn);
 // roca en los taludes
 float st=vn(vec2(gw.x*.5+gw.y*.5,vGy*2.2))*.6+vn(vec2(gw.x-gw.y,vGy*5.0))*.4;c=mix(c,dS*vec3(.95,.86,.72)*(.62+.75*st),steep*.8);
 vec3 sand=vec3(.62,.49,.32)*(.86+.24*dC.g/.38)*(.93+.14*vn(gw*.6))*mix(.5,1.0,smoothstep(.02,.5,vGy));c=mix(c,sand,sa);
 // de lejos manda la foto real, corregida de tono
 vec3 fa=mix(mc*vec3(1.02,.98,.90),vec3(ml)*mix(vec3(1.10,1.0,.80),vec3(.92,1.02,.62),gr),.55);fa=mix(fa,sand,sa);c=mix(c,fa,smoothstep(60.0,420.0,D)*.62);
 // relieve fino: diferencia de tono hacia el sol
 float nr=smoothstep(55.0,12.0,D)*(1.0-sa*.6);if(nr>0.0){vec2 e=normalize(uVSun.xz)*.05;float a=mix(texture2D(tS,gw/3.4).g,texture2D(tG,gw/2.6).g,gr),b=mix(texture2D(tS,(gw+e)/3.4).g,texture2D(tG,(gw+e)/2.6).g,gr);gDir=1.0+clamp((a-b)*2.6,-.45,.45)*nr;}
 gAO=wm.r;diffuseColor.rgb*=c;`)
     .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert','reflectedLight.directDiffuse*=gDir*mix(.72,1.0,gAO);reflectedLight.indirectDiffuse*=mix(.42,1.0,gAO);reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert')};
  mat.customProgramCacheKey=()=>'suelo';return mat}

/* ---- lámina de hojas: 4x2 casillas de 512 (0 frondosa, 1 olivo, 2 pino, 3 hoja de palmera, 4 seto, 5 matorral seco, 6 corteza, 7 tronco de palmera) ---- */
function leafTex(){if(TX.leaf)return TX.leaf;const S=UHQ?512:256,c=cvs(S*4,S*2),g=c.getContext('2d'),k=S/512,R=lcg(909),r=()=>R();g.scale(k,k);
  const cell=(i,fn)=>{g.save();g.translate((i%4)*512,Math.floor(i/4)*512);g.beginPath();g.rect(2,2,508,508);g.clip();fn();g.restore()};
  const leaf=(x,y,a,l,w,col)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.5,-w,l,0);g.quadraticCurveTo(l*.5,w,0,0);g.fill();g.strokeStyle='rgba(255,255,220,.16)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.restore()};
  const clump=(n,l,w,cols,tw)=>{g.strokeStyle=tw;for(let i=0;i<16;i++){const a=r()*TAU,q=150+r()*70;g.lineWidth=3+r()*4;g.beginPath();g.moveTo(256,256);g.quadraticCurveTo(256+Math.cos(a+.4)*q*.5,256+Math.sin(a+.4)*q*.5,256+Math.cos(a)*q,256+Math.sin(a)*q);g.stroke()}
    for(let i=0;i<n;i++){const t=i/n,a=r()*TAU,q=Math.sqrt(r())*215*(.82+.18*Math.sin(a*5+1)),x=256+Math.cos(a)*q,y=256+Math.sin(a)*q,cc=cols[Math.floor(r()*cols.length)],m=.45+.65*t+r()*.12;leaf(x,y,a+(r()-.5)*2.4,l*(.7+r()*.6),w*(.7+r()*.5),`rgb(${cc[0]*m|0},${cc[1]*m|0},${cc[2]*m|0})`)}};
  cell(0,()=>clump(900,46,13,[[98,128,52],[84,116,46],[116,140,62],[74,104,42]],'#4a3a26'));
  cell(1,()=>clump(1300,38,6,[[128,140,96],[108,124,82],[146,154,112],[96,112,70]],'#5a4c3a'));
  cell(2,()=>{g.strokeStyle='#4d3a26';for(let i=0;i<26;i++){const a=r()*TAU,q=r()*170,x=256+Math.cos(a)*q,y=256+Math.sin(a)*q;for(let j=0;j<74;j++){const b=r()*TAU,l=34+r()*30,m=.5+.6*(i/26)+r()*.15;g.strokeStyle=`rgb(${86*m|0},${112*m|0},${54*m|0})`;g.lineWidth=2.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke()}}});
  // media hoja de palmera: nervio en el borde izquierdo (x=0) y folíolos hacia la derecha; y=0 base, y=512 punta
  cell(3,()=>{for(let y=6;y<508;y+=6.2){const t=y/512,l=490*Math.pow(Math.sin(Math.PI*Math.min(1,.10+t*.86)),.62)*(.94+r()*.08),dr=60+90*t,m=.72+r()*.45,yl=r()<.06;g.strokeStyle=yl?`rgb(${168*m|0},${142*m|0},${74*m|0})`:`rgb(${92*m|0},${122*m|0},${50*m|0})`;g.lineWidth=5.2*(1-t*.35);g.lineCap='round';g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(l*.5,y+dr*.18,l,y+dr);g.stroke();g.strokeStyle='rgba(220,232,160,.20)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,y-1);g.quadraticCurveTo(l*.5,y+dr*.18-1,l*.9,y+dr*.8);g.stroke()}g.fillStyle='#9a8d52';g.fillRect(0,0,13,512)});
  cell(4,()=>{g.fillStyle='#26351a';g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){const m=.45+.7*i/5200+r()*.12,cc=[[82,112,46],[94,124,52],[70,100,42]][i%3];leaf(r()*512,r()*512,r()*TAU,20+r()*14,6+r()*3,`rgb(${cc[0]*m|0},${cc[1]*m|0},${cc[2]*m|0})`)}});
  cell(5,()=>{for(let i=0;i<620;i++){const x=256+(r()-.5)*150,a=-Math.PI/2+(r()-.5)*1.9,l=150+r()*280,m=.6+r()*.6,cc=[[164,148,92],[128,126,74],[186,166,108],[106,112,62]][i%4];g.strokeStyle=`rgb(${cc[0]*m|0},${cc[1]*m|0},${cc[2]*m|0})`;g.lineWidth=2.4;g.beginPath();g.moveTo(x,508);g.quadraticCurveTo(x+Math.cos(a)*l*.4,508+Math.sin(a)*l*.65,x+Math.cos(a)*l,508+Math.sin(a)*l);g.stroke()}});
  cell(6,()=>{g.fillStyle='#6d5a46';g.fillRect(0,0,512,512);for(let i=0;i<900;i++){const x=r()*512,y=r()*512,v=r();g.strokeStyle=v<.5?`rgba(30,20,12,${.2+r()*.3})`:`rgba(180,160,130,${.1+r()*.2})`;g.lineWidth=2+r()*6;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+r()*16-8,y+30,x+r()*20-10,y+60,x+r()*16-8,y+90);g.stroke()}});
  cell(7,()=>{g.fillStyle='#85705a';g.fillRect(0,0,512,512);for(let y=0;y<512;y+=32)for(let x=-32+((y/32)%2)*32;x<512;x+=64){const v=r()*30-15;g.fillStyle=`rgb(${140+v|0},${118+v|0},${92+v|0})`;g.beginPath();g.moveTo(x,y+30);g.lineTo(x+32,y-6);g.lineTo(x+64,y+30);g.closePath();g.fill();g.strokeStyle='rgba(36,24,14,.6)';g.lineWidth=4;g.beginPath();g.moveTo(x,y+30);g.lineTo(x+32,y+38);g.lineTo(x+64,y+30);g.stroke()}});
  // color bajo lo transparente: evita el borde blanco de las hojas al alejarse
  const im=g.getImageData(0,0,c.width,c.height),p=im.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<8){p[i]=70;p[i+1]=88;p[i+2]=40;p[i+3]=0}
  const t=new THREE.DataTexture(new Uint8Array(p.buffer.slice(0)),c.width,c.height,THREE.RGBAFormat);t.flipY=false;t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return TX.leaf=t}
/* material de hojas: luz por las dos caras, algo de luz a contraluz y balanceo con el viento */
const LEAFM={};
function leafMat(){if(LEAFM.m)return LEAFM.m;const map=leafTex();const m=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide,alphaTest:.42});
  const wind=sh=>{sh.uniforms.uVPw=UV.p;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uVPw;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 {vec2 o=instanceMatrix[3].xz;float t=uVPw.w,h=max(0.0,position.y-.9);transformed.x+=(sin(t*1.3+o.x*.31+o.y*.17)*.012+sin(t*3.1+position.x*2.0+position.z*1.7+o.x)*.010)*h;transformed.z+=sin(t*1.1+o.y*.27+position.y)*.010*h;}
#endif`)};
  m.onBeforeCompile=sh=>{wind(sh);sh.fragmentShader=sh.fragmentShader.replace(/\( gl_FrontFacing \) \?/g,'( true ) ?')
     .replace('#include <alphatest_fragment>','{float dA=length(vFW);diffuseColor.a*=1.0+min(dA*.012,1.6);}\n#include <alphatest_fragment>\ndiffuseColor.a=1.0;')
     .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float bk=pow(max(dot(normalize(vFW),uVSun),0.0),3.0);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.0,1.05,.45)*uVSunC*bk*.42*(1.0-uVP.z);}')};
  m.customProgramCacheKey=()=>'hojas';const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.4,side:THREE.DoubleSide});LEAFM.d=d;return LEAFM.m=m}
/* constructor de plantas: posiciones, normales, color y coordenadas de la lámina */
function PB(){return{p:[],n:[],c:[],u:[]}}
const pbUV=(ci,u,v)=>[(ci%4+.004+u*.992)/4,(Math.floor(ci/4)+.004+v*.992)/2];
function pbTri(G,A,B,C,N,ci,ua,ub,uc,col){for(const [P,n,u,k] of [[A,N[0],ua,0],[B,N[1],ub,1],[C,N[2],uc,2]]){G.p.push(...P);G.n.push(...n);const q=typeof col[0]==='number'?col:col[k];G.c.push(...q);G.u.push(...pbUV(ci,u[0],u[1]))}}
function pbTube(G,pts,ci,sg,vs,col){for(let i=0;i<pts.length-1;i++){const [a,ra]=pts[i],[b,rb]=pts[i+1];for(let k=0;k<sg;k++){const t0=k/sg*TAU,t1=(k+1)/sg*TAU,q=(c,r,t)=>[c[0]+Math.cos(t)*r,c[1],c[2]+Math.sin(t)*r],n0=[Math.cos(t0),.1,Math.sin(t0)],n1=[Math.cos(t1),.1,Math.sin(t1)];
    const u0=k/sg,u1=(k+1)/sg,v0=(i%vs)/vs,v1=(i%vs+1)/vs;pbTri(G,q(a,ra,t0),q(b,rb,t0),q(a,ra,t1),[n0,n0,n1],ci,[u0,v0],[u0,v1],[u1,v0],col);pbTri(G,q(a,ra,t1),q(b,rb,t0),q(b,rb,t1),[n1,n0,n1],ci,[u1,v0],[u0,v1],[u1,v1],col)}}}
/* tarjeta de follaje centrada en c, mirando a n; la luz usa la normal del volumen de la copa, no la de la tarjeta */
function pbCard(G,c,n,s,rot,ci,cn,shade){const a=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];let t=[a[1]*n[2]-a[2]*n[1],a[2]*n[0]-a[0]*n[2],a[0]*n[1]-a[1]*n[0]];const L=Math.hypot(...t);t=t.map(v=>v/L);const b=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]],cr=Math.cos(rot),sr=Math.sin(rot);
  const T=t.map((v,i)=>(v*cr+b[i]*sr)*s),B=t.map((v,i)=>(-v*sr+b[i]*cr)*s),P=(x,y)=>[c[0]+T[0]*x+B[0]*y,c[1]+T[1]*x+B[1]*y,c[2]+T[2]*x+B[2]*y];
  const nn=p=>{let v=[p[0]-cn[0],(p[1]-cn[1])*1.2+.55,p[2]-cn[2]];const l=Math.hypot(...v)||1;return v.map(q=>q/l)},A=P(-1,-1),Bb=P(1,-1),C=P(1,1),D=P(-1,1),sc=p=>{const k=shade(p);return[k,k,k]};
  pbTri(G,A,Bb,C,[nn(A),nn(Bb),nn(C)],ci,[0,1],[1,1],[1,0],[sc(A),sc(Bb),sc(C)]);pbTri(G,A,C,D,[nn(A),nn(C),nn(D)],ci,[0,1],[1,0],[0,0],[sc(A),sc(C),sc(D)])}
function pbGeo(G){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));return g}
/* copa hecha de tarjetas repartidas en uno o varios elipsoides */
function crown(G,blobs,ci,size,R){let y0=1e9,y1=-1e9;for(const b of blobs){y0=Math.min(y0,b[1]-b[4]);y1=Math.max(y1,b[1]+b[4])}const sh=p=>clamp(.46+.62*(p[1]-y0)/(y1-y0),.42,1.12);
  for(const [x,y,z,rx,ry,n] of blobs)for(let i=0;i<n;i++){const h=1-2*(i+.5)/n,a=i*2.39996+R()*.5,q=Math.sqrt(1-h*h),d=[q*Math.cos(a),h,q*Math.sin(a)],k=.62+R()*.26;const c=[x+d[0]*rx*k,y+d[1]*ry*k,z+d[2]*rx*k];const m=[d[0]+(R()-.5)*1.1,d[1]*.8+(R()-.5)*1.1,d[2]+(R()-.5)*1.1],l=Math.hypot(...m)||1;pbCard(G,c,m.map(v=>v/l),size*(.8+R()*.45),R()*TAU,ci,[x,y-ry*.3,z],sh)}}
const W1=[1,1,1];
function plantGeo(kind){const G=PB(),R=lcg(kind*97+13);
  if(kind===0){pbTube(G,[[[0,0,0],.19],[[.03,1.2,.02],.14],[[.05,2.3,.0],.12]],6,7,1,W1);for(const a of [.4,2.5,4.4])pbTube(G,[[[.05,2.1,0],.09],[[Math.cos(a)*.8,3.3,Math.sin(a)*.8],.04]],6,4,1,W1);crown(G,[[0,3.7,0,1.75,1.25,UHQ?26:16],[.8,3.2,.4,1.0,.75,UHQ?8:5],[-.7,3.3,-.6,1.0,.8,UHQ?8:5]],0,.86,R)}
  else if(kind===1){pbTube(G,[[[0,0,0],.24],[[.12,.8,0],.2],[[-.05,1.7,.1],.14]],6,7,1,W1);for(const a of [.9,3.1,5.1])pbTube(G,[[[0,1.5,0],.1],[[Math.cos(a)*.9,2.4,Math.sin(a)*.9],.04]],6,4,1,W1);crown(G,[[.2,2.7,.2,1.35,.95,UHQ?16:10],[-.7,2.5,-.5,1.1,.8,UHQ?10:6],[.6,2.5,-.7,.9,.7,UHQ?8:5]],1,.78,R)}
  else if(kind===2){pbTube(G,[[[0,0,0],.27],[[.25,2.0,0],.21],[[.6,4.2,.05],.15],[[.75,5.6,0],.1]],6,7,1,W1);for(const a of [.2,1.9,3.6,5.2])pbTube(G,[[[.6,4.4,0],.08],[[.7+Math.cos(a)*1.5,5.5,Math.sin(a)*1.5],.03]],6,4,1,W1);crown(G,[[.7,6.0,0,2.5,.85,UHQ?26:16],[-.6,5.5,.7,1.3,.6,UHQ?9:6],[1.9,5.4,-.8,1.2,.55,UHQ?8:5]],2,.95,R)}
  else if(kind===3)crown(G,[[0,.42,0,.75,.5,UHQ?9:6],[.55,.32,.2,.5,.38,4]],1,.52,R);// mata verde
  else if(kind===4){for(let i=0;i<5;i++){const a=i/5*Math.PI+R()*.3,s=.6+R()*.2,c=Math.cos(a)*s,d=Math.sin(a)*s,A=[-c,0,-d],B=[c,0,d],C=[c*1.15,1.15,d*1.15],D=[-c*1.15,1.15,-d*1.15],n=[0,1,0],k0=[.6,.6,.6],k1=[1.08,1.08,1.08];pbTri(G,A,B,C,[n,n,n],5,[0,1],[1,1],[1,0],[k0,k0,k1]);pbTri(G,A,C,D,[n,n,n],5,[0,1],[1,0],[0,0],[k0,k1,k1])}}// matorral seco
  else if(kind===5){// seto recortado
    const w=.88,d=.36,h=1.05,q=(A,B,C,D,n,su)=>{const k0=[.62,.62,.62],k1=[1.05,1.05,1.05],t=n[1]>.5;pbTri(G,A,B,C,[n,n,n],4,[0,1],[su,1],[su,.4],[t?k1:k0,t?k1:k0,k1]);pbTri(G,A,C,D,[n,n,n],4,[0,1],[su,.4],[0,.4],[t?k1:k0,k1,k1])};
    q([-w,0,d],[w,0,d],[w,h,d],[-w,h,d],[0,.3,.95],1);q([w,0,-d],[-w,0,-d],[-w,h,-d],[w,h,-d],[0,.3,-.95],1);q([w,0,d],[w,0,-d],[w,h,-d],[w,h,d],[.95,.3,0],.5);q([-w,0,-d],[-w,0,d],[-w,h,d],[-w,h,-d],[-.95,.3,0],.5);q([-w,h,d],[w,h,d],[w,h,-d],[-w,h,-d],[0,1,0],1);
    for(let i=0;i<7;i++)pbCard(G,[(R()-.5)*1.6,h-.02+R()*.08,(R()-.5)*.5],[(R()-.5)*.8,.6,(R()-.5)*.8],.26,R()*TAU,0,[0,0,0],()=>1)}
  else if(kind===6){// ciprés
    pbTube(G,[[[0,0,0],.12],[[0,1,0],.1]],6,6,1,W1);for(let i=0;i<(UHQ?30:18);i++){const t=(i+.5)/(UHQ?30:18),a=i*2.4,r=.62*Math.sin(Math.PI*Math.pow(t,.7))*(1-t*.35)+.06,y=.5+t*5.6;pbCard(G,[Math.cos(a)*r*.6,y,Math.sin(a)*r*.6],[Math.cos(a),.25,Math.sin(a)],.62*(1-t*.45),R()*TAU,2,[0,y-.4,0],p=>clamp(.5+p[1]*.09,.5,1.05))}}
  return pbGeo(G)}
/* palmera datilera: tronco con cicatrices, falda de hojas secas y hojas pinnadas arqueadas en V */
function palmGeo(){const G=PB(),R=lcg(5),T=[];for(let i=0;i<=8;i++){const y=i*.9;T.push([[.012*y*y,y,0],(i===0?.34:.25-i*.006)+(i===8?.07:0)])}pbTube(G,T,7,8,2,W1);const top=[.012*51.8,7.25,0];
  const frond=(az,el,L,droop,sh,ci)=>{const S=UHQ?7:5,ca=Math.cos(az),sa=Math.sin(az);let r=0,y=0,a=el;const P=[];for(let k=0;k<=S;k++){P.push([top[0]+ca*r,top[1]+y,top[2]+sa*r,a]);r+=Math.cos(a)*L/S;y+=Math.sin(a)*L/S;a-=droop/S*(.5+k/S)}
    for(const s of [-1,1])for(let k=0;k<S;k++){const e=(q,w)=>{const nx=-Math.sin(q[3]),up=[ca*nx,Math.cos(q[3]),sa*nx],v=.42;return[q[0]-sa*s*w*.92-up[0]*w*v,q[1]-up[1]*w*v,q[2]+ca*s*w*.92-up[2]*w*v]};const w=.62,A=P[k],B=P[k+1],a0=A.slice(0,3),b0=B.slice(0,3),a1=e(A,w),b1=e(B,w),t0=k/S,t1=(k+1)/S,n=[-sa*s*.45,.85,ca*s*.45],q0=sh*(.72+.3*t0),q1=sh*(.72+.3*t1),c0=[q0,q0,q0],c1=[q1,q1,q1];
      pbTri(G,a0,b0,a1,[n,n,n],3,[0,t0],[0,t1],[1,t0],[c0,c1,c0]);pbTri(G,a1,b0,b1,[n,n,n],3,[1,t0],[0,t1],[1,t1],[c0,c1,c1])}};
  const N=UHQ?26:17;for(let i=0;i<N;i++){const t=i/N;frond(i*2.39996+R()*.3,1.15-t*1.45+R()*.12,2.7+R()*.6,1.05+t*.55+R()*.2,1.1-t*.38)}
  for(let i=0;i<(UHQ?9:5);i++)frond(i*.7+R()*.4,-.95-R()*.35,1.5+R()*.4,.5,.52);return pbGeo(G)}
/* coloca plantas; tono propio en cada ejemplar */
function plants(kind,list,tints){if(!list.length)return;const R=lcg(list.length+kind);const T=(tints||['#e6e8d6','#d2d9c0','#eadfc6','#c6d0b4','#d8d2be']).map(c=>new THREE.Color(c));const cols=list.map(()=>T[Math.floor(R()*T.length)].clone().multiplyScalar(.72+R()*.20));instanced(kind==='palm'?(plants.pg||(plants.pg=palmGeo())):(plants['g'+kind]||(plants['g'+kind]=plantGeo(kind))),leafMat(),list,cols,LEAFM.d)}

/* ---- árboles que se ven en la ortofoto: donde hay copas verdes oscuras fuera de calles y casas se planta un árbol o una mata ---- */
function orthoTrees(){if(!(ORTHO.complete&&ORTHO.naturalWidth>0))return{t:[],s:[],o:[],c:[]};const W=UHQ?ORTHO.naturalWidth:ORTHO.naturalWidth>>1,Hh=UHQ?ORTHO.naturalHeight:ORTHO.naturalHeight>>1,c=cvs(W,Hh),g=c.getContext('2d');g.drawImage(ORTHO,0,0,W,Hh);let p;try{p=g.getImageData(0,0,W,Hh).data}catch(e){return{t:[],s:[],o:[],c:[]}}
  const mw=TX.wmask.image,mc=cvs(W>>1,Hh>>1),mg=mc.getContext('2d');mg.drawImage(mw,0,0,W>>1,Hh>>1);const m=mg.getImageData(0,0,W>>1,Hh>>1).data,R=lcg(31),t=[],s=[],o=[],cy=[];const kx=WM/W,kz=HM/Hh,ST=UHQ?3:2,lim=UHQ?5200:HQ?2600:900;
  const cand=[];for(let y=4;y<Hh-4;y+=ST)for(let x=4;x<W-4;x+=ST){const i=(y*W+x)*4,q=((y>>1)*(W>>1)+(x>>1))*4;if(m[q+1]<200)continue;let r=0,gg=0,b=0;for(const k of [0,-4,4,-W*4,W*4]){r+=p[i+k];gg+=p[i+k+1];b+=p[i+k+2]}r/=5;gg/=5;b/=5;const l=(r+gg+b)/3;if(gg>r+5&&gg>b+4&&l<112)cand.push([x,y,l])}
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(R()*(i+1)),q=cand[i];cand[i]=cand[j];cand[j]=q}
  const occ=new Set();for(const [x,y,l] of cand){if(t.length+s.length+o.length+cy.length>=lim)break;const X=(x+R()*2-1)*kx,Z=(y+R()*2-1)*kz,k=Math.floor(X/4.2)+'_'+Math.floor(Z/4.2);if(occ.has(k)||blockedAt(X,Z,1.1)||!roadFree(X,Z,1.4))continue;occ.add(k);const Y=H(X,Z);if(Y<.6)continue;const v=R(),q=[X,Y-.05,Z,R()*TAU,.7+R()*.65];
    if(l<78){if(v<.52)t.push(q);else if(v<.66)o.push(q);else if(v<.74)cy.push(q);else s.push([X,Y,Z,q[3],1+R()*1.3])}else if(v<.30)t.push(q);else if(v<.44)o.push(q);else s.push([X,Y,Z,q[3],.8+R()*1.1])}
  return{t,s,o,c:cy}}

/* ---- hierba 3D alrededor de la cámara: una sola llamada de dibujo; cada mata se recoloca sola en la tarjeta gráfica ---- */
let GRASS=null;
function buildGrass(){if(!HQ||!renderer.capabilities.isWebGL2)return;const N=UHQ&&!IS_TOUCH?10500:IS_TOUCH?1500:4500,S=UHQ&&!IS_TOUCH?60:46;const P=[],C=[],Nn=[],R=lcg(8);
  for(let b=0;b<7;b++){const a=R()*TAU,x=(R()-.5)*.42,z=(R()-.5)*.42,h=.08+R()*.15,w=.0055+R()*.005,lx=Math.cos(a)*h*.55,lz=Math.sin(a)*h*.55,tx=-Math.sin(a)*w,tz=Math.cos(a)*w;const q=[[x-tx,0,z-tz,.35],[x+tx,0,z+tz,.35],[x+lx*.35+tx*.7,h*.62,z+lz*.35+tz*.7,.8],[x+lx*.35-tx*.7,h*.62,z+lz*.35-tz*.7,.8],[x+lx,h,z+lz,1.15]];for(const i of [0,1,2,0,2,3,3,2,4]){P.push(q[i][0],q[i][1],q[i][2]);C.push(q[i][3],q[i][3],q[i][3]);Nn.push(0,1,0)}}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));const O=[];for(let i=0;i<N;i++)O.push(R()*S,R()*S,R()*TAU,R());g.setAttribute('ofs',new THREE.InstancedBufferAttribute(new Float32Array(O),4));g.instanceCount=N;
  const ht=new THREE.DataTexture(TG.h,TG.nx,TG.nz,THREE.RedFormat,THREE.FloatType);ht.internalFormat='R32F';ht.minFilter=ht.magFilter=THREE.NearestFilter;ht.needsUpdate=true;const cu={value:new THREE.Vector3()};
  const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tH:{value:ht},tWM:{value:TX.wmask},tGr:{value:TX.ground},uC:cu,uVPw:UV.p});
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 ofs;uniform sampler2D tH,tWM,tGr;uniform vec3 uC;uniform vec4 uVPw;varying vec3 vGC;
float hAt(vec2 p){vec2 f=clamp(p/${GS.toFixed(1)},vec2(0.0),vec2(${(TG.nx-1.001).toFixed(3)},${(TG.nz-1.001).toFixed(3)}));ivec2 i=ivec2(floor(f));vec2 u=f-vec2(i);float a=texelFetch(tH,i,0).r,b=texelFetch(tH,i+ivec2(1,0),0).r,c=texelFetch(tH,i+ivec2(0,1),0).r,d=texelFetch(tH,i+ivec2(1,1),0).r;return u.x+u.y<=1.0?a+(b-a)*u.x+(c-a)*u.y:d+(c-d)*(1.0-u.x)+(b-d)*(1.0-u.y);}`)
     .replace('#include <begin_vertex>',`vec2 wp=uC.xz+mod(ofs.xy-uC.xz,${S.toFixed(1)})-${(S/2).toFixed(1)};vec2 wu=vec2(wp.x/${WM.toFixed(2)},1.0-wp.y/${HM.toFixed(2)});vec4 wm=texture2D(tWM,wu);vec3 gc=texture2D(tGr,wu).rgb;
 float gr=smoothstep(-.01,.05,gc.g-max(gc.r,gc.b)),y=hAt(wp),dd=length(wp-uC.xz);float k=step(.9,wm.g)*step(1.3,y)*step(ofs.w,mix(.16,1.0,gr))*smoothstep(${(S/2).toFixed(1)},${(S/2-12).toFixed(1)},dd)*(wu.x>0.0&&wu.x<1.0&&wu.y>0.0&&wu.y<1.0?1.0:0.0);
 float ca=cos(ofs.z),sa=sin(ofs.z);float hs=mix(1.25,.85,gr)*(.7+.8*fract(ofs.w*7.3));vec3 q=position*vec3(1.35,hs,1.35)*k;q.xz=mat2(ca,sa,-sa,ca)*q.xz;q.x+=sin(uVPw.w*2.1+wp.x*.7+wp.y*.5)*.10*position.y*k*2.0;
 vec3 transformed=vec3(wp.x,y-.02,wp.y)+q;vGC=mix(mix(vec3(.34,.27,.14),vec3(.24,.22,.10),fract(ofs.w*3.7)),mix(vec3(.085,.115,.030),vec3(.17,.18,.060),fract(ofs.w*5.1)),gr);`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGC;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vGC;').replace(/\( gl_FrontFacing \) \?/g,'( true ) ?')};
  m.customProgramCacheKey=()=>'hierba';const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.receiveShadow=true;scene.add(me);GRASS={me,cu,N}}
function grassTick(){if(!GRASS)return;GRASS.cu.value.copy(camera.position);GRASS.me.visible=!(typeof FB!=='undefined'&&FB.on)}
