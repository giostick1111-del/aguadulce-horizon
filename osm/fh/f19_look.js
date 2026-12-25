
/* ============ AMBIENTE «VICE»: cielo con nubes volumétricas, bruma con luz de sol, mar con oleaje y espuma,
   cristales que reflejan el atardecer, noche de neón y posproceso (resplandor, rayos de sol, color de cine) ============
   Cuatro ambientes: 'atardecer' (por defecto), 'dia', 'noche' y 'clasico' (los gráficos de siempre, intactos).
   La geometría y los materiales son los mismos: solo cambian la luz, el cielo y unos pocos uniformes compartidos. */
const LOOKS={
  atardecer:{n:'🌅 ATARDECER',sd:[-.78,.33,.53],sun:0xffab62,si:1.75,hs:0xb4a2dc,hg:0x9a6a58,hi:.66,exp:1.1,fog:[.80,.60,.62],fsun:[1,.74,.42],near:230,far:735,aer:.00062,
    zen:[.16,.24,.50],mid:[.62,.44,.62],hor:[.98,.66,.46],anti:[.62,.46,.62],cl:[1,.72,.52],cd:[.42,.32,.48],cov:.50,ms:[.33,.27,.42],disc:1,
    sea:[.03,.13,.22],shal:[.16,.46,.48],foam:[1,.88,.80],env:1,night:0,wet:.34,bloom:.46,rays:.24,sat:1.13,shT:[.96,.95,1.10],hiT:[1.05,1.0,.93]},
  dia:{n:'🌴 DÍA',sd:[-.46,.72,.52],sun:0xfff0d2,si:1.62,hs:0xbfe0ff,hg:0xa8977c,hi:.66,exp:1.1,fog:[.72,.85,.93],fsun:[.96,.95,.88],near:260,far:738,aer:.00042,
    zen:[.10,.34,.72],mid:[.30,.60,.90],hor:[.76,.89,.96],anti:[.70,.84,.94],cl:[1,1,.98],cd:[.62,.70,.80],cov:.47,ms:[.40,.48,.58],disc:1,
    sea:[.02,.22,.36],shal:[.16,.66,.68],foam:[1,1,1],env:1,night:0,wet:.12,bloom:.32,rays:.18,sat:1.16,shT:[.95,.99,1.06],hiT:[1.03,1.01,.96]},
  noche:{n:'🌃 NOCHE',sd:[-.55,.62,.42],sun:0x8fa8ff,si:.26,hs:0x5a62b0,hg:0x4a3350,hi:.25,exp:1.12,fog:[.17,.12,.25],fsun:[.22,.18,.34],near:150,far:735,aer:.0009,
    zen:[.025,.03,.09],mid:[.08,.06,.18],hor:[.36,.17,.34],anti:[.30,.15,.32],cl:[.30,.20,.36],cd:[.07,.06,.14],cov:.42,ms:[.06,.05,.12],disc:.35,
    sea:[.01,.03,.08],shal:[.03,.10,.16],foam:[.45,.42,.60],env:2.2,night:1,wet:.62,bloom:1.05,rays:0,sat:1.15,shT:[.94,.93,1.12],hiT:[1.03,1,1]},
  clasico:{n:'CLÁSICO',classic:true}};
