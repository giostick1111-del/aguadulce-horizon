
/* ============ TEXTURAS PINTADAS A MANO (canvas) ============ */
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function noise(g,x,y,w,h,n,a,dark){for(let i=0;i<n;i++){g.fillStyle=(Math.random()<.5||dark)?`rgba(0,0,0,${a*Math.random()})`:`rgba(255,255,255,${a*Math.random()})`;g.fillRect(x+Math.random()*w,y+Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
function tex(c,rep){const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.encoding=THREE.sRGBEncoding;return t}
/* Atlas de fachadas: 4x8 casillas. Pared: casilla = 6 m x 3 m (una planta, dos huecos). Cubierta plana: 4 m x 4 m; teja: 3 m x 3 m. */
const CELL={APT:0,APT2:1,GLASS:2,HOUSEUP:3,METAL:4,SHOP:5,PORTAL:6,HOUSEDN:7,PLAIN:8,AZOTEA:9,TEJA:10,PLASTIC:11,SHOP2:12,GARAGE:13,BRICK:14,GRAVEL:15,
  APT3:16,APT4:17,BRICK2:18,HOUSEUP2:19,HOUSEDN2:20,SHOP3:21,SHOP4:22,PORTAL2:23,PLAIN2:24,OFFICE:25,STONE:26,AZOTEA2:27,TEJA2:28,GALERIA:29,GLASS2:30,CELOSIA:31};
/* tipo de interior que se ve tras el cristal: 0 vivienda, 1 local comercial, 2 oficina o portal */
const CTYPE={5:1,12:1,21:1,22:1,2:0,6:2,23:2,25:2};
const FQ={value:0};// 1 = relieve e interiores por píxel (PC con calidad alta); lo apaga autoQ si el equipo no puede
function atlasMat(map,webgl2){
  const m=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide}),FULL=webgl2&&HQ&&!IS_TOUCH;
  m.onBeforeCompile=sh=>{sh.uniforms.tDat={value:TX.dat};sh.uniforms.tSky=LK.uSky;sh.uniforms.uQ=FQ;sh.uniforms.tWM={value:TX.wmask||null};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 atl;varying vec4 vAtl;varying vec3 vWN;varying vec3 vWP;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\nvAtl=atl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWN=normal;vWP=(modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vAtl;varying vec3 vWN;varying vec3 vWP;uniform sampler2D tDat;uniform sampler2D tSky;uniform float uQ;
${VNOISE}${VSKYF}
#define CS vec2(.25,.125)
#define RH .30
vec2 aCell(vec2 u){return vAtl.xy+(fract(u)*.984+.008)*CS;}
${webgl2?'vec2 aGx,aGy;vec4 aS(sampler2D t,vec2 u){return textureGrad(t,aCell(u),aGx,aGy);}':'vec4 aS(sampler2D t,vec2 u){return texture2D(t,aCell(u));}'}
float aH(vec2 u){return aS(tDat,u).r;}
vec3 aN,aI,aT,aB;vec2 aM,aU;float aGl,aD,aSeed,aType;vec3 aDt;
/* habitación simulada detrás del cristal: se calcula dónde choca la mirada con suelo, techo, paredes y fondo */
vec3 aRoom(vec2 fu,float nt){vec3 S=aType<.5?vec3(3.0,3.0,3.8):aType<1.5?vec3(6.0,3.3,6.5):vec3(6.0,3.0,6.0);vec2 q=fu*aM;vec2 id=floor(q/S.xy);vec3 p=vec3(q-id*S.xy,0.0);
 float h1=h21(id+aSeed*vec2(.371,.913)),h2=h21(id*1.7+aSeed*.77+3.1);vec3 d=vec3(dot(aI,aT),dot(aI,aB),max(-dot(aI,aN),.05));d.xy+=vec2(1e-4);vec3 t=(max(sign(d),0.0)*S-p)/d;float k=min(t.x,min(t.y,t.z));vec3 h=p+d*k;
 vec3 wc=mix(vec3(.80,.74,.64),h2<.5?vec3(.72,.76,.74):vec3(.86,.82,.76),h1);vec3 c;
 if(t.y<=k+1e-4)c=d.y<0.0?(aType<.5?vec3(.42,.29,.19)*(.8+.4*h21(floor(vec2(h.x*7.0,h.z*.8)))):vec3(.60,.57,.52)):vec3(.88);
 else{vec2 w=t.z<=k+1e-4?vec2(h.x,h.y):vec2(h.z,h.y);c=wc;
  if(aType>.5&&aType<1.5){vec2 g=vec2(w.x/.17,w.y/.42);vec2 gi=floor(g),gf=fract(g);float r=h21(gi+aSeed);vec3 pc=r<.45?vec3(.78,.74,.66)*(.6+r):r<.7?vec3(.55,.36,.24):.5+.36*cos(6.283*(r*3.0+vec3(0.0,.33,.67)));c=mix(vec3(.55,.52,.48),mix(pc,vec3(.7),.25)*(.55+.45*gf.y),step(.12,gf.x)*step(gf.y,.35+.5*h21(gi+7.0))*step(w.y,2.4)*step(.25,w.y));if(gf.y>.94&&w.y<2.5)c=vec3(.8);}
  else if(t.z<=k+1e-4){float a=.5+h1*1.2;if(w.y<.85&&abs(w.x-a-.5)<.85)c=mix(vec3(.30,.26,.24),vec3(.42,.50,.55),h2);else if(abs(w.x-a-.4)<.42&&abs(w.y-1.65)<.28)c=mix(vec3(.55,.40,.28),vec3(.25,.38,.46),h1)*(.7+.5*vn(w*9.0));if(h2>.6&&abs(w.x-2.55)<.36&&w.y<2.1)c=vec3(.38,.25,.16);}}
 float dl=aType<.5?.10+.34*exp(-h.z*.75):aType<1.5?.52+.2*exp(-h.z*.4):.24+.25*exp(-h.z*.5);float on=aType<.5?step(.52,h1):aType<1.5?step(.12,h1):step(.35,h1);
 vec3 lamp=aType<.5?mix(vec3(1.05,.74,.42),vec3(1.0,.88,.66),h2):vec3(1.0,.96,.88);
 return c*mix(vec3(dl),mix(vec3(.05,.055,.09),lamp*(1.12-.10*h.z),on),nt);}`)
    .replace('#include <map_fragment>',`
 aI=normalize(vFW);aD=length(vFW);aN=normalize(vWN);if(dot(aI,aN)>0.0)aN=-aN;aSeed=floor(vAtl.z+.5);aType=floor(vAtl.w+.5);
 ${webgl2?'aGx=dFdx(vUv)*CS;aGy=dFdy(vUv)*CS;':''}aU=vUv;float fDir=1.0,fAmb=1.0;
 {vec3 p1=dFdx(vWP),p2=dFdy(vWP);vec2 a1=dFdx(vUv),a2=dFdy(vUv);float dt=a1.x*a2.y-a1.y*a2.x;float sg=dt<0.0?-1.0:1.0;vec3 tt=(p1*a2.y-p2*a1.y)*sg;
  if(abs(aN.y)<.5){aT=normalize(vec3(aN.z,0.0,-aN.x));if(dot(aT,tt)<0.0)aT=-aT;aB=vec3(0.0,1.0,0.0);aM=vec2(6.0,3.0);}
  else{aT=normalize(tt+vec3(1e-9,0.0,0.0));aB=normalize((p2*a1.x-p1*a2.x)*sg+vec3(0.0,0.0,1e-9));aM=abs(aN.y)>.99?vec2(4.0):vec2(3.0);}}
 ${FULL?`float nr=uQ*smoothstep(75.0,45.0,aD);
 if(nr>0.0){vec2 V=vec2(dot(aI,aT),dot(aI,aB))/max(-dot(aI,aN),.16)/aM;float d=0.0,s=0.0;const float ST=RH/9.0;for(int i=0;i<9;i++){s=(1.0-aH(vUv+V*d))*RH;if(d>=s)break;d+=ST;}
  float d0=max(d-ST,0.0),a=(1.0-aH(vUv+V*d0))*RH-d0,b=max(d-(1.0-aH(vUv+V*d))*RH,0.0);d=d0+ST*clamp(a/max(a+b,1e-4),0.0,1.0);aU=vUv+V*d*nr;}`:''}
 aDt=aS(tDat,aU).rgb;vec4 texelColor=mapTexelToLinear(aS(map,aU));diffuseColor*=texelColor;aGl=aDt.g;
 ${FULL?`if(nr>0.0){vec2 e=vec2(.018)/aM;float hx=aH(aU+vec2(e.x,0.0))-aH(aU-vec2(e.x,0.0)),hy=aH(aU+vec2(0.0,e.y))-aH(aU-vec2(0.0,e.y));vec3 n=normalize(aN-(aT*clamp(hx*5.0,-1.1,1.1)+aB*clamp(hy*5.0,-1.1,1.1))*nr);
  float c0=dot(aN,uVSun);fDir=clamp(max(dot(n,uVSun),0.0)/max(c0,.22),0.0,1.7);
  if(c0>.02){vec2 L=vec2(dot(uVSun,aT),dot(uVSun,aB))/max(c0,.16)/aM;float c=aDt.r*RH,o=0.0;for(int i=1;i<=6;i++){float t=float(i)*.036;o=max(o,smoothstep(.004,.035,aH(aU+L*t)*RH-c-t));}fDir*=1.0-o*nr*.92;}
  fAmb=mix(1.0,clamp(.50+aDt.r*.72+.35*n.y*.4,.4,1.12),nr);}else fAmb=1.0-.25*aGl;`:'fAmb=1.0-.18*step(.05,.62-aDt.r);'}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
 if(abs(aN.y)<.5){float st=vn(vWP.xz*.21+vWP.y*.13)*.6+vn(vec2(vWP.x+vWP.z,vWP.y*.35)*.9)*.4;diffuseColor.rgb*=mix(1.0,.84+.24*st,1.0-aGl);
  // persianas: cada ventana a su altura y cada edificio con su color
  if(aType<.5&&aGl>.02&&abs(vAtl.y-.75)>.01){vec2 w=floor(aU*vec2(2.0,1.0));float h=h21(w*1.31+aSeed*vec2(.17,.53)),bh=h<.24?0.0:h<.46?.24:h<.70?.45:h<.86?.72:1.05;float k=aGl*smoothstep(.02,-.02,aDt.b/max(aGl,.05)-bh);float s=fract(aSeed*.1373);
   vec3 bc=s<.30?vec3(.30,.17,.09):s<.55?vec3(.62,.53,.38):s<.78?vec3(.78,.77,.73):s<.9?vec3(.33,.35,.36):vec3(.13,.24,.17);float sl=fract(aU.y*aM.y/.055);float fd=smoothstep(60.0,18.0,aD);bc*=1.0-fd*.45*smoothstep(.72,1.0,sl)+fd*.10*smoothstep(.25,.0,sl);
   diffuseColor.rgb=mix(diffuseColor.rgb,bc,k);aGl*=1.0-smoothstep(.0,.6,k);}}
 else diffuseColor.rgb*=.86+.28*vn(vWP.xz*.12);
 {vec3 q=max(vColor,vec3(.02));diffuseColor.rgb*=pow(q,vec3(.75))*1.04;}`)
    .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert','reflectedLight.directDiffuse*=fDir;reflectedLight.indirectDiffuse*=fAmb;reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert')
    .replace('#include <fog_fragment>',`if(aGl>.01&&abs(aN.y)<.5){float nt=uVP.z;vec2 pn=floor(aU*vec2(8.0,2.0));vec3 n=normalize(aN+aT*(h21(pn+aSeed)-.5)*.05+aB*(h21(pn+aSeed+5.0)-.5)*.04);vec3 R=reflect(aI,n);float ry=R.y;R.y=abs(R.y)+.02;R=normalize(R);
  vec3 s=vSkyAt(tSky,R);float az=atan(R.z,R.x)*9.0;float sil=smoothstep(.02,-.02,ry-(.05+.20*h21(vec2(floor(az),aSeed)))*(1.0-smoothstep(10.0,40.0,vWP.y)*.7));s=mix(s,mix(vec3(.46,.42,.37)*(.8+.4*h21(vec2(floor(az),3.0))),vec3(.08,.07,.13),nt),sil*.8);
  vec3 c;${FULL?'float ir=uQ*smoothstep(150.0,110.0,aD);':'float ir=0.0;'}vec2 rid=floor(aU*vec2(2.0,1.0));float on=step(.52,h21(rid+aSeed*vec2(.371,.913)));vec3 av=mix(vec3(.13,.15,.17)*(aType>.5&&aType<1.5?1.8:1.0),mix(vec3(.05,.055,.09),vec3(.95,.72,.45),max(on,aType>.5?1.0:0.0)*.85),nt);c=av;
  ${FULL?`if(ir>0.0){c=mix(av,aRoom(aU,nt),ir);if(aType<.5){float cx=fract(aU.x*2.0),h=h21(rid+aSeed*.31+9.0);if(h>.35){float cu=smoothstep(.10+.14*h,.13+.14*h,abs(cx-.46));vec3 cc=vec3(.80,.77,.70)*(.72+.28*sin(aU.x*aM.x*46.0+sin(aU.y*9.0)));c=mix(c,cc*mix(vec3(.62),vec3(.10,.09,.13)+on*vec3(.75,.55,.34),nt),cu*.88*ir);}}}`:''}
  float f=.13+.80*pow(1.0-max(dot(-aI,n),0.0),4.0);c=mix(c,s,f*(1.0-.35*nt));c+=uVSunC*pow(max(dot(R,uVSun),0.0),120.0)*1.1*(1.0-nt);gl_FragColor.rgb=mix(gl_FragColor.rgb,c,aGl);}
 #include <fog_fragment>`)};
  m.customProgramCacheKey=()=>'fachada'+(webgl2?2:1)+(FULL?'F':'');m.extensions={derivatives:true};
  return m;
}
function tileTex(w,h,fn){const c=cvs(w,h),g=c.getContext('2d');fn(g,w,h);return tex(c,true)}
let TX={};
function makeTextures(){
  TX.asph=tileTex(512,512,(g,w,h)=>{g.fillStyle='#3a3c40';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=Math.random();g.fillStyle=v<.5?`rgba(0,0,0,${.05+Math.random()*.08})`:`rgba(255,255,255,${.03+Math.random()*.06})`;g.fillRect(Math.random()*w,Math.random()*h,1,1)}g.fillStyle='rgba(0,0,0,.025)';for(let i=0;i<10;i++){g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*60,12+Math.random()*30,Math.random()*3,0,TAU);g.fill()}g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;g.beginPath();g.moveTo(30,0);g.bezierCurveTo(60,80,20,140,70,256);g.stroke()});
  TX.walk=tileTex(128,128,(g,w,h)=>{g.fillStyle='#cfc9bc';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){g.fillStyle=`rgb(${200+Math.random()*16|0},${194+Math.random()*14|0},${180+Math.random()*12|0})`;g.fillRect(x+1,y+1,30,30);
    g.fillStyle='rgba(0,0,0,.06)';for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(x+5+i*7,y+5+j*7,2,0,TAU);g.fill()}}noise(g,0,0,w,h,300,.1)});
  TX.prom=tileTex(128,128,(g,w,h)=>{g.fillStyle='#c79a78';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=((y/16)%2)*16;x<w;x+=32){g.fillStyle=`rgba(${150+Math.random()*30|0},${90+Math.random()*20|0},${60},.55)`;g.fillRect(x+1,y+1,30,14)}noise(g,0,0,w,h,300,.12)});
  TX.pier=tileTex(128,128,(g,w,h)=>{g.fillStyle='#a8a398';g.fillRect(0,0,w,h);noise(g,0,0,w,h,900,.2);g.fillStyle='rgba(0,0,0,.15)';for(let y=0;y<h;y+=32)g.fillRect(0,y,w,2)});
  TX.dash=tileTex(8,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f4f4ee';g.fillRect(0,0,w,32)});
  TX.solid=tileTex(8,8,(g,w,h)=>{g.fillStyle='#f4f4ee';g.fillRect(0,0,w,h)});
  TX.zebra=tileTex(64,8,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f4f4ee';g.fillRect(0,0,32,h)});
  TX.flash=(()=>{const c=cvs(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.3,'rgba(255,200,80,.9)');gr.addColorStop(1,'rgba(255,120,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return tex(c)})();
  TX.puff=(()=>{const c=cvs(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return tex(c)})();
  TX.blob=(()=>{const c=cvs(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return tex(c)})();
}
/* ============ AYUDAS DE GEOMETRÍA ============ */
const MC={};function M(c){return MC[c]||(MC[c]=new THREE.MeshLambertMaterial({color:c}))}
function mesh(geo,c,x,y,z,o){const m=new THREE.Mesh(geo,typeof c==='object'?c:M(c));m.position.set(x||0,y||0,z||0);if(o){if(o.sx)m.scale.x=o.sx;if(o.sy)m.scale.y=o.sy;if(o.sz)m.scale.z=o.sz;if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz}if(HQ){m.castShadow=true}return m}
const GCACHE={};
function boxG(w,h,d){const k='b'+w+'_'+h+'_'+d;return GCACHE[k]||(GCACHE[k]=new THREE.BoxGeometry(w,h,d))}
function cylG(rt,rb,h,s){const k='c'+rt+'_'+rb+'_'+h+'_'+s;return GCACHE[k]||(GCACHE[k]=new THREE.CylinderGeometry(rt,rb,h,s||10))}
function sphG(r,a,b){const k='s'+r+'_'+a+'_'+b;return GCACHE[k]||(GCACHE[k]=new THREE.SphereGeometry(r,a||10,b||8))}
/* une varias piezas con color por vértice en una sola geometría */
function mergeParts(parts){const P=[],N=[],C=[];const m=new THREE.Matrix4(),e=new THREE.Euler(0,0,0,'YXZ'),q=new THREE.Quaternion(),col=new THREE.Color();
  for(const pt of parts){const [geo,x,y,z,rx,ry,rz,sx,sy,sz,c]=pt;const g=geo.index?geo.toNonIndexed():geo.clone();
    m.compose(new THREE.Vector3(x||0,y||0,z||0),q.setFromEuler(e.set(rx||0,ry||0,rz||0,'YXZ')),new THREE.Vector3(sx||1,sy||1,sz||1));g.applyMatrix4(m);
    const pa=g.attributes.position.array,na=g.attributes.normal.array;col.set(c);for(let i=0;i<pa.length;i++){P.push(pa[i]);N.push(na[i])}for(let i=0;i<pa.length/3;i++)C.push(col.r,col.g,col.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
const DECO=[];
function instanced(geo,mat,list,colors,depth){if(!list.length)return null;if(colors&&!depth)mat=mat.clone();const CS=192,cells=new Map();
  list.forEach((t,i)=>{const k=Math.floor(t[2]/CS)*1000+Math.floor(t[0]/CS);let c=cells.get(k);if(!c){c={l:[],c:[],x:(Math.floor(t[0]/CS)+.5)*CS,z:(Math.floor(t[2]/CS)+.5)*CS};cells.set(k,c)}c.l.push(t);if(colors)c.c.push(colors[i])});
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3();
  for(const c of cells.values()){const im=new THREE.InstancedMesh(geo,mat,c.l.length);
    c.l.forEach((t,i)=>{q.setFromEuler(e.set(t[7]||0,t[3]||0,0,'YXZ'));s.set(t[4]||1,t[5]||t[4]||1,t[6]||t[4]||1);m.compose(v.set(t[0],t[1],t[2]),q,s);im.setMatrixAt(i,m);if(colors)im.setColorAt(i,c.c[i])});
    im.frustumCulled=false;if(depth)im.customDepthMaterial=depth;if(HQ){im.castShadow=true;im.receiveShadow=true}scene.add(im);DECO.push({im,x:c.x,z:c.z,y:0,cs:im.castShadow})}
  return true}
/* piezas pequeñas de los coches (botones, tornillería, molduras) que a esa distancia ocupan menos de unos píxeles: no se dibujan.
   Cada coche tiene unas 100 piezas; con esto los lejanos se quedan en 10-15. Se usa la capa y no «visible» para no pisar lo que ocultan otras partes del juego */
const cy0=()=>camera.position.y;
function carLOD(cx,cy,cz){if(typeof ME==='undefined'||!ME)return;const f=c=>{if(!c||!c.m||!c.m.visible)return;const m=c.m;let l=m.userData.lod;if(!l){l=[];m.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.userData.lr||o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);if(r<.2)o.castShadow=false;l.push([o,r])});m.userData.lod=l;m.userData.lk=-1}
    const full=c===ME&&(camMode===2||!started),d=Math.hypot(c.x-cx,(c.y||0)+.8-cy,c.z-cz),lim=full?0:d*.0055,k=full?0:Math.max(1,Math.round(Math.log(Math.max(1,d))*8));if(k===m.userData.lk)return;m.userData.lk=k;for(const [o,r] of l)o.layers.mask=r<lim?0:1};
  f(ME);for(const c of OTHER)if(c!==ME)f(c)}
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sph=new THREE.Sphere(new THREE.Vector3(),140);
function cullDeco(){_pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cx=camera.position.x,cz=camera.position.z;
  carLOD(cx,cy0(),cz);for(const d of DECO){const dx=d.x-cx,dz=d.z-cz,dd=Math.sqrt(dx*dx+dz*dz);if(d.cs)d.im.castShadow=dd<235;if(dd>(HQ?360:260)){d.im.visible=false;continue}if(dd<150){d.im.visible=true;continue}_sph.center.set(d.x,5,d.z);d.im.visible=_fr.intersectsSphere(_sph)}}
/* une varias geometrías simples en una (para objetos instanciados de varias piezas) */
function mergeG(gs){const P=[],N=[];for(let g of gs){if(g.index)g=g.toNonIndexed();g.computeVertexNormals();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return o}