/* uniformes compartidos por TODOS los materiales: objetos planos (three.js clona vectores y texturas, pero estos los pasa por referencia) */
const UV={sun:{value:{x:0,y:1,z:0}},sunC:{value:{x:1,y:1,z:1}},p:{value:{x:0,y:0,z:0,w:0}},hl:{value:{x:0,y:-999,z:0,w:0}},hd:{value:{x:0,y:0,z:1}}};
const LK={k:'clasico',L:null,sky:null,skyMat:null,oldSky:null,sea:null,oldSea:null,hemi:null,spr:null,env0:null,signs:null,lampG:null,uSky:{value:null},uWet:{value:0},fogC:null};
{const C=THREE.ShaderChunk;
  C.fog_pars_vertex='#ifdef USE_FOG\n varying float fogDepth;\n varying vec3 vFW;\n#endif';
  C.fog_vertex='#ifdef USE_FOG\n fogDepth=-mvPosition.z;\n vFW=(vec4(mvPosition.xyz,0.0)*viewMatrix).xyz;\n#endif';
  C.fog_pars_fragment=`#ifdef USE_FOG
 uniform vec3 fogColor;varying float fogDepth;varying vec3 vFW;
 #ifdef FOG_EXP2
 uniform float fogDensity;
 #else
 uniform float fogNear;uniform float fogFar;
 #endif
 uniform vec3 uVSun;uniform vec3 uVSunC;uniform vec4 uVP;uniform vec4 uVHl;uniform vec3 uVHd;
 vec3 viceHaze(vec3 d){float s=max(dot(d,uVSun),0.0);return mix(fogColor,uVSunC,min(1.0,pow(s,5.0)*.62+pow(s,40.0)*.18));}
#endif`;
  C.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
 float fogFactor=1.0-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
 #else
 float fogFactor=smoothstep(fogNear,fogFar,fogDepth);
 #endif
 if(uVP.x>0.5){
  float vD=length(vFW);vec3 vd=vFW/max(vD,.001);
  if(uVHl.w>0.0){vec3 q=cameraPosition+vFW-uVHl.xyz;float l=length(q);float c=dot(q/max(l,.01),uVHd);float k=smoothstep(.86,.97,c)*uVHl.w/(1.0+l*l*.0035)*smoothstep(75.0,30.0,l)*smoothstep(.8,2.6,l);gl_FragColor.rgb+=(gl_FragColor.rgb*2.6+vec3(.05,.047,.04))*k;}
  float hy=max(0.0,cameraPosition.y+vFW.y*.5);
  float aer=1.0-exp(-vD*uVP.y*exp(-hy*.0045));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,viceHaze(vd),max(fogFactor,aer));
 }else gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`;
  for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u&&u.fogColor){u.uVSun=UV.sun;u.uVSunC=UV.sunC;u.uVP=UV.p;u.uVHl=UV.hl;u.uVHd=UV.hd}}}
const VNOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;
const VSKYF=`vec3 vSkyAt(sampler2D t,vec3 d){return texture2D(t,vec2(atan(d.z,-d.x)*.15915494+(d.z<0.0?1.0:0.0),1.0-acos(clamp(d.y,-1.0,1.0))*.31830989),-1.0).rgb;}
`;
/* ---- cielo: se calcula una sola vez por ambiente en una textura panorámica (coste cero al jugar) ---- */
const SKYFS=`precision highp float;varying vec2 vUv;uniform vec3 sun,fogC,sunC,zen,midC,hor,anti,cl,cd,ms;uniform float cov,night,disc;
${VNOISE}
float fbm(vec2 p){float a=.5,s=0.0;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<7;i++){s+=a*vn(p);p=m*p;a*=.5;}return s;}
float dens(vec2 p){float w=fbm(p*.5+7.3);float d=fbm(p+w*1.4);return smoothstep(1.0-cov,1.0-cov+.30,d*.62+w*.52);}
float ridge(float u,float s,float f){float a=0.0,k=.5,q=f;for(int i=0;i<6;i++){float n=1.0-abs(vn(vec2(u*q,s))*2.0-1.0);a+=k*n;q*=2.07;k*=.48;}return a;}
float win(float u,float a,float b){float t=(u-a)/(b-a);return (t<=0.0||t>=1.0)?0.0:smoothstep(0.0,.28,t)*smoothstep(1.0,.72,t)*(.7+.3*sin(t*3.14159));}
vec3 haze(vec3 d){float s=max(dot(d,sun),0.0);return mix(fogC,sunC,min(1.0,pow(s,5.0)*.62+pow(s,40.0)*.18));}
void main(){float ph=vUv.x*6.2831853,th=(1.0-vUv.y)*3.14159265;vec3 d=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
 float e=max(d.y,0.0),s=max(dot(d,sun),0.0);vec2 sh=normalize(sun.xz),dh=normalize(d.xz+1e-5);float az=dot(sh,dh)*.5+.5;
 vec3 hz=mix(anti,hor,smoothstep(.15,1.0,az));
 vec3 c=mix(hz,midC,smoothstep(0.0,.30,e));c=mix(c,zen,smoothstep(.16,.85,e));
 c=mix(haze(d),c,smoothstep(0.0,.12,e));
 c+=sunC*(pow(s,8.0)*.12+pow(s,60.0)*.14+pow(s,260.0)*.25)*(1.0-night*.8);
 if(night>.5&&d.y>0.0){vec2 g=vec2(ph*90.0*sin(th),th*90.0);vec2 id=floor(g);float r=h21(id);if(r>.965){vec2 o=vec2(h21(id+3.1),h21(id+7.7))*.6+.2;c+=vec3(.9,.92,1.0)*smoothstep(.16,.0,length(fract(g)-o))*(.35+.65*h21(id+1.3))*smoothstep(.06,.4,e);}}
 // disco solar (o luna)
 float dc=smoothstep(.99955-.0002*night,.99975,dot(d,sun));c=mix(c,mix(vec3(1.0,.97,.86),vec3(.93,.94,1.0),night),dc);
 c+=sunC*pow(s,1400.0)*.6*disc;
 // cirros altos
 if(d.y>.01){vec2 p=d.xz/(d.y+.18);float ci=smoothstep(.52,.95,fbm(vec2(p.x*1.1+p.y*.5,p.y*3.2-p.x*1.2)+31.0))*.42*smoothstep(.04,.3,e);c=mix(c,mix(cl,vec3(1.0),.25),ci*(.35+.65*az));
 // cúmulos: densidad e iluminación por diferencia hacia el sol
 vec2 q=d.xz/(d.y+.11)*1.25;float D=dens(q);if(D>.001){vec2 l=normalize(sun.xz)*.16;float a=dens(q+l),b=dens(q+l*2.4);float li=clamp(1.0-(a*.62+b*.45),0.0,1.0);li=pow(li,.8);float edge=pow(1.0-D,2.0);
  vec3 k=mix(cd,cl,clamp(li*.95+edge*.5,0.0,1.0));k+=sunC*pow(s,6.0)*edge*.28*(1.0-night);k=mix(k,hz,smoothstep(.30,.02,e)*.55);c=mix(c,k,D*smoothstep(.015,.12,e)*.96);}}
 // sierras: tres planos con cresta fractal y laderas con luz (Gádor al norte)
 float u=vUv.x,el=(vUv.y-.5)*1024.0;for(int i=0;i<3;i++){float f=float(i);float h=(win(u,.48,1.02)*(118.0-34.0*f)+win(u+1.0,.94,1.12)*30.0+win(u,.94,1.12)*30.0+win(u,.38,.56)*24.0);
  float r=h*(.42+.75*ridge(u,3.7+f*9.1,16.0+f*9.0));if(h>.5&&el<r){float t=el/max(r,1.0);float g=fbm(vec2(u*210.0+f*11.0+el*.06,el*.17+f*5.0)+fbm(vec2(u*90.0,el*.07))*1.6);float li=.76+.36*(g-.5);vec3 m=ms*li*(1.0-.10*f);m=mix(m,m*sunC*1.7,smoothstep(.45,.75,g)*t*.35*(1.0-night));
   float hf=(1.0-smoothstep(0.0,.95,t))*.62+.34-.10*f;c=mix(m,haze(d),clamp(hf,0.0,1.0));}}
 c=mix(haze(d),c,smoothstep(-.004,.03,d.y));
 if(d.y<0.0)c=haze(normalize(vec3(d.x,0.0,d.z)));
 c+=(h21(gl_FragCoord.xy)-.5)/220.0;gl_FragColor=vec4(clamp(c,0.0,1.0),1.0);}`;
const _c3=a=>new THREE.Vector3(a[0],a[1],a[2]);
function fsQuad(fs,uni){const s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),m=new THREE.ShaderMaterial({uniforms:uni,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);return{s,cam,m,u:uni,draw(rt){const o=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate,nu=renderer.shadowMap.needsUpdate;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(rt);renderer.render(s,cam);renderer.setRenderTarget(o);renderer.shadowMap.autoUpdate=au;renderer.shadowMap.needsUpdate=nu}}}
function bakeSky(L){const W=UHQ?4096:HQ?2048:1024;if(!LK.sky){LK.sky=new THREE.WebGLRenderTarget(W,W/2,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,depthBuffer:false});
    LK.bk=fsQuad(SKYFS,{sun:{value:new THREE.Vector3()},fogC:{value:null},sunC:{value:null},zen:{value:null},midC:{value:null},hor:{value:null},anti:{value:null},cl:{value:null},cd:{value:null},ms:{value:null},cov:{value:.5},night:{value:0},disc:{value:1}})}
  const u=LK.bk.u;u.sun.value.copy(_c3(L.sd)).normalize();for(const [a,b] of [['fogC','fog'],['sunC','fsun'],['zen','zen'],['midC','mid'],['hor','hor'],['anti','anti'],['cl','cl'],['cd','cd'],['ms','ms']])u[a].value=_c3(L[b]);u.cov.value=L.cov;u.night.value=L.night;u.disc.value=L.disc;LK.bk.draw(LK.sky);LK.uSky.value=LK.sky.texture}
/* mapa de entorno: el mismo cielo más un foco intenso donde está el sol (brillos en pintura y cromados) */
function bakeEnv(L){const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,blending:THREE.NoBlending,uniforms:{t:LK.uSky,sun:{value:_c3(L.sd).normalize()},c:{value:_c3(L.fsun)},k:{value:L.env},n:{value:L.night}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D t;uniform vec3 sun,c;uniform float k,n;varying vec3 d;${VSKYF}
void main(){vec3 q=normalize(d);vec3 s=pow(vSkyAt(t,q),vec3(2.2))*(.62-n*.12)*k;s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,.42);float a=max(dot(q,sun),0.0);s+=c*c*(pow(a,220.0)*9.0+pow(a,24.0)*.5)*(1.0-n*.9);
 if(q.y<0.0)s=mix(s*.6,vec3(.10,.09,.10)*(1.0-n*.8),smoothstep(0.0,-.25,q.y));gl_FragColor=linearToOutputTexel(vec4(s,1.0));}`,toneMapped:false});
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,24),m));const o=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;const t=pm.fromScene(es,.004).texture;renderer.toneMapping=o;pm.dispose();return t}
/* ---- mar: oleaje, transparencia según la profundidad real, espuma en la orilla, reflejo del cielo y camino de sol ---- */
function waveNormals(){const N=256,h=new Float32Array(N*N),R=lcg(4242);const W=[];for(let i=0;i<46;i++){const kx=Math.round((R()-.5)*26),ky=Math.round((R()-.5)*26);if(!kx&&!ky)continue;const k=Math.hypot(kx,ky);W.push([kx,ky,R()*TAU,1/Math.pow(k,1.05)])}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(const w of W)v+=w[3]*Math.sin((w[0]*x+w[1]*y)/N*TAU+w[2]);h[y*N+x]=v}
  const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],b=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x],k=(y*N+x)*4;d[k]=clamp(128+a*150,0,255);d[k+1]=clamp(128+b*150,0,255);d[k+2]=clamp(128+h[y*N+x]*34,0,255);d[k+3]=255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
function depthTex(){const n=TG.nx,m=TG.nz,d=new Uint8Array(n*m*4);for(let i=0;i<n*m;i++){const v=clamp((TG.h[i]+8)/10*255,0,255);d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}const t=new THREE.DataTexture(d,n,m,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
function buildViceSea(){const F=scene.fog;const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,extensions:{derivatives:true},
    uniforms:{tSky:LK.uSky,tN:{value:waveNormals()},tH:{value:depthTex()},map:{value:new THREE.Vector2((TG.nx)*GS,(TG.nz)*GS)},t:{value:0},deep:{value:new THREE.Vector3()},shal:{value:new THREE.Vector3()},foam:{value:new THREE.Vector3()},
      fogColor:{value:F.color},fogNear:{value:F.near},fogFar:{value:F.far},uVSun:UV.sun,uVSunC:UV.sunC,uVP:UV.p,uVHl:UV.hl,uVHd:UV.hd,nk:{value:0}},fog:false,defines:{USE_FOG:''},
    vertexShader:'varying vec3 vW;varying float fogDepth;varying vec3 vFW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vec4 mvPosition=viewMatrix*w;fogDepth=-mvPosition.z;vFW=w.xyz-cameraPosition;gl_Position=projectionMatrix*mvPosition;}',
    fragmentShader:`uniform sampler2D tSky,tN,tH;uniform vec2 map;uniform float t,nk;uniform vec3 deep,shal,foam;varying vec3 vW;
${VSKYF}
#include <fog_pars_fragment>
void main(){float D=length(vFW);vec3 V=vFW/max(D,.001);vec2 p=vW.xz;
 vec4 a=texture2D(tN,p/23.0+vec2(t*.012,t*.021)),b=texture2D(tN,p/7.3+vec2(-t*.041,t*.026)),c=texture2D(tN,p/61.0+vec2(t*.006,-t*.009));
 vec2 g=((a.xy-.5)*.85+(b.xy-.5)*.55*smoothstep(160.0,10.0,D)+(c.xy-.5)*.9)*mix(1.0,.42,smoothstep(20.0,420.0,D));
 vec3 N=normalize(vec3(-g.x*.62,1.0,-g.y*.62));
 vec2 uv=(p+.5*map/map)/map;float h=(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0)?-7.0:texture2D(tH,uv).r*10.0-8.0;float dp=max(0.0,-h);
 vec3 R=reflect(V,N);R.y=abs(R.y)*.92+.03;R=normalize(R);vec3 sk=vSkyAt(tSky,R);
 float F=.025+.975*pow(1.0-max(dot(N,-V),0.0),5.0);F=min(F,.86);
 float k=1.0-exp(-dp*.42);vec3 w=mix(shal,deep,smoothstep(0.0,1.0,k));w+=shal*max(0.0,(a.z-.5)*.5+(c.z-.5)*.35);
 vec3 col=mix(w,sk,F);
 float s=max(dot(R,uVSun),0.0);float sp=pow(s,420.0)*1.6+pow(s,60.0)*.22;col+=uVSunC*sp*(1.0-nk*.45);
 // espuma: orla que va y viene en la orilla y crestas sueltas
 float sw=sin(t*.75+(a.z+c.z)*5.0+dp*3.2)*.5+.5;float fo=smoothstep(1.05,.05,dp)*smoothstep(.40,.62,b.z*.6+a.z*.4+sw*.22);fo+=smoothstep(.70,.86,a.z*.55+c.z*.5)*.30*smoothstep(260.0,40.0,D);
 col=mix(col,foam*(.80+.2*b.z),clamp(fo,0.0,.88)*(1.0-nk*.5));
 gl_FragColor=vec4(col,clamp(mix(.40,.985,k)+F+fo,0.0,1.0));
 #include <fog_fragment>
}`});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),m);o.rotation.x=-Math.PI/2;o.position.set(WM/2,0,HM/2);o.renderOrder=1;o.updateMatrixWorld(true);o.matrixAutoUpdate=false;o.visible=false;scene.add(o);LK.sea=o;return o}
/* ---- noche: halos de las farolas y charcos de luz en el suelo ---- */
function glowTex(){const c=cvs(128,128),g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,255,255,.62)');q.addColorStop(.4,'rgba(255,255,255,.16)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)}
function buildLampGlow(){const A=(window.__lampsArr||[]).map(l=>[l[0],l[1],l[2],l[3],6.25,1.25]).concat(GLAMPS),g=new THREE.Group();LK.lampG=g;g.visible=false;if(!A.length){scene.add(g);return}const T=glowTex(),CS=240,cell=new Map();
  for(const l of A){const k=Math.floor(l[2]/CS)*1000+Math.floor(l[0]/CS);(cell.get(k)||cell.set(k,[]).get(k)).push(l)}
  const pm=new THREE.PointsMaterial({map:T,size:5.5,color:0xffc884,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:true});
  const dm=new THREE.MeshBasicMaterial({map:T,color:0xffb860,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8});
  for(const L of cell.values()){const P=[],Q=[],U=[],I=[];for(const l of L){const s=Math.sin(l[3]),c=Math.cos(l[3]),x=l[0]+s*l[5],z=l[2]+c*l[5];P.push(x,l[1]+l[4],z);const cx=l[0]+s*l[5]*2,cz=l[2]+c*l[5]*2,r=l[4]*1.45,b=Q.length/3,n=4;
      for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const px=cx+(i/n*2-1)*r,pz=cz+(j/n*2-1)*r;Q.push(px,H(px,pz)+.22,pz);U.push(i/n,j/n)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}}
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.add(new THREE.Points(pg,pm));
    const qg=new THREE.BufferGeometry();qg.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));qg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));qg.setIndex(I);const d=new THREE.Mesh(qg,dm);d.renderOrder=9;g.add(d)}
  g.traverse(o=>{o.updateMatrixWorld(true);o.matrixAutoUpdate=false});scene.add(g)}
/* ---- cambiar de ambiente (en directo, sin recargar) ---- */
function lookKey(){const k=S.set&&S.set.look;return LOOKS[k]?k:'atardecer'}
function sunBasis(x,y,z){_sd.set(x,y,z).normalize();_sr.crossVectors(new THREE.Vector3(0,1,0),_sd).normalize();_su.crossVectors(_sd,_sr).normalize()}
function swapEnv(t){const o=envMap;if(o===t)return;envMap=t;const f=m=>{if(m&&m.envMap!==undefined&&m.envMap===o){m.envMap=t}};scene.traverse(q=>{if(Array.isArray(q.material))q.material.forEach(f);else f(q.material)});for(const k in MATS)f(MATS[k])}
function setLook(k){if(!LOOKS[k])k='atardecer';const L=LOOKS[k];LK.k=k;LK.L=L;
  if(!LK.hemi){scene.traverse(o=>{if(o.isHemisphereLight)LK.hemi=o});LK.env0=envMap;LK.oldMap=skyMesh.material;LK.signs=[];
    const seen=new Set();scene.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&m.emissiveMap&&!seen.has(m)){seen.add(m);LK.signs.push([m,m.emissiveIntensity])}});
    scene.traverse(o=>{if(o.isMesh&&o.material===seaMat)LK.oldSea=o});buildViceSea();buildLampGlow();
    LK.skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{t:LK.uSky},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`uniform sampler2D t;varying vec3 d;${VSKYF}void main(){gl_FragColor=vec4(vSkyAt(t,normalize(d)),1.0);}`})}
  const cl=!!L.classic,F=scene.fog;
  if(cl){sunBasis(-160,240,140);sun.color.setHex(0xffe8c8);sun.intensity=1.32;LK.hemi.color.setHex(0xe3f0ff);LK.hemi.groundColor.setHex(0x9a8466);LK.hemi.intensity=.6;renderer.toneMappingExposure=1.15;
    F.color.setHex(0xcfe0ea);F.near=HQ?170:120;F.far=HQ?700:500;UV.p.value.x=0;UV.p.value.z=0;UV.hl.value.w=0;skyMesh.material=LK.oldMap;skyMesh.children.forEach(o=>o.visible=true);LK.sea.visible=false;if(LK.oldSea)LK.oldSea.visible=true;LK.lampG.visible=false;swapEnv(LK.env0);LK.uWet.value=0;POST.on=false}
  else{const s=_c3(L.sd).normalize();sunBasis(s.x,s.y,s.z);Object.assign(UV.sun.value,{x:s.x,y:s.y,z:s.z});Object.assign(UV.sunC.value,{x:L.fsun[0],y:L.fsun[1],z:L.fsun[2]});
    sun.color.setHex(L.sun);sun.intensity=L.si;LK.hemi.color.setHex(L.hs);LK.hemi.groundColor.setHex(L.hg);LK.hemi.intensity=L.hi;renderer.toneMappingExposure=L.exp;
    const fk=UHQ?1:HQ?.8:.64;F.color.setRGB(...L.fog);F.near=L.near*fk;F.far=L.far*fk;UV.p.value.x=1;UV.p.value.y=L.aer;UV.p.value.z=L.night;
    bakeSky(L);skyMesh.material=LK.skyMat;skyMesh.children.forEach(o=>o.visible=false);
    try{if(!L._env)L._env=bakeEnv(L);swapEnv(L._env)}catch(e){console.warn('env map',e)}
    const u=LK.sea.material.uniforms;u.deep.value.set(...L.sea);u.shal.value.set(...L.shal);u.foam.value.set(...L.foam);u.fogNear.value=F.near;u.fogFar.value=F.far;u.nk.value=L.night;LK.sea.visible=true;if(LK.oldSea)LK.oldSea.visible=false;
    LK.lampG.visible=!!L.night;LK.uWet.value=L.wet;postInit();if(aq.stage<1)POST.on=!!POST.sc}
  renderer.setClearColor(F.color);for(const [m,b] of LK.signs)m.emissiveIntensity=L.night?b*2.4:cl?b:b*.8;
  if(ME)sunFollow(ME.x,ME.y,ME.z);if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true}
/* cada fotograma: olas y faros del coche del jugador */
function lookTick(dt){if(!LK.L||LK.L.classic)return;UV.p.value.w=time;LK.sea.material.uniforms.t.value=time;const h=UV.hl.value;
  if(LK.L.night&&ME&&!(typeof FB!=='undefined'&&FB.on)){const s=Math.sin(ME.yaw),c=Math.cos(ME.yaw);h.x=ME.x+s*(CARS[ME.t].L*.5-.4);h.y=ME.y+.75;h.z=ME.z+c*(CARS[ME.t].L*.5-.4);h.w=1;const d=UV.hd.value,p=-.085;d.x=s*.996;d.y=p;d.z=c*.996}else h.w=0}
/* ---- reflejos del cielo en fachadas y asfalto (mismo material de siempre + unas líneas al final) ---- */
function viceAtlas(sh){sh.uniforms.tSky=LK.uSky;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWN;varying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWN=normal;vWP=(modelMatrix*vec4(position,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWN;varying vec3 vWP;uniform sampler2D tSky;float vGl=0.0;float vLm=0.0;float vCo=1.0;\n'+VNOISE+VSKYF)
    .replace('diffuseColor*=texelColor;',`diffuseColor*=texelColor;
 if(uVP.x>0.5){vec3 q=sqrt(max(texelColor.rgb,0.0));vLm=dot(q,vec3(.33));vCo=smoothstep(-.07,-.02,q.b-q.r);vGl=smoothstep(.02,.07,q.b-q.r)*smoothstep(.86,.62,vLm);
  // paredes: manchas suaves de sol y tiempo, para que no parezcan de plástico
  float st=vn(vWP.xz*.21+vWP.y*.13)*.6+vn(vec2(vWP.x+vWP.z,vWP.y*.35)*.9)*.4;diffuseColor.rgb*=mix(1.0,.86+.22*st,1.0-vGl);}`)
    .replace('#include <fog_fragment>',`if(uVP.x>0.5&&abs(vWN.y)<.5){vec3 I=normalize(vFW),n=normalize(vWN);if(dot(I,n)>0.0)n=-n;vec3 R=reflect(I,n);R.y=abs(R.y)+.01;R=normalize(R);
  float f=.20+.70*pow(1.0-max(dot(-I,n),0.0),3.0);float dk=smoothstep(.62,.2,vLm)*vCo;float gl=max(vGl,dk*.55);
  vec3 s=vSkyAt(tSky,R);float g=pow(max(dot(R,uVSun),0.0),90.0);gl_FragColor.rgb=mix(gl_FragColor.rgb,s,gl*f*(1.0-uVP.z*.55))+uVSunC*g*gl*.9*(1.0-uVP.z);
  if(uVP.z>0.5){vec2 c=floor(vUv*vec2(2.0,1.0));float r=h21(c+floor(vWP.xz*.021)*7.13+floor(vWN.xz*4.0)*3.7);float on=step(.52,r);vec3 w=r>.93?vec3(.45,.65,1.0):r>.86?vec3(1.0,.42,.62):mix(vec3(1.0,.62,.28),vec3(1.0,.84,.56),fract(r*17.0));float k=max(vGl,smoothstep(.44,.16,vLm)*vCo);gl_FragColor.rgb+=w*k*on*(.42+.5*fract(r*31.0));}}
 #include <fog_fragment>`)}
{const o=atlasMat;atlasMat=function(map,w2){const m=o(map,w2),b=m.onBeforeCompile;m.onBeforeCompile=sh=>{b(sh);viceAtlas(sh)};m.customProgramCacheKey=()=>'atlasV'+(w2?2:1);return m}}
/* asfalto: brillo rasante que recoge el cielo, con zonas más pulidas por las ruedas */
function viceRoad(m,k){m.onBeforeCompile=sh=>{sh.uniforms.tSky=LK.uSky;sh.uniforms.uWet=LK.uWet;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSky;uniform float uWet;\n'+VNOISE+VSKYF)
    .replace('#include <fog_fragment>',`if(uVP.x>0.5){vec3 I=normalize(vFW);vec2 w=(cameraPosition+vFW).xz;float a=vn(w*.35)*.55+vn(w*1.7)*.3+vn(w*9.0)*.15;gl_FragColor.rgb=gl_FragColor.rgb*(1.12+.26*a)+vec3(.012,.011,.016);
  float gr=pow(1.0-abs(I.y),4.0);vec3 n=normalize(vec3((vn(w*2.3)-.5)*.10,1.0,(vn(w*2.3+9.0)-.5)*.10));vec3 R=reflect(I,n);R.y=abs(R.y)+.02;R=normalize(R);float p=smoothstep(.30,.72,a);
  vec3 s=vSkyAt(tSky,R);gl_FragColor.rgb=mix(gl_FragColor.rgb,s,gr*uWet*${k.toFixed(2)}*(.35+.9*p));gl_FragColor.rgb+=uVSunC*pow(max(dot(R,uVSun),0.0),26.0)*uWet*.8*gr*(1.0-uVP.z);}
 #include <fog_fragment>`)};m.customProgramCacheKey=()=>'vroad'+k;return m}
/* ---- posproceso propio (solo calidad ALTA): resplandor, rayos de sol, desenfoque de velocidad y color ---- */
function postInit(){if(POST.sc||!UHQ||IS_TOUCH||window.__nr||!renderer.capabilities.isWebGL2)return;try{
    const P=(w,h)=>new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});POST.sc=new THREE.WebGLMultisampleRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});POST.sc.samples=4;POST.sc.texture.encoding=THREE.sRGBEncoding;
    POST.b=[P(4,4),P(4,4),P(4,4),P(4,4)];POST.r=P(4,4);
    POST.fB=fsQuad('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px*vec2(1.,1.)).rgb;c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.86,1.0,m),1.0);}',{t:{value:null},px:{value:new THREE.Vector2()}});
    POST.fG=fsQuad('varying vec2 vUv;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.3162;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.0);}',{t:{value:null},d:{value:new THREE.Vector2()}});
    POST.fR=fsQuad('varying vec2 vUv;uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-vUv)/22.0;vec2 u=vUv;vec3 c=vec3(0.0);float w=1.0;for(int i=0;i<20;i++){u+=d;c+=texture2D(t,clamp(u,0.0,1.0)).rgb*w;w*=.93;}gl_FragColor=vec4(c/11.0,1.0);}',{t:{value:null},s:{value:new THREE.Vector2()}});
    POST.fC=fsQuad(`varying vec2 vUv;uniform sampler2D t,b0,b1,r;uniform float bl,ry,sat,sp,gt;uniform vec3 sh,hi;
void main(){vec2 c=vUv-.5;float d2=dot(c,c);vec3 k;float m=sp*smoothstep(.05,.42,d2);
 if(m>.004){k=vec3(0.0);for(int i=0;i<7;i++){k+=texture2D(t,.5+c*(1.0-m*.075*float(i)/6.0)).rgb;}k/=7.0;}else k=texture2D(t,vUv).rgb;
 vec3 B=texture2D(b0,vUv).rgb*.55+texture2D(b1,vUv).rgb*.75;k=1.0-(1.0-min(k,1.0))*(1.0-min(B*bl,1.0));k+=texture2D(r,vUv).rgb*ry;
 float l=dot(k,vec3(.299,.587,.114));k=mix(vec3(l),k,sat);k*=mix(sh,hi,smoothstep(.08,.75,l));k=clamp(k,0.0,1.0);k=mix(k,k*k*(3.0-2.0*k),.18);
 k*=1.0-d2*.42;k+=(fract(sin(dot(vUv+gt,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(k,1.0);}`,{t:{value:null},b0:{value:null},b1:{value:null},r:{value:null},bl:{value:.6},ry:{value:0},sat:{value:1.1},sp:{value:0},gt:{value:0},sh:{value:new THREE.Vector3()},hi:{value:new THREE.Vector3()}});
  }catch(e){console.warn('post',e);POST.sc=null}}
function postRender(){const v=renderer.getDrawingBufferSize(new THREE.Vector2()),w=v.x,h=v.y,L=LK.L;if(POST.w!==w||POST.h!==h){POST.w=w;POST.h=h;POST.sc.setSize(w,h);const q=[w>>2,h>>2],e=[w>>3,h>>3];POST.b[0].setSize(...q);POST.b[1].setSize(...q);POST.b[2].setSize(...e);POST.b[3].setSize(...e);POST.r.setSize(...q)}
  renderer.setRenderTarget(POST.sc);renderer.render(scene,camera);renderer.setRenderTarget(null);const inf={calls:renderer.info.render.calls,tr:renderer.info.render.triangles};
  const [a,b,c,d]=POST.b;POST.fB.u.t.value=POST.sc.texture;POST.fB.u.px.value.set(1/w,1/h);POST.fB.draw(a);
  const bl=(s,o,x,y)=>{POST.fG.u.t.value=s.texture;POST.fG.u.d.value.set(x/o.width,y/o.height);POST.fG.draw(o)};bl(a,b,1,0);bl(b,a,0,1);bl(a,c,1.3,0);bl(c,d,0,1.3);bl(d,c,2.6,0);bl(c,d,0,2.6);
  // rayos: solo si el sol está delante de la cámara
  let ry=0;if(L.rays){const s=new THREE.Vector3(UV.sun.value.x,UV.sun.value.y,UV.sun.value.z).multiplyScalar(300).add(camera.position),f=camera.getWorldDirection(new THREE.Vector3());const dt=f.dot(_sd);if(dt>.15){s.project(camera);const o=Math.max(Math.abs(s.x),Math.abs(s.y));ry=L.rays*clamp((1.7-o)/.8,0,1)*clamp((dt-.15)*3,0,1);if(ry>.01){POST.fR.u.t.value=a.texture;POST.fR.u.s.value.set(s.x*.5+.5,s.y*.5+.5);POST.fR.draw(POST.r)}}}
  const u=POST.fC.u;u.t.value=POST.sc.texture;u.b0.value=a.texture;u.b1.value=d.texture;u.r.value=POST.r.texture;u.bl.value=L.bloom;u.ry.value=ry;u.sat.value=L.sat;u.sh.value.set(...L.shT);u.hi.value.set(...L.hiT);u.gt.value=(time*7)%1;
  const v2=ME&&started&&!FOOT.on?Math.hypot(ME.vx,ME.vz):0;u.sp.value=clamp((v2-22)/45,0,1)*(camMode===2?.4:1);POST.fC.draw(null);renderer.info.render.calls=inf.calls;renderer.info.render.triangles=inf.tr}
