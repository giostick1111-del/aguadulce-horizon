
/* ============ TERRENO REAL (alturas EU-DEM 25 m, rejilla cada 40 m) ============ */
let DEM=null;const TG={};
function loadDEM(){const D=window.AG_DEM,b=atob(D.b64),n=D.NX*D.NZ,v=new Float32Array(n);for(let i=0;i<n;i++){let q=b.charCodeAt(i*2)|(b.charCodeAt(i*2+1)<<8);if(q>32767)q-=65536;v[i]=q===-32768?NaN:q/10}DEM={NX:D.NX,NZ:D.NZ,SP:D.SP,v}}
function demAt(x,z){const g=DEM,fx=clamp(x/g.SP,0,g.NX-1.001),fz=clamp(z/g.SP,0,g.NZ-1.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j;
  const at=(a,b)=>{const q=g.v[b*g.NX+a];return isNaN(q)?-3:q};return at(i,j)*(1-u)*(1-w)+at(i+1,j)*u*(1-w)+at(i,j+1)*(1-u)*w+at(i+1,j+1)*u*w}
const GS=UHQ?6:HQ?9:12;
function buildTerrainGrid(){const nx=Math.ceil(WM/GS)+1,nz=Math.ceil(HM/GS)+1,h=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=Math.min(i*GS,WM-.01),z=Math.min(j*GS,HM-.01);h[j*nx+i]=isSea(x,z)?-2.6:Math.max(.35,demAt(x,z))}
  // suavizado ligero (solo tierra)
  for(let pass=0;pass<3;pass++){const o=h.slice();for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const k=j*nx+i;if(o[k]<0)continue;let s=0,c=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=o[k+b*nx+a];if(q>=0){s+=q;c++}}h[k]=s/c}}
  Object.assign(TG,{nx,nz,h})}
function H(x,z){if(PMASK&&pmAt(x,z)===1)return PDECK;const fx=clamp(x/GS,0,TG.nx-1.001),fz=clamp(z/GS,0,TG.nz-1.001),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j,n=TG.nx,h=TG.h;
  // misma partición en triángulos que la malla del suelo
  const a=h[j*n+i],b=h[j*n+i+1],c=h[(j+1)*n+i],d=h[(j+1)*n+i+1];return u+w<=1?a+(b-a)*u+(c-a)*w:d+(c-d)*(1-u)+(b-d)*(1-w)}

/* las calles que se tocan (mismo nodo de OSM; también una vía consigo misma si vuelve a pasar por su propio nodo: anillos, «piruletas») tienen que llegar a la misma altura: cada perfil se calculaba por separado y en los cruces
   y en las bocas de los antiguos túneles quedaban escalones de 3-8 m. Se busca la altura común en cada extremo y se reparte la corrección
   en rampa suave (hasta 80 m) a lo largo de la calle. Las calles de más categoría pesan más; un extremo que cae en mitad de otra calle se
   ajusta a ella. */
function junctionFix(CR){const C=8,G=new Map(),key=(x,z)=>Math.floor(z/C)*100000+Math.floor(x/C),W=[8,6,5,4,3,2,1.5,1];
  CR.forEach((r,ri)=>{const P=r.dp,N=P.length/2;for(let j=0;j<N;j++){const k=key(P[j*2],P[j*2+1]);let b=G.get(k);if(!b)G.set(k,b=[]);b.push(ri,j)}});
  // los extremos que tocan un puente o una rampa no se mueven (el tablero ya está calculado con esa altura)
  const PIN=[];for(const st of STR.list){const P=st.P,n=P.length/2;PIN.push(P[0],P[1],P[n*2-2],P[n*2-1])}const pinned=(x,z)=>{for(let t=0;t<PIN.length;t+=2)if(Math.abs(PIN[t]-x)<1.5&&Math.abs(PIN[t+1]-z)<1.5)return true;return false};
  const ends=[];CR.forEach((r,ri)=>{const P=r.dp,N=P.length/2;for(const e of [0,N-1]){const x=P[e*2],z=P[e*2+1],M=[];if(pinned(x,z)){r._pin=r._pin||[];r._pin.push(e);continue}const gx=Math.floor(x/C),gz=Math.floor(z/C);
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const B=G.get((gz+b)*100000+gx+a);if(!B)continue;for(let t=0;t<B.length;t+=2){const qi=B[t],j=B[t+1];if(qi===ri&&Math.abs(j-e)<6)continue;const Q=CR[qi].dp;if(Math.hypot(Q[j*2]-x,Q[j*2+1]-z)<1)M.push(qi,j)}}
    if(M.length)ends.push({ri,e,M})}});
  let maxd=0;for(let it=0;it<5;it++){const D=CR.map(()=>[0,0]);
    for(const E of ends){const r=CR[E.ri],N=r.dp.length/2;let mid=null,ms=0,mw=0,s=r.cy[E.e]*W[r[0]],w=W[r[0]];const pw=(q,j)=>q._pin&&q._pin.includes(j)?1e4:W[q[0]];
      for(let t=0;t<E.M.length;t+=2){const q=CR[E.M[t]],j=E.M[t+1],Nq=q.dp.length/2;if(j>0&&j<Nq-1){if(mid===null||q[0]<mid){mid=q[0];ms=0;mw=0}if(q[0]===mid){ms+=q.cy[j];mw++}}else{s+=q.cy[j]*pw(q,j);w+=pw(q,j)}}
      const tgt=mid!==null?ms/mw:s/w;D[E.ri][E.e===0?0:1]=tgt-r.cy[E.e]}
    CR.forEach((r,ri)=>{const [d0,d1]=D[ri];if(!d0&&!d1)return;const P=r.dp,N=P.length/2,cum=new Float32Array(N);for(let i=1;i<N;i++)cum[i]=cum[i-1]+Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);const L=cum[N-1]||1,F=Math.min(80,L);
      const cy=Float32Array.from(r.cy);for(let i=0;i<N;i++){const a=Math.max(0,1-cum[i]/F),b=Math.max(0,1-(L-cum[i])/F);cy[i]+=d0*(F<L?a:1-cum[i]/L)+d1*(F<L?b:cum[i]/L)}
      if(r._lim)for(let i=0;i<N;i++)cy[i]=Math.min(cy[i],r._lim(i));r.cy=cy;maxd=Math.max(maxd,Math.abs(d0),Math.abs(d1))})}
  console.log('env juntas',ends.length,'max',maxd.toFixed(2));return ends.length}
/* las calles reales son planas de lado a lado: se adapta el terreno a su perfil longitudinal suavizado */
function conformTerrain(){strPrep();const CR=[];const n=TG.nx,m=TG.nz,h=TG.h,acc=new Float32Array(n*m),wsum=new Float32Array(n*m),mx=new Float32Array(n*m),cap=new Float32Array(n*m).fill(1e9),flo=new Float32Array(n*m).fill(-1e9),pc=new Uint8Array(n*m).fill(99),capc=new Uint8Array(n*m).fill(99);const bd=new Float32Array(n*m).fill(1e9);
  for(const r of WD.roads){const cls=r[0];if(cls>7||cls===8||cls===10)continue;if(r[4]===1||r[4]===3||r[4]===4)continue;let P=[];for(let i=5;i<r.length;i+=2)P.push(r[i]*K,r[i+1]*K);P=densify(P,4);const N=P.length/2;if(N<2)continue;
    const hw=r[1]*K/2+(cls===0?5:cls<=5?2.6:.5);const raw=new Float32Array(N);for(let i=0;i<N;i++)raw[i]=H(P[i*2],P[i*2+1]);// antiguo túnel: la vía va en trinchera, en línea recta entre las dos bocas (sin subir y bajar el cerro)
    if(r.wasT){const a=raw[0],b=raw[N-1];for(let i=0;i<N;i++)raw[i]=Math.min(raw[i],a+(b-a)*i/(N-1))}
    const UND=r.under||[];const lim=i=>{let m=1e9;for(const u of UND)m=Math.min(m,u.y+Math.max(0,Math.hypot(P[i*2]-u.x,P[i*2+1]-u.z)-10)*.075);return m};if(UND.length)for(let i=0;i<N;i++)raw[i]=Math.min(raw[i],lim(i));
    // vía cerrada (glorieta, anillo): el suavizado da la vuelta; si no, el principio y el final (mismo nodo) quedaban a alturas distintas
    // y salía un escalón de hasta 2,4 m en el punto donde se cierra el anillo (junctionFix no compara una vía consigo misma)
    const LP=N>4&&Math.hypot(P[0]-P[N*2-2],P[1]-P[N*2-1])<.5?N-1:0;
    let cy=raw;const NP=cls<=3?6:2;for(let pass=0;pass<NP;pass++){const o=new Float32Array(N);for(let i=0;i<N;i++){let s=0,c=0;for(let k=-9;k<=9;k++){let q=i+k;if(LP)q=((q%LP)+LP)%LP;else if(q<0||q>=N)continue;const w=10-Math.abs(k);s+=cy[q]*w;c+=w}o[i]=s/c}if(LP)o[N-1]=o[0];cy=o}if(UND.length)for(let i=0;i<N;i++)cy[i]=Math.min(cy[i],lim(i));r.cy=cy;r.dp=P;r._hw=hw;r._lim=UND.length?lim:null;r._pin=null;CR.push(r)}
  junctionFix(CR);
  for(const r of CR){const cls=r[0],P=r.dp,N=P.length/2,hw=r._hw,cy=r.cy,pinA=!!(r._pin&&r._pin.includes(0)),pinB=!!(r._pin&&r._pin.includes(N-1)),hwc=r[1]*K/2+1;
    const R=hw+7;for(let i=0;i<N-1;i++){const ax=P[i*2],az=P[i*2+1],bx=P[i*2+2],bz=P[i*2+3];const x0=Math.max(0,Math.floor((Math.min(ax,bx)-R)/GS)),x1=Math.min(n-1,Math.ceil((Math.max(ax,bx)+R)/GS)),z0=Math.max(0,Math.floor((Math.min(az,bz)-R)/GS)),z1=Math.min(m-1,Math.ceil((Math.max(az,bz)+R)/GS));
      const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;
      for(let gz=z0;gz<=z1;gz++)for(let gx=x0;gx<=x1;gx++){const k=gz*n+gx;if(h[k]<0)continue;const x=gx*GS,z=gz*GS;let t=((x-ax)*dx+(z-az)*dz)/L2;
        // un extremo que apoya en un puente no se prolonga más allá del estribo (debajo del tablero pasa otra vía)
        if((t<0&&i===0&&pinA)||(t>1&&i===N-2&&pinB))continue;const cap0=(t<0&&i===0)||(t>1&&i===N-2);t=t<0?0:t>1?1:t;const d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d>R)continue;
        const w=d<=hw?1:1-(d-hw)/(R-hw);const ww=w*w*(3-2*w);const ty=cy[i]+(cy[i+1]-cy[i])*t;
        // jerarquía: donde dos vías se cruzan a distinto nivel manda la más importante (autovía > avenida > calle);
        // pero la calzada de cualquier calle manda sobre el talud (margen) de otra: así una calle paralela a una autovía no queda en su talud (el talud de las autovías sí manda; no cuentan como calzada el remate más allá del final de una calle ni las antiguas trincheras)
        const pr=(d<=hw&&!r.wasT&&!cap0)||cls===0?cls:cls+10;
        if(pr<pc[k]&&ww>.5&&wsum[k]>0&&Math.abs(acc[k]/wsum[k]-ty)>2.5){acc[k]=0;wsum[k]=0;mx[k]=0}
        if(pr>pc[k]&&wsum[k]>0&&Math.abs(acc[k]/wsum[k]-ty)>2.5)continue;
        if(ww>.5&&pr<pc[k])pc[k]=pr;
        if(ww>(mx[k]||0))mx[k]=ww;acc[k]+=ty*ww;wsum[k]+=ww;
        // plataforma: a igual categoría y alturas muy distintas (vía paralela más baja) manda la vía cuyo eje está más cerca
        const cp=d<=hwc?cls:cls+10;// (y la calzada de una calle manda sobre la acera/arcén de otra)
        if(cls<=3&&d<=hw+GS*.5){if(cp<capc[k]){if(capc[k]<99&&Math.abs(cap[k]-(ty-.2))>2.5){cap[k]=ty-.2;flo[k]=ty-.25}capc[k]=cp;bd[k]=d}
          else if(cp>capc[k]&&Math.abs(cap[k]-(ty-.2))>2.5)continue;
          else if(cp===capc[k]&&Math.abs(cap[k]-(ty-.2))>2.5){if(d<bd[k]){cap[k]=ty-.2;flo[k]=ty-.25;bd[k]=d}continue}else if(d<bd[k])bd[k]=d;if(ty-.2<cap[k])cap[k]=ty-.2;if(ty-.25>flo[k])flo[k]=ty-.25}}}}
  for(let k=0;k<n*m;k++)if(wsum[k]>0){const a=mx[k];h[k]=h[k]*(1-a)+(acc[k]/wsum[k])*a}
  // el terreno nunca asoma por encima de la plataforma de las carreteras principales
  if(!window.__nocap)for(let k=0;k<n*m;k++){if(h[k]>cap[k])h[k]=cap[k];if(flo[k]>-1e8&&h[k]<flo[k]&&h[k]>-1)h[k]=Math.min(flo[k],cap[k])}
  if(!window.__nofit)fitRoadGrid(CR,cap)}
/* ajuste de la rejilla del suelo (6 m) al perfil de las calzadas principales (cls 0-3). Al mezclar en cada nodo el perfil de vías cercanas
   a distinta altura (p. ej. una calle de ladera a 7-10 m de otra 3 m más alta, costa este), el terreno físico a lo largo del eje de la de
   abajo quedaba con ondas y escalones de ~1 m entre nodos (el coche daba golpes y el borde del asfalto salía en dientes de sierra).
   Ahora se muestrea cada eje cada 1,5 m (y a ±60 % de la semianchura) y se corrigen los nodos del triángulo que lo contiene por mínimos
   cuadrados (Jacobi, 10 pasadas) solo donde el suelo se sale de la franja [perfil-0,55 ; perfil-0,2]: lo que ya está bien no se toca.
   Cada nodo se mueve como mucho 2 m y nunca por encima del tope de plataforma (cap) */
function fitRoadGrid(CR,cap){const n=TG.nx,m=TG.nz,h=TG.h,h0=h.slice(),S=[];
  for(const r of CR){if(r[0]>3)continue;const P=r.dp,N=P.length/2,cy=r.cy,hw=r[1]*K/2;
    for(let i=0;i<N-1;i++){const ax=P[i*2],az=P[i*2+1],bx=P[i*2+2],bz=P[i*2+3],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;const nx=-(bz-az)/L,nz=(bx-ax)/L,ns=Math.ceil(L/1.5);
      for(let s=0;s<ns;s++){const t=s/ns,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=cy[i]+(cy[i+1]-cy[i])*t;for(const o of [0,-.6*hw,.6*hw]){const px=x+nx*o,pz=z+nz*o;if(PMASK&&pmAt(px,pz)===1)continue;S.push(px,pz,y)}}}}
  const num=new Float32Array(n*m),den=new Float32Array(n*m),V=[0,0,0],W=[0,0,0];let moved=0,e0=0,e1=0;
  const tri=(x,z)=>{const fx=x/GS,fz=z/GS,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=n-1||j>=m-1)return false;const u=fx-i,w=fz-j;
    if(u+w<=1){V[0]=j*n+i;W[0]=1-u-w;V[1]=j*n+i+1;W[1]=u;V[2]=(j+1)*n+i;W[2]=w}else{V[0]=(j+1)*n+i+1;W[0]=u+w-1;V[1]=(j+1)*n+i;W[1]=1-u;V[2]=j*n+i+1;W[2]=1-w}return true};
  const err=(x,z,y)=>{let g=0;for(let q=0;q<3;q++)g+=h[V[q]]*W[q];return g>y-.2?g-(y-.2):g<y-.55?g-(y-.55):0};
  for(let it=0;it<10;it++){num.fill(0);den.fill(0);let tot=0;
    for(let s=0;s<S.length;s+=3){if(!tri(S[s],S[s+1]))continue;let bad=false;for(let q=0;q<3;q++)if(h0[V[q]]<0)bad=true;if(bad)continue;const e=err(S[s],S[s+1],S[s+2]);tot+=Math.abs(e);if(!e)continue;
      for(let q=0;q<3;q++){num[V[q]]+=W[q]*e;den[V[q]]+=W[q]*W[q]}}
    if(it===0)e0=tot;e1=tot;
    for(let k=0;k<n*m;k++)if(den[k]>1e-3){let v=h[k]-.7*num[k]/Math.max(den[k],.25);v=clamp(v,h0[k]-2,h0[k]+2);if(v>cap[k])v=Math.min(h[k],cap[k]);h[k]=v}}
  for(let k=0;k<n*m;k++)if(Math.abs(h[k]-h0[k])>.05)moved++;
  console.log('env ajuste rejilla',JSON.stringify({muestras:S.length/3,nodos:moved,err0:Math.round(e0),err1:Math.round(e1)}))}
function Hn(x,z){const e=1.5;const hx=H(x+e,z)-H(x-e,z),hz=H(x,z+e)-H(x,z-e);const v=new THREE.Vector3(-hx,2*e,-hz);return v.normalize()}

/* ============ ESCENA, CIELO CON SIERRA DE GÁDOR, MAR ============ */
let renderer,scene,camera,sun,envMap,skyMesh,seaMat;
function paintSky(){const c=cvs(2048,1024),g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#2a6fc4');gr.addColorStop(.32,'#5b9be0');gr.addColorStop(.47,'#bcd9ef');gr.addColorStop(.5,'#dfe9ee');gr.addColorStop(.52,'#a9a08a');gr.addColorStop(1,'#6e6656');g.fillStyle=gr;g.fillRect(0,0,2048,1024);
  // nubes suaves
  // (la textura da la vuelta a la cúpula: lo que se sale por un lado se dibuja también por el otro, si no queda una costura vertical recta en el cielo)
  for(let i=0;i<70;i++){const x0=Math.random()*2048,y=120+Math.random()*330,r=30+Math.random()*90;for(const x of [x0-2048,x0,x0+2048]){if(x+r*2.2<0||x-r*2.2>2048)continue;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.ellipse(x,y,r*2.2,r*.55,0,0,TAU);g.fill()}}
  // sierras: Gádor al norte (u≈0.75), lomas al este/oeste; al sur el mar
  const ridge=(u0,u1,hmax,col,seed)=>{const R=lcg(seed),pts=[];let y=0;
    for(let x=u0*2048;x<=u1*2048;x+=6){const t=(x/2048-u0)/(u1-u0),env=Math.sin(t*Math.PI)**.7;y+=(R()-.5)*14;y=clamp(y,-hmax*.35,hmax*.35);pts.push(x,512-env*(hmax+y))}
    g.fillStyle=col;for(const o of (u1>1?[0,-2048]:u0<0?[0,2048]:[0])){g.beginPath();g.moveTo(u0*2048+o,512);for(let k=0;k<pts.length;k+=2)g.lineTo(pts[k]+o,pts[k+1]);g.lineTo(u1*2048+o,515);g.closePath();g.fill()}};
  ridge(.5,1.0,150,'rgba(140,155,175,.85)',3);ridge(.55,.98,110,'rgba(118,128,140,.92)',7);ridge(.6,.92,70,'rgba(120,112,95,.95)',11);ridge(.38,.56,40,'rgba(130,140,150,.7)',13);ridge(.94,1.1,45,'rgba(130,140,150,.7)',17);
  g.fillStyle='rgba(223,233,238,.5)';g.fillRect(0,500,2048,14);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
/* la sombra del sol sigue al jugador «encajada» en la rejilla de texels del mapa de sombras:
   así los bordes no tiemblan ni reptan al moverse (lo que daba las sombras raras en los edificios) */
const _sd=new THREE.Vector3(-160,240,140).normalize(),_sr=new THREE.Vector3(),_su=new THREE.Vector3();_sr.crossVectors(new THREE.Vector3(0,1,0),_sd).normalize();_su.crossVectors(_sd,_sr).normalize();
function sunFollow(x,y,z){if(!HQ||!sun)return;const tx=180/sun.shadow.mapSize.x;const a=x*_sr.x+y*_sr.y+z*_sr.z,b=x*_su.x+y*_su.y+z*_su.z,c=x*_sd.x+y*_sd.y+z*_sd.z;
  const A=Math.round(a/tx)*tx,B=Math.round(b/tx)*tx;const px=_sr.x*A+_su.x*B+_sd.x*c,py=_sr.y*A+_su.y*B+_sd.y*c,pz=_sr.z*A+_su.z*B+_sd.z*c;
  sun.target.position.set(px,py,pz);sun.position.set(px+_sd.x*330,py+_sd.y*330,pz+_sd.z*330)}
let PRMAX=1;
function initScene(){
  renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:HQ,powerPreference:'high-performance'});PRMAX=Math.min(devicePixelRatio||1,HEAVY?1.5:IS_TOUCH?1:1.2);renderer.setPixelRatio(PRMAX*drsStart());
  renderer.setClearColor(0xcfe0ea);renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  if(HQ){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap}
  scene=new THREE.Scene();const FOG=0xcfe0ea;scene.fog=new THREE.Fog(FOG,HQ?170:120,HQ?700:500);
  const skyT=paintSky();skyMesh=new THREE.Mesh(new THREE.SphereGeometry(360,48,24),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide,fog:false,depthWrite:false}));skyMesh.renderOrder=-10;skyMesh.userData.dyn=1;scene.add(skyMesh);
  // mapa de entorno para la pintura de los coches
  try{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:skyT,side:THREE.BackSide})));envMap=pm.fromScene(es,.02).texture;pm.dispose()}catch(e){envMap=null}
  camera=new THREE.PerspectiveCamera(62,1,0.45,UHQ?740:HQ?600:480);
  scene.add(new THREE.HemisphereLight(0xe3f0ff,0x9a8466,0.6));
  sun=new THREE.DirectionalLight(0xffe8c8,1.32);sun.position.set(-160,240,140);scene.add(sun);sun.target.userData.dyn=1;scene.add(sun.target);
  if(HQ){sun.castShadow=true;sun.shadow.mapSize.set(...(k=>[k,k])(HEAVY?Math.min(4096,renderer.capabilities.maxTextureSize):IS_TOUCH?1024:2048));const c=sun.shadow.camera;c.left=-90;c.right=90;c.top=90;c.bottom=-90;c.near=10;c.far=700;c.updateProjectionMatrix();sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.09}
  // sol visible
  const sc=cvs(128,128),sg=sc.getContext('2d'),q=sg.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(.15,'rgba(255,250,220,.95)');q.addColorStop(.4,'rgba(255,230,170,.25)');q.addColorStop(1,'rgba(255,220,150,0)');sg.fillStyle=q;sg.fillRect(0,0,128,128);
  const sunS=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(sc),fog:false,depthWrite:false,blending:THREE.AdditiveBlending}));sunS.scale.set(140,140,1);skyMesh.add(sunS);sunS.position.set(-160,240,140).normalize().multiplyScalar(HQ?600:430);
  addEventListener('resize',resize);resize()}
function resize(){if(aq.s)renderer.setPixelRatio(PRMAX*aq.s);const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
/* registro de capas planas apoyadas en el terreno (asfalto, aceras, parques, medianas…) y teselas del suelo */
const OVL=[],GTILES=[];
function buildGround(){
  const gt=TX.ground=paintGround(),n=TG.nx,m=TG.nz,mat=groundMat(gt);
  // terreno en baldosas para que solo se dibuje lo que se ve
  const TS=40;for(let tj=0;tj<m-1;tj+=TS)for(let ti=0;ti<n-1;ti+=TS){const w=Math.min(TS,n-1-ti)+1,h=Math.min(TS,m-1-tj)+1,P=new Float32Array(w*h*3),U=new Float32Array(w*h*2);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const gi=ti+i,gj=tj+j,k=j*w+i,x=Math.min(gi*GS,WM),z=Math.min(gj*GS,HM);P[k*3]=x;P[k*3+1]=TG.h[gj*n+gi];P[k*3+2]=z;U[k*2]=x/WM;U[k*2+1]=1-z/HM}
    const I=new Uint32Array((w-1)*(h-1)*6);let o=0;for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;I[o++]=a;I[o++]=c;I[o++]=b;I[o++]=b;I[o++]=c;I[o++]=d}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));g.computeVertexNormals();g.computeBoundingSphere();
    const gm=new THREE.Mesh(g,mat);gm.receiveShadow=HQ;scene.add(gm);GTILES.push({g,ti,tj,w,h})}
  // borde del mapa: el terreno se prolonga 700 m hacia fuera a la altura del borde (antes se cortaba en un acantilado y el mar lo cubría todo)
  {const AP=new THREE.MeshLambertMaterial({color:0xb8a98a});const P=[],I=[];const ring=[];for(let i=0;i<n;i++)ring.push([i,0,0,-1]);for(let j=0;j<m;j++)ring.push([n-1,j,1,0]);for(let i=n-1;i>=0;i--)ring.push([i,m-1,0,1]);for(let j=m-1;j>=0;j--)ring.push([0,j,-1,0]);
    for(let k=0;k<ring.length;k++){const [i,j,dx,dz]=ring[k];const x=Math.min(i*GS,WM),z=Math.min(j*GS,HM),y=TG.h[j*n+i],yi=TG.h[clamp(j-dz,0,m-1)*n+clamp(i-dx,0,n-1)],land=!isSea(Math.min(x,WM-1)-dx*GS,Math.min(z,HM-1)-dz*GS)&&yi>-.5;const yo=land?Math.max(.6,Math.min(y,yi)*.5):y-3;P.push(x,y-.05,z,x+dx*700,yo,z+dz*700)}
    for(let k=0;k<ring.length-1;k++){const a=k*2;if(ring[k][2]!==ring[k+1][2]||ring[k][3]!==ring[k+1][3])continue;I.push(a,a+1,a+2,a+1,a+3,a+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const am=new THREE.Mesh(g,AP);am.material.side=THREE.DoubleSide;am.receiveShadow=HQ;scene.add(am)}
  // faldón alrededor del mapa
  const out=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshLambertMaterial({color:0x9a8a6c}));out.rotation.x=-Math.PI/2;out.position.set(WM/2,-3,HM/2);scene.add(out);
  // mar con reflejos
  const nm=tileTex(256,256,(q,w,h)=>{q.fillStyle='#2b7fae';q.fillRect(0,0,w,h);for(let i=0;i<160;i++){q.strokeStyle=`rgba(255,255,255,${.05+Math.random()*.16})`;q.lineWidth=1.4;q.beginPath();const x=Math.random()*w,y=Math.random()*h;q.moveTo(x,y);q.quadraticCurveTo(x+8,y-3,x+18,y);q.stroke()}});
  nm.repeat.set(1/16,1/16);
  seaMat=new THREE.MeshStandardMaterial({map:nm,color:0x7fb8d8,roughness:.18,metalness:.25,envMap,envMapIntensity:.9,transparent:true,opacity:.9});
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(WM/2,0,HM/2);sea.renderOrder=1;scene.add(sea);
  nm.repeat.set(9000/16,9000/16)}

/* ============ CALLES SOBRE EL TERRENO ============ */
function densify(P,step){const o=[P[0],P[1]];for(let i=2;i<P.length;i+=2){const ax=o[o.length-2],az=o[o.length-1],bx=P[i],bz=P[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/step));for(let k=1;k<=n;k++)o.push(ax+(bx-ax)*k/n,az+(bz-az)*k/n)}return o}
let RBCAP=null,CAPOFF=0;const TAILCUT=[];
function RB(){return{p:[],u:[],i:[]}}
function trimP(P,a,b){const n=P.length/2;let L=0;const cum=[0];for(let i=1;i<n;i++){L+=Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);cum.push(L)}if(L-a-b<3)return null;const o=[];for(let i=0;i<n;i++)if(cum[i]>=a&&cum[i]<=L-b)o.push(P[i*2],P[i*2+1]);return o.length>=4?o:null}
// recorte exacto (interpolado) a distancia a del inicio y b del final; Y: alturas por vértice (o null). Devuelve [P,Y]
function cutPY(P,Y,a,b){const n=P.length/2;let L=0;const cum=[0];for(let i=1;i<n;i++){L+=Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);cum.push(L)}if(L-a-b<3)return null;const e=L-b,o=[],y=Y?[]:null;
  const at=d=>{let i=1;while(i<n-1&&cum[i]<d)i++;const t=Math.max(0,Math.min(1,(d-cum[i-1])/((cum[i]-cum[i-1])||1)));o.push(P[i*2-2]+(P[i*2]-P[i*2-2])*t,P[i*2-1]+(P[i*2+1]-P[i*2-1])*t);if(y)y.push(Y[i-1]+(Y[i]-Y[i-1])*t)};
  at(a);for(let i=0;i<n;i++)if(cum[i]>a+.3&&cum[i]<e-.3){o.push(P[i*2],P[i*2+1]);if(y)y.push(Y[i])}at(e);return o.length>=4?[o,y]:null}
let RIBYC=null;// alturas del eje de la calzada (perfil suavizado) para las autovías: plataforma plana, sin dientes del terreno
function ribbon(rb,P,hw,off,us,vs,caps){const n=P.length/2;if(n<2)return;let acc=0;const b=rb.p.length/3;if(RIBYC&&!rb.yc)rb.yc=new Array(b*1).fill(NaN);if(rb.yc)while(rb.yc.length<b)rb.yc.push(NaN);
  for(let i=0;i<n;i++){const x=P[i*2],z=P[i*2+1];let tx,tz,k=1;
    const d1x=i>0?x-P[i*2-2]:0,d1z=i>0?z-P[i*2-1]:0,d2x=i<n-1?P[i*2+2]-x:0,d2z=i<n-1?P[i*2+3]-z:0;const l1=Math.hypot(d1x,d1z)||1,l2=Math.hypot(d2x,d2z)||1;
    if(i===0){tx=d2x/l2;tz=d2z/l2}else if(i===n-1){tx=d1x/l1;tz=d1z/l1}else{tx=d1x/l1+d2x/l2;tz=d1z/l1+d2z/l2;const L=Math.hypot(tx,tz);if(L<1e-3){tx=d1x/l1;tz=d1z/l1}else{tx/=L;tz/=L;k=1/Math.max(.7,(tx*d1x+tz*d1z)/l1)}}
    if(i>0)acc+=l1;const nx=-tz,nz=tx;if(rb.yc){const v=RIBYC?RIBYC[i]:NaN;rb.yc.push(v,v)}rb.p.push(x+nx*(off+hw)*k,0,z+nz*(off+hw)*k,x+nx*(off-hw)*k,0,z+nz*(off-hw)*k);rb.u.push((off+hw)/us,acc/vs,(off-hw)/us,acc/vs);
    if(i>0){const a=b+(i-1)*2;rb.i.push(a,a+1,a+2,a+1,a+3,a+2)}}
  if(rb.ed)rb.ed.push(b,n);
  if(caps&&!RIBYC){if(!RBCAP||RBCAP[0])disc(rb,P[0],P[1],hw,us);if(!RBCAP||RBCAP[1])disc(rb,P[n*2-2],P[n*2-1],hw,us)}if(rb.yc)while(rb.yc.length<rb.p.length/3)rb.yc.push(NaN)}
function disc(rb,x,z,r,us){const b=rb.p.length/3,N=12;rb.p.push(x,0,z);rb.u.push(x/us,z/us);for(let k=0;k<=N;k++){const a=k/N*TAU;rb.p.push(x+Math.cos(a)*r,0,z+Math.sin(a)*r);rb.u.push((x+Math.cos(a)*r)/us,(z+Math.sin(a)*r)/us)}for(let k=0;k<N;k++)rb.i.push(b,b+1+k,b+2+k)}
function rbMesh(rb,mat,y,order,minY){if(!rb.i.length)return;for(let i=0;i<rb.p.length;i+=3){let v=H(rb.p[i],rb.p[i+2])+y;let yc=rb.yc?rb.yc[i/3]:NaN;if(yc===yc){if(yc>5e3)yc-=1e4;// perfil suavizado, pero nunca enterrado ni flotando: como mucho 35 cm sobre el terreno
      v=clamp(yc+y+.05,v,v+.35)}if(minY!==undefined&&v<minY)v=minY;rb.p[i+1]=v}
  OVL.push({p:rb.p,i:rb.i});return chunkMesh(rb.p,rb.u,rb.i,mat,order)}
/* parte una malla grande (calles de todo el mapa) en trozos de 200 m: solo se dibuja lo que entra en cámara.
   Antes cada capa de calles era una sola malla de todo el mapa y se pintaban ~400.000 triángulos siempre */
function chunkMesh(P,U,I,mat,order,shadow){const C=320,buckets=new Map();for(let t=0;t<I.length;t+=3){const a=I[t]*3;const k=Math.floor(P[a+2]/C)*100+Math.floor(P[a]/C);let b=buckets.get(k);if(!b)buckets.set(k,b=[]);b.push(I[t],I[t+1],I[t+2])}
  let last=null;for(const idx of buckets.values()){const map=new Map(),p=[],u=[],ii=[];for(const v of idx){let n=map.get(v);if(n===undefined){n=p.length/3;map.set(v,n);p.push(P[v*3],P[v*3+1],P[v*3+2]);if(U)u.push(U[v*2],U[v*2+1])}ii.push(n)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ii);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);m.renderOrder=order||0;m.receiveShadow=HQ&&shadow!==false;scene.add(m);last=m}return last}
/* bordillo: cara vertical a lo largo de la calle */
function curbStrip(G,P,off,y0,y1){for(let i=0;i<P.length-2;i+=2){const ax=P[i],az=P[i+1],bx=P[i+2],bz=P[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;const nx=-(bz-az)/L,nz=(bx-ax)/L;
  const x0=ax+nx*off,z0=az+nz*off,x1=bx+nx*off,z1=bz+nz*off,h0=H(x0,z0),h1=H(x1,z1),v=G.p.length/3;G.p.push(x0,h0+y0,z0,x1,h1+y0,z1,x1,h1+y1,z1,x0,h0+y1,z0);G.i.push(v,v+1,v+2,v,v+2,v+3)}}
function roadMat(o){return new THREE.MeshLambertMaterial(Object.assign({side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},o))}
let ASPHE=null;const ISLANDS=[];const ROADPATHS=[];const WALKQ=[];const TALUD={p:[],i:[]};let TALN=0;
/* altura del eje (perfil suavizado de conformTerrain) en cada punto de P, interpolada por distancia recorrida */
function centerY(r,P){const n=P.length/2,o=new Float32Array(n);if(!r.cy||!r.dp){for(let i=0;i<n;i++)o[i]=H(P[i*2],P[i*2+1]);return o}const D=r.dp,m=D.length/2,cum=[0];for(let i=1;i<m;i++)cum.push(cum[i-1]+Math.hypot(D[i*2]-D[i*2-2],D[i*2+1]-D[i*2-1]));
  let s=0,j=0;for(let i=0;i<n;i++){if(i>0)s+=Math.hypot(P[i*2]-P[i*2-2],P[i*2+1]-P[i*2-1]);while(j<m-2&&cum[j+1]<s)j++;const t=cum[j+1]>cum[j]?clamp((s-cum[j])/(cum[j+1]-cum[j]),0,1):0;o[i]=r.cy[j]+(r.cy[Math.min(m-1,j+1)]-r.cy[j])*t}return o}
function buildRoads(){
  const inB=(x,z)=>{const l=GBL[Math.floor(z/GC)*GWc+Math.floor(x/GC)];if(!l)return false;for(const b of l){if(b.kind===6||x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;if(pipf(x,z,b.p))return true}return false};
  const urban=(x,z)=>{const gx=Math.floor(x/GC),gz=Math.floor(z/GC),R=Math.ceil(30/GC);for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const l=GBL[(gz+a)*GWc+gx+c];if(!l)continue;for(const b of l)if(b.kind!==6&&x>b.x0-30&&x<b.x1+30&&z>b.z0-30&&z<b.z1+30)return true}return false};
  const walk=RB(),prom=RB(),pier=RB(),asph=Object.assign(RB(),{ed:[]}),dash=RB(),line=RB(),zeb=RB(),shoulder=RB(),stop=RB(),curbs={p:[],i:[]};
  /* pasos de cebra ya puestos (rectángulos orientados): en cruces donde varias vías de OSM llegan al mismo nudo casi en paralelo
     dos pasos se montaban uno encima de otro formando una «X»; ahora el segundo que solapa a otro no se pone */
  const ZEBS=[],zebHit=(c)=>{const ov=(A,B)=>{for(const [ux,uz] of [A.u,A.v,B.u,B.v]){const pa=Math.abs(A.u[0]*ux+A.u[1]*uz)*A.a+Math.abs(A.v[0]*ux+A.v[1]*uz)*A.b,pb=Math.abs(B.u[0]*ux+B.u[1]*uz)*B.a+Math.abs(B.v[0]*ux+B.v[1]*uz)*B.b;if(Math.abs((B.x-A.x)*ux+(B.z-A.z)*uz)>pa+pb)return false}return true};for(const z of ZEBS)if(Math.hypot(z.x-c.x,z.z-c.z)<z.a+z.b+c.a+c.b&&ov(z,c))return true;return false};
  const nodes=new Map();for(const r of WD.roads){if(r[0]>7)continue;for(let i=5;i<r.length;i+=2){const k=r[i]+','+r[i+1];nodes.set(k,(nodes.get(k)||0)+1)}}
  /* vías de servicio (cls 5) que corren paralelas y pegadas a una calle cls 1-4 (calzadas laterales de las avenidas): antes no tenían acera
     y además cortaban la de la avenida, así que entre la calzada lateral y las fachadas quedaba una franja de tierra y las calles que
     desembocan en ella se quedaban sin esquinas. Ahora cuentan como calle para aceras y esquinas (más del 50 % de su longitud paralela, <3,5 m de hueco) */
  const SVC=new Set();{const G=new Map();for(const r of WD.roads){if(r[0]<1||r[0]>4||r[4])continue;for(let i=5;i+3<r.length;i+=2){const s=[r[i]*K,r[i+1]*K,r[i+2]*K,r[i+3]*K,r[1]*K/2],k=Math.floor((s[1]+s[3])/80)*1000+Math.floor((s[0]+s[2])/80);(G.get(k)||G.set(k,[]).get(k)).push(s)}}
    for(const r of WD.roads){if(r[0]!==5||r[4])continue;let P=[];for(let i=5;i<r.length;i+=2)P.push(r[i]*K,r[i+1]*K);P=densify(P,4);const n=P.length/2,hw=r[1]*K/2;let par=0,L=0;
      for(let i=0;i<n-1;i++){const ax=P[i*2],az=P[i*2+1],bx=P[i*2+2],bz=P[i*2+3],l=Math.hypot(bx-ax,bz-az);if(l<.01)continue;L+=l;const mx=(ax+bx)/2,mz=(az+bz)/2,tx=(bx-ax)/l,tz=(bz-az)/l,gx=Math.floor(mx/40),gz=Math.floor(mz/40);let ok=false;
        for(let a=-1;a<=1&&!ok;a++)for(let c=-1;c<=1&&!ok;c++){const l2=G.get((gz+a)*1000+gx+c);if(!l2)continue;for(const s of l2){const sl=Math.hypot(s[2]-s[0],s[3]-s[1]);if(sl<.01)continue;if(Math.abs((s[2]-s[0])/sl*tx+(s[3]-s[1])/sl*tz)<.94)continue;const d=distSeg(mx,mz,s[0],s[1],s[2],s[3]);if(d>s[4]&&d<s[4]+hw+3.5){ok=true;break}}}
        if(ok)par+=l}
      if(L>15&&par/L>.5)SVC.add(r)}}
  const isSt=r=>(r[0]>=1&&r[0]<=4)||SVC.has(r);
  // cruces urbanos (calles cls 1-4): nº de calles y semianchura máxima; las aceras se cortan a JHW+5 m del cruce y la esquina se pavimenta aparte
  const JC=new Map(),JHW=new Map();for(const r of WD.roads){if(!isSt(r)||r[4])continue;const hw=r[1]*K/2;for(let i=5;i<r.length;i+=2){const k=r[i]+','+r[i+1];JC.set(k,(JC.get(k)||0)+1);JHW.set(k,Math.max(JHW.get(k)||0,hw))}}
  for(const r of WD.roads){const cls=r[0],wpx=r[1],ow=r[2];if(cls===8||cls===10)continue;let P=[];for(let i=5;i<r.length;i+=2){const x=r[i]*K,z=r[i+1]*K;const q=P.length;if(q&&Math.hypot(P[q-2]-x,P[q-1]-z)<.05)continue;P.push(x,z)}if(P.length<4)continue;
    P=densify(P,5);const hw=wpx*K/2;RBCAP=null;
    /* final sin salida al borde de un desnivel (calles de ladera que acaban encima de otra más baja, p. ej. Calle Moncabril sobre Lago de Enol):
       el último tramo bajaba por el talud y la calzada (pegada al terreno) y su remate redondo quedaban como una lengua de asfalto colgando
       sobre la acera de abajo. Ahora, en las calles cls 4-5, se recorta el final libre donde la pendiente se dispara (>35 % y >2,5 veces la
       del tramo anterior, como mucho los últimos 12 m) y no se pone el remate redondo si el terreno cae bajo él */
    if(cls>=4&&cls<=5&&!r[4]){const fr=[(nodes.get(r[5]+','+r[6])||0)<2,(nodes.get(r[r.length-2]+','+r[r.length-1])||0)<2];
      for(const e of [1,0]){if(!fr[e])continue;let n=P.length/2;if(n<4)continue;const ix=k=>e?n-1-k:k,X=k=>P[ix(k)*2],Z=k=>P[ix(k)*2+1],Y=k=>H(X(k),Z(k));
        let d=0,k2=1;for(;k2<n-1&&d<24;k2++)d+=Math.hypot(X(k2)-X(k2-1),Z(k2)-Z(k2-1));const g0=Math.abs(Y(0)-Y(k2))/(d||1);let cut=0,acc=0;
        for(let k=1;k<n-2;k++){const l=Math.hypot(X(k)-X(k-1),Z(k)-Z(k-1));acc+=l;if(acc>12)break;const g=Math.abs(Y(k-1)-Y(k))/(l||1);if(g>.35){const gi=Math.abs(Y(k)-Y(k+1))/(Math.hypot(X(k)-X(k+1),Z(k)-Z(k+1))||1);if(g>2.5*Math.max(gi,g0*.5,.05))cut=k}}
        if(cut){const keep=n-cut;P=e?P.slice(0,keep*2):P.slice(cut*2);n=keep;TAILCUT.push([Math.round(X(0)),Math.round(Z(0))]);const m=P.length/2;(r._te=r._te||[])[e]=e?[P[m*2-2],P[m*2-1],P[m*2-4],P[m*2-3]]:[P[0],P[1],P[2],P[3]]}}
      const n=P.length/2;RBCAP=[true,true];for(const e of [0,1]){if(!fr[e])continue;const x=e?P[n*2-2]:P[0],z=e?P[n*2-1]:P[1],y=H(x,z);let lo=1e9;for(let a=0;a<12;a++){const t=a/12*TAU;lo=Math.min(lo,H(x+Math.cos(t)*hw,z+Math.sin(t)*hw))}if(lo<y-.8){RBCAP[e]=false;CAPOFF++}}}
    ROADPATHS.push({P,hw,cls,ow,rb:r[4]===2,name:r[3],st:r[4]===1||r[4]===3||r[4]===4});if(r[4]===1||r[4]===3||r[4]===4)continue;
    if(cls>=1&&cls<=3){RIBYC=centerY(r,P).map(v=>v+1e4)}
    if(isSt(r)){const j0=(nodes.get(r[5]+','+r[6])||0)>1,j1=(nodes.get(r[r.length-2]+','+r[r.length-1])||0)>1;
      {// aceras: se parte la calle en cada cruce intermedio y se corta exactamente a (semianchura mayor del cruce + 5 m); antes quedaba hasta 5 m más de hueco (vértice siguiente)
        const tr=k=>Math.max(hw,JHW.get(k)||0)+5,k0=r[5]+','+r[6],k1=r[r.length-2]+','+r[r.length-1];const cut=[[0,j0?tr(k0):0]];const n=P.length/2;
        if(!r[4]||r[4]===2)for(let i=7;i<r.length-2;i+=2){const k=r[i]+','+r[i+1];if((JC.get(k)||0)<(r[4]===2?1:2))continue;const x=r[i]*K,z=r[i+1]*K;for(let q=cut[cut.length-1][0]+1;q<n-1;q++)if(Math.abs(P[q*2]-x)<.01&&Math.abs(P[q*2+1]-z)<.01){cut.push([q,tr(k)]);break}}
        cut.push([n-1,j1?tr(k1):0]);
        for(let c=0;c+1<cut.length;c++){const qa=cut[c][0],qb=cut[c+1][0];const S=cutPY(P.slice(qa*2,qb*2+2),RIBYC?RIBYC.slice(qa,qb+1):null,cut[c][1],cut[c+1][1]);if(S)WALKQ.push({PW:S[0],hw,yc:S[1],rp:ROADPATHS[ROADPATHS.length-1]})}}ribbon(asph,P,hw,0,6,6,true);
      const PL=trimP(P,j0?hw+7:0,j1?hw+7:0);if(cls<=3&&hw>3.2&&PL){const keep=RIBYC;let s0=0;for(let q=0;q<P.length/2;q++)if(P[q*2]===PL[0]&&P[q*2+1]===PL[1]){s0=q;break}RIBYC=keep?keep.slice(s0,s0+PL.length/2):null;ribbon(line,PL,.06,hw-.35,.12,4,false);ribbon(line,PL,.06,-(hw-.35),.12,4,false);RIBYC=keep}}
    else if(cls===0){RIBYC=centerY(r,P);ribbon(shoulder,P,hw+1,0,6,6,true);ribbon(asph,P,hw,0,6,6,true);{// marcas viales de la autovía recortadas en los enlaces (antes se cruzaban en las bifurcaciones)
        const jA=(nodes.get(r[5]+','+r[6])||0)>1,jB=(nodes.get(r[r.length-2]+','+r[r.length-1])||0)>1,cut=hw+14,PM=trimP(P,jA?cut:0,jB?cut:0);
        if(PM){const keep=RIBYC;let s0=0;for(let q=0;q<P.length/2;q++)if(P[q*2]===PM[0]&&P[q*2+1]===PM[1]){s0=q;break}RIBYC=keep.slice(s0,s0+PM.length/2);
          ribbon(line,PM,.07,hw-.45,.14,4,false);ribbon(line,PM,.07,-(hw-.45),.14,4,false);if(r[4]!==2&&hw>3.5)ribbon(dash,PM,.075,0,.15,6,false);RIBYC=keep}}
      // talud: falda desde el borde del arcén hasta el terreno, para que la plataforma no quede «flotando»
      /* (2026-12-28) antes un cuadrilátero suelto por tramo con su normal: en las curvas se solapaban o dejaban huecos y cada losa se
         sombreaba distinta (bordes en dientes de sierra entre calzada y mediana). Ahora franja continua con vértices compartidos y
         normal a inglete en cada vértice, como ribbon() */
      {const n=P.length/2,NX=[],NZ=[],KK=[];for(let i=0;i<n;i++){const x=P[i*2],z=P[i*2+1];const d1x=i>0?x-P[i*2-2]:0,d1z=i>0?z-P[i*2-1]:0,d2x=i<n-1?P[i*2+2]-x:0,d2z=i<n-1?P[i*2+3]-z:0;const l1=Math.hypot(d1x,d1z)||1,l2=Math.hypot(d2x,d2z)||1;let tx,tz,k=1;
          if(i===0){tx=d2x/l2;tz=d2z/l2}else if(i===n-1){tx=d1x/l1;tz=d1z/l1}else{tx=d1x/l1+d2x/l2;tz=d1z/l1+d2z/l2;const L=Math.hypot(tx,tz);if(L<1e-3){tx=d1x/l1;tz=d1z/l1}else{tx/=L;tz/=L;k=1/Math.max(.7,(tx*d1x+tz*d1z)/l1)}}NX.push(-tz);NZ.push(tx);KK.push(k)}
        /* falda corta y empinada (1,5 m hasta 30 cm bajo el terreno): el arcén queda como mucho 0,38 m sobre el terreno, y con 3 m de falda
           casi plana el relieve la cortaba en escalera */
        const TW=1.5;for(const s of [-1,1]){const o=hw+1,V=new Array(n).fill(-1),Y=[],G=[],HB=[],X0=[],Z0=[],X1=[],Z1=[];
          for(let i=0;i<n;i++){const nx=NX[i]*s,nz=NZ[i]*s,k=KK[i];const x0=P[i*2]+nx*o*k,z0=P[i*2+1]+nz*o*k,x1=P[i*2]+nx*(o+TW)*k,z1=P[i*2+1]+nz*(o+TW)*k;const h0=H(x0,z0);X0.push(x0);Z0.push(z0);X1.push(x1);Z1.push(z1);HB.push(h0);Y.push(clamp(RIBYC[i]+.05,h0,h0+.35)+.03);G.push(H(x1,z1)-.3)}
          const vx=i=>{if(V[i]<0){V[i]=TALUD.p.length/3;TALUD.p.push(X0[i],Y[i],Z0[i],X1[i],G[i],Z1[i])}return V[i]};
          for(let i=0;i<n-1;i++){if(Math.hypot(P[i*2+2]-P[i*2],P[i*2+3]-P[i*2+1])<.05)continue;if((Y[i]-G[i]<.25&&Y[i+1]-G[i+1]<.25)||(Y[i]-HB[i]<.15&&Y[i+1]-HB[i+1]<.15))continue;TALN++;const a=vx(i),b=vx(i+1);TALUD.i.push(a,b,b+1,a,b+1,a+1)}}}
      RIBYC=null}
    else if(cls===5){ribbon(asph,P,hw,0,6,6,true)}
    else if(cls===6)ribbon(prom,P,hw,0,3,3,true);else if(cls===7)ribbon(walk,P,hw,0,2,2,true);else if(cls===9)ribbon(pier,P,hw,0,4,4,true);
    if(r[4]!==2&&cls!==0&&((cls<=3&&!ow)||(cls<=2&&ow&&wpx>=56)||(cls===4&&!ow&&hw>2.9))){const jA=(nodes.get(r[5]+','+r[6])||0)>1,jB=(nodes.get(r[r.length-2]+','+r[r.length-1])||0)>1,PD=trimP(P,jA?hw+6:0,jB?hw+6:0);if(PD){const keep=RIBYC;if(keep){let s0=0;for(let q=0;q<P.length/2;q++)if(P[q*2]===PD[0]&&P[q*2+1]===PD[1]){s0=q;break}RIBYC=keep.slice(s0,s0+PD.length/2)}ribbon(dash,PD,.075,0,.15,6,false);RIBYC=keep}}
    RIBYC=null;
    if(cls>=2&&cls<=4&&hw>2)for(const end of [0,1]){const i0=end?r.length-2:5,k=r[i0]+','+r[i0+1];if((nodes.get(k)||0)<2)continue;
      const n=P.length/2;let ax=end?P[n*2-2]:P[0],az=end?P[n*2-1]:P[1];let bx=ax,bz=az,acc=0;for(let s=1;s<n&&acc<12;s++){const ix=end?n-1-s:s;const nx=P[ix*2],nz=P[ix*2+1];acc+=Math.hypot(nx-bx,nz-bz);bx=nx;bz=nz}
      const L=Math.hypot(bx-ax,bz-az);if(L<10)continue;const dx=(bx-ax)/L,dz=(bz-az)/L;{// el paso de cebra solo en tramos finales rectos y fuera de otras calzadas
        const qx=end?P[n*2-4]:P[2],qz=end?P[n*2-3]:P[3],ql=Math.hypot(qx-ax,qz-az)||1;if(((qx-ax)*dx+(qz-az)*dz)/ql<.95)continue;const zx=ax+dx*8,zz=az+dz*8;let hit=false;for(const rp of roadsNear(zx,zz)){if(rp.P===P||rp.cls>5)continue;if(distToRoad(rp,zx,zz)<rp.hw+.5){hit=true;break}}if(hit)continue;/* fuera del casco urbano no hay acera: el paso de cebra acabaría en tierra */const px=-dz*(hw+1.5),pz=dx*(hw+1.5);if(!urban(zx+px,zz+pz)||!urban(zx-px,zz-pz))continue;const zr={x:zx,z:zz,u:[dx,dz],v:[-dz,dx],a:1.5+.5,b:hw-.2+.5};if(zebHit(zr))continue;ZEBS.push(zr)}ribbon(zeb,[ax+dx*6.5,az+dz*6.5,ax+dx*9.5,az+dz*9.5],hw-.2,0,1,3,false);
      if(!ow)ribbon(stop,[ax+dx*10,az+dz*10,ax+dx*10.4,az+dz*10.4],hw/2-.1,hw/2,1,1,false)}}
  RIBYC=null;RBCAP=null;console.log('env finales recortados',TAILCUT.length,'sin remate',CAPOFF,JSON.stringify(TAILCUT.slice(0,12)));
  /* aceras: se recortan donde pisarían la calzada de otra calle (cruces a mitad de manzana, curvas cerradas) */
  /* altura de la superficie igual que en rbMesh: así bordillo, acera y calzada casan al centímetro */
  const surfY=(x,z,yc,y)=>{const h=H(x,z)+y;return yc===null||yc===undefined||yc!==yc?h:clamp(yc+y+.05,h,h+.35)};
  /* acera de ancho variable: del bordillo hasta la fachada (si hay edificio a menos de 7 m), 3 m si no;
     fuera del casco urbano (sin edificios a 30 m) no hay acera */
  const offRoad=(q,x,z,m)=>{for(const rp of roadsNear(x,z)){if(rp===q.rp||rp.cls>5||rp.st)continue;if(distToRoad(rp,x,z)<rp.hw+m)return false}return true};
  /* parques (no se pavimenta encima: el césped va a la misma altura y parpadearía) */
  const FW=14,PKB=PARKS.map(([t,P])=>{let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}return{P,x0,z0,x1,z1}});
  const inPk=(x,z)=>{for(const b of PKB)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&inPoly(b.P,x,z))return true;return false};
  let wkN=0,wkDrop=0,mur=0;
  /* muro de contención: si detrás del canto exterior de la acera (sin fachada) el terreno sube más de 0,6 m en 5 m, se levanta un murete de
     hormigón hasta la altura de la ladera (antes la acera quedaba hundida contra un talud de tierra sin bordillo ni transición) */
  const muro=(x0,z0,x1,z1,qnx,qnz,nx,nz,t0,t1,free)=>{let g0=-1e9,g1=-1e9;
    for(let t=.6;t<=4.81;t+=.6){const ax0=x0+qnx*t,az0=z0+qnz*t,ax1=x1+nx*t,az1=z1+nz*t;if(!free(ax0,az0)||!free(ax1,az1)||inB(ax0,az0)||inB(ax1,az1)){if(t<.7)return;break}/* otra calle o una fachada detrás: se mira solo hasta ella */g0=Math.max(g0,H(ax0,az0));g1=Math.max(g1,H(ax1,az1))}
    if(g0-t0<=.6&&g1-t1<=.6)return;// (g = -1e9 si no se pudo mirar)
    const w0=clamp(g0+.15,t0,t0+3.5),w1=clamp(g1+.15,t1,t1+3.5),vw=curbs.p.length/3;mur++;
    curbs.p.push(x0,t0,z0,x1,t1,z1,x1,w1,z1,x0,w0,z0,x0+qnx*.35,w0,z0+qnz*.35,x1+nx*.35,w1,z1+nz*.35);curbs.i.push(vw,vw+1,vw+2,vw,vw+2,vw+3,vw+3,vw+2,vw+5,vw+3,vw+5,vw+4)};
  for(const q of WALKQ){const P=q.PW,n=P.length/2;const T=[];for(let i=0;i<n;i++){const i0=Math.max(0,i-1),i1=Math.min(n-1,i+1);let tx=P[i1*2]-P[i0*2],tz=P[i1*2+1]-P[i0*2+1];const L=Math.hypot(tx,tz)||1;T.push(-tz/L,tx/L)}
    for(const sd of [1,-1]){let run=[],ry=[],rw=[],rb=0,rf=[];
      // anchura en cada vértice
      const W=new Array(n).fill(0),WB=new Array(n).fill(0);for(let i=0;i<n;i++){const nx=T[i*2]*sd,nz=T[i*2+1]*sd,ex=P[i*2]+nx*q.hw,ez=P[i*2+1]+nz*q.hw;
        if(!urban(ex,ez)){W[i]=0;continue}let w=3;for(let t=.6;t<=7;t+=.4){const x=ex+nx*t,z=ez+nz*t;if(inB(x,z)){w=Math.max(1.2,t-.35);WB[i]=1;break}if(t>=1.2&&!offRoad(q,x,z,.2)){w=Math.max(1.2,t-.5);break}if(t>3&&w===3&&t>3.2)break}
        // si no hay fachada a menos de 7 m se deja en 3 m, pero se mira si la fachada está justo detrás (para no dejar una franja de tierra de 1-2 m)
        // (hasta FW m: en las avenidas anchas la fachada queda a 8-13 m del bordillo y quedaba una franja de tierra entre acera y bloque)
        if(w===3){for(let t=3.4;t<=FW;t+=.4){const x=ex+nx*t,z=ez+nz*t;if(inB(x,z)){w=t-.35;WB[i]=1;break}if(!offRoad(q,x,z,.2)||inPk(x,z))break}}
        W[i]=w}
      // suavizado: mínimo local de 3 (evita picos en los callejones) y media
      const W2=W.map((v,i)=>v===0?0:Math.min(v,W[i-1]||v,W[i+1]||v));for(let i=1;i<n-1;i++)if(W2[i]&&W2[i-1]&&W2[i+1])W[i]=(W2[i-1]+W2[i]*2+W2[i+1])/4;else W[i]=W2[i];
      const flush=()=>{let rl=0;for(let k=2;k<run.length;k+=2)rl+=Math.hypot(run[k]-run[k-2],run[k+1]-run[k-1]);
        // trozos sueltos: tramo de menos de 6 m sin fachada detrás -> no se pone (quedaba como losa posada sobre la tierra)
        if(run.length>=4&&rl<6&&!rb){wkDrop++;run=[];ry=[];rw=[];rb=0;rf=[];return}
        if(run.length>=4){const m=run.length/2,b=walk.p.length/3;if(!walk.yc)walk.yc=new Array(b).fill(NaN);while(walk.yc.length<b)walk.yc.push(NaN);let acc=0;
          for(let k=0;k<m;k++){const x=run[k*2],z=run[k*2+1];if(k)acc+=Math.hypot(x-run[k*2-2],z-run[k*2-1]);const i0=Math.max(0,k-1),i1=Math.min(m-1,k+1);let tx=run[i1*2]-run[i0*2],tz=run[i1*2+1]-run[i0*2+1];const L=Math.hypot(tx,tz)||1;const nx=-tz/L*sd,nz=tx/L*sd;
            const a=q.hw,c=q.hw+rw[k];const yc=q.yc?ry[k]:NaN;const v0=sd>0?c:a,v1=sd>0?a:c;
            walk.p.push(x+nx*v0,0,z+nz*v0,x+nx*v1,0,z+nz*v1);walk.u.push(v0*sd/2,acc/2,v1*sd/2,acc/2);const yo=rf[k]?yc:NaN;if(sd>0)walk.yc.push(yo,yc);else walk.yc.push(yc,yo);if(k){const t=b+(k-1)*2;walk.i.push(t,t+1,t+2,t+1,t+3,t+2)}
            // canto exterior de la acera (escalón hacia el solar o la tierra)
            if(k){const px=run[k*2-2],pz=run[k*2-1];const pk=k-1,pi0=Math.max(0,pk-1),pi1=Math.min(m-1,pk+1);let ux=run[pi1*2]-run[pi0*2],uz=run[pi1*2+1]-run[pi0*2+1];const Lu=Math.hypot(ux,uz)||1;const qnx=-uz/Lu*sd,qnz=ux/Lu*sd;
              const x0=px+qnx*(q.hw+rw[pk]),z0=pz+qnz*(q.hw+rw[pk]),x1=x+nx*c,z1=z+nz*c;const dc=v=>v>5e3?v-1e4:v,ya=q.yc&&rf[pk]?dc(ry[pk]):null,yb=q.yc&&rf[k]?dc(ry[k]):null;const vv=curbs.p.length/3;
              curbs.p.push(x0,H(x0,z0)-.08,z0,x1,H(x1,z1)-.08,z1,x1,surfY(x1,z1,yb,.17)+.004,z1,x0,surfY(x0,z0,ya,.17)+.004,z0);curbs.i.push(vv,vv+1,vv+2,vv,vv+2,vv+3);
              if(!rf[pk]&&!rf[k])muro(x0,z0,x1,z1,qnx,qnz,nx,nz,surfY(x0,z0,ya,.17)+.004,surfY(x1,z1,yb,.17)+.004,(x,z)=>offRoad(q,x,z,.3))}}
          wkN+=m;
          // bordillo: solo donde hay acera, desde el borde de la calzada hasta el nivel de la acera
          for(let k=0;k<run.length/2-1;k++){const ax=run[k*2],az=run[k*2+1],bx=run[k*2+2],bz=run[k*2+3],L=Math.hypot(bx-ax,bz-az);if(L<.05)continue;const nx=-(bz-az)/L,nz=(bx-ax)/L,off=sd*(q.hw+.02);
            const x0=ax+nx*off,z0=az+nz*off,x1=bx+nx*off,z1=bz+nz*off;const ya=q.yc?(ry[k]>5e3?ry[k]-1e4:ry[k]):null,yb=q.yc?(ry[k+1]>5e3?ry[k+1]-1e4:ry[k+1]):null;
            const v=curbs.p.length/3;curbs.p.push(x0,surfY(x0,z0,ya,.05)-.06,z0,x1,surfY(x1,z1,yb,.05)-.06,z1,x1,surfY(x1,z1,yb,.17)+.005,z1,x0,surfY(x0,z0,ya,.17)+.005,z0);curbs.i.push(v,v+1,v+2,v,v+2,v+3)}}run=[];ry=[];rw=[];rb=0;rf=[]};
      for(let i=0;i<n;i++){if(!W[i]){flush();continue}const x=P[i*2]+T[i*2]*sd*(q.hw+.9),z=P[i*2+1]+T[i*2+1]*sd*(q.hw+.9);
        if(!offRoad(q,x,z,.4))flush();else{run.push(P[i*2],P[i*2+1]);rw.push(W[i]);rf.push(WB[i]);if(WB[i])rb=1;if(q.yc)ry.push(q.yc[i])}}flush()}}
  // esquinas: en cada cruce urbano se pavimenta el hueco entre cada par de brazos consecutivos, desde el centro hasta donde empieza
  // la acera de cada brazo (JHW+5 m) y hasta su borde exterior (fachada o 3 m), cerrando por el punto donde se cortan los dos bordes
  // exteriores (o en arco si el ángulo es abierto). Antes era un disco de radio hw+3,2 m y quedaban cuñas de tierra en las esquinas.
  {const J=new Map();for(const r of WD.roads){if(!isSt(r)||(r[4]&&r[4]!==2))continue;for(let i=5;i<r.length;i+=2){const k=r[i]+','+r[i+1];if((nodes.get(k)||0)<2)continue;const o=J.get(k);if(!o)J.set(k,{x:r[i]*K,z:r[i+1]*K,n:1,A:[]});else o.n++}}
    for(const r of WD.roads){if(r[0]>7||r[4]===1||r[4]===3||r[4]===4)continue;const hw=r[1]*K/2;for(let i=5;i<r.length;i+=2){const j=J.get(r[i]+','+r[i+1]);if(!j)continue;
      for(const d of [-2,2]){if(i+d<5||i+d>=r.length)continue;const La=Math.max(hw,JHW.get(r[i]+','+r[i+1])||0)+5;let acc=0,q=i,px=j.x,pz=j.z,ex=px,ez=pz;
        while(q+d>=5&&q+d<r.length){const nx=r[q+d]*K,nz=r[q+d+1]*K,l=Math.hypot(nx-px,nz-pz);if(acc+l>=La){const t=(La-acc)/(l||1);ex=px+(nx-px)*t;ez=pz+(nz-pz)*t;acc=La;break}acc+=l;px=nx;pz=nz;ex=px;ez=pz;q+=d}
        const L=Math.hypot(ex-j.x,ez-j.z);if(L<.5)continue;j.A.push({ax:(ex-j.x)/L,az:(ez-j.z)/L,hw,L:La,rb:r[4]===2,ang:Math.atan2(ez-j.z,ex-j.x)})}}}
    const onRd=(x,z)=>{for(const rp of roadsNear(x,z)){if(rp.cls>7||rp.st)continue;if(distToRoad(rp,x,z)<rp.hw+.2)return true}return false};
    const wOut=(x,z,nx,nz)=>{for(let t=.6;t<=7;t+=.4){const X=x+nx*t,Z=z+nz*t;if(inB(X,Z))return Math.max(1.2,t-.35);if(t>=1.2&&onRd(X,Z))return Math.max(1.2,t-.5)}for(let t=7.4;t<=FW;t+=.4){const X=x+nx*t,Z=z+nz*t;if(inB(X,Z))return t-.35;if(onRd(X,Z)||inPk(X,Z))break}return 3};
    let nj=0,nsub=0,nwid=0;const WIDP=[];const tri0=(ax,az,bx,bz,cx,cz)=>{const b=walk.p.length/3;walk.p.push(ax,0,az,bx,0,bz,cx,0,cz);walk.u.push(ax/2,az/2,bx/2,bz/2,cx/2,cz/2);walk.i.push(b,b+1,b+2)};
    /* las esquinas son triángulos grandes (del centro del cruce hasta 8-15 m) y sus vértices van a la altura del terreno; en una ladera el
       terreno entre los vértices queda por encima del plano del triángulo y asomaba como una mancha de tierra sobre las baldosas (Calle
       Puerto del Escudo / Puerto de Navacerrada, 3440,1516). Ahora se parte el lado más largo mientras el terreno en el centro o en mitad
       de algún lado sube más de 6 cm sobre el plano o baja más de 30 cm (acera «en rampa» flotando sobre la ladera; como mucho 8 niveles; los tramos llanos siguen siendo un solo triángulo) */
    const tri=(ax,az,bx,bz,cx,cz,dp=0)=>{if(dp<8){const ha=H(ax,az),hb=H(bx,bz),hc=H(cx,cz);const ex=(x,z,y)=>H(x,z)-y;
        const E=[ex((ax+bx)/2,(az+bz)/2,(ha+hb)/2),ex((bx+cx)/2,(bz+cz)/2,(hb+hc)/2),ex((cx+ax)/2,(cz+az)/2,(hc+ha)/2),ex((ax+bx+cx)/3,(az+bz+cz)/3,(ha+hb+hc)/3)];const e=Math.max(...E),f=Math.min(...E);
        if(e>.06||f<-.3){const lab=Math.hypot(bx-ax,bz-az),lbc=Math.hypot(cx-bx,cz-bz),lca=Math.hypot(ax-cx,az-cz),lm=Math.max(lab,lbc,lca);
          if(lm>.8){if(!dp)nsub++;if(lm===lab){const mx=(ax+bx)/2,mz=(az+bz)/2;tri(ax,az,mx,mz,cx,cz,dp+1);tri(mx,mz,bx,bz,cx,cz,dp+1)}
            else if(lm===lbc){const mx=(bx+cx)/2,mz=(bz+cz)/2;tri(ax,az,bx,bz,mx,mz,dp+1);tri(ax,az,mx,mz,cx,cz,dp+1)}
            else{const mx=(cx+ax)/2,mz=(cz+az)/2;tri(ax,az,bx,bz,mx,mz,dp+1);tri(mx,mz,bx,bz,cx,cz,dp+1)}return}}}tri0(ax,az,bx,bz,cx,cz)};
    for(const j of J.values()){if(j.n<2||!urban(j.x,j.z)||j.A.length<2)continue;const A=j.A.sort((p,q)=>p.ang-q.ang);nj++;
      for(let k=0;k<A.length;k++){const a=A[k],b=A[(k+1)%A.length];let th=b.ang-a.ang;if(k===A.length-1)th+=TAU;if(th<.05||(a.rb&&b.rb))continue;/* glorietas: entre dos tramos del anillo está la isleta central, no se pavimenta */
        const nax=-a.az,naz=a.ax,nbx=b.az,nbz=-b.ax;// normales hacia el hueco entre los dos brazos
        const pax=j.x+a.ax*a.L+nax*a.hw,paz=j.z+a.az*a.L+naz*a.hw,pbx=j.x+b.ax*b.L+nbx*b.hw,pbz=j.z+b.az*b.L+nbz*b.hw;
        const wa=wOut(pax,paz,nax,naz),wb=wOut(pbx,pbz,nbx,nbz);
        const oax=pax+nax*wa,oaz=paz+naz*wa,obx=pbx+nbx*wb,obz=pbz+nbz*wb;const ra=Math.hypot(oax-j.x,oaz-j.z),rb=Math.hypot(obx-j.x,obz-j.z);
        let pts=null;
        if(th<2.97){// cruce de los dos bordes exteriores: (oa + a*s) = (ob + b*t)
          const det=a.ax*(-b.az)-a.az*(-b.ax);if(Math.abs(det)>1e-3){const dx=obx-oax,dz=obz-oaz,s1=(dx*(-b.az)-dz*(-b.ax))/det;const cx=oax+a.ax*s1,cz=oaz+a.az*s1;
            if(Math.hypot(cx-j.x,cz-j.z)<1.6*Math.max(ra,rb)&&!inB(cx,cz))pts=[[oax,oaz],[cx,cz],[obx,obz]]}}
        if(!pts&&th<=Math.PI)pts=[[oax,oaz],[obx,obz]];// ángulo abierto (casi recto de lado a lado): borde exterior en línea recta
        if(!pts){// ángulo de más de 180°: los bordes exteriores se prolongan hasta el centro y se unen con un arco de radio semianchura+acera
          /* el ancho exterior se mide también en el centro del cruce: en un cruce en T casi recto, si al final de un brazo hay otra calle o
             una fachada cerca (ancho 1,2 m) y en el centro no, el arco bajaba de golpe al ancho estrecho y quedaba una ranura de tierra entre
             esta esquina y la acera de enfrente (Calle Puerto de Navacerrada frente a Puerto del Escudo, 3440,1516). Solo en cruces casi rectos (hasta 20° más de 180°; en las curvas abiertas
             se ensanchaba la explanada) y nunca más que el ancho mayor de los dos brazos */
          const wm=th<Math.PI+.35?Math.max(wa,wb):0,wa0=Math.min(wm,Math.max(wa,wOut(j.x+nax*a.hw,j.z+naz*a.hw,nax,naz))),wb0=Math.min(wm,Math.max(wb,wOut(j.x+nbx*b.hw,j.z+nbz*b.hw,nbx,nbz)));
          if(wa0>wa+.3||wb0>wb+.3){nwid++;if(nwid<=12)WIDP.push([Math.round(j.x),Math.round(j.z)])}const qa=a.hw+wa0,qb=b.hw+wb0;pts=[[oax,oaz],[j.x+nax*qa,j.z+naz*qa]];const a0=a.ang+Math.PI/2;let a1=b.ang-Math.PI/2;while(a1<a0)a1+=TAU;const ns=Math.max(1,Math.ceil((a1-a0)/.4));
          for(let m=1;m<ns;m++){const f=m/ns,an=a0+(a1-a0)*f,rr=qa+(qb-qa)*f;pts.push([j.x+Math.cos(an)*rr,j.z+Math.sin(an)*rr])}pts.push([j.x+nbx*qb,j.z+nbz*qb],[obx,obz])}
        pts.unshift([pax,paz]);pts.push([pbx,pbz]);// desde el borde de la calzada (el centro queda bajo el asfalto, que se pinta encima)
        for(let m=0;m+1<pts.length;m++)tri(j.x,j.z,pts[m][0],pts[m][1],pts[m+1][0],pts[m+1][1]);
        // muro de contención también en el borde exterior de la esquina (si no, el talud se metía entre los tramos de acera del cruce)
        for(let m=1;m+2<pts.length;m++){const [x0,z0]=pts[m],[x1,z1]=pts[m+1],L=Math.hypot(x1-x0,z1-z0);if(L<.3)continue;let nx=-(z1-z0)/L,nz=(x1-x0)/L;if(nx*((x0+x1)/2-j.x)+nz*((z0+z1)/2-j.z)<0){nx=-nx;nz=-nz}
          muro(x0,z0,x1,z1,nx,nz,nx,nz,H(x0,z0)+.174,H(x1,z1)+.174,(x,z)=>!onRd(x,z))}}}
    while(walk.yc.length<walk.p.length/3)walk.yc.push(NaN);
    console.log('env aceras',wkN,'esquinas',nj,'partidas',nsub,'ensanchadas',nwid,JSON.stringify(WIDP),'sueltas',wkDrop,'muros',mur)}
  rbMesh(shoulder,roadMat({color:0x8d8a84}),.03,1);const RP=roadPBR();rbMesh(walk,aoRoad(roadMat({map:TX.walk})),.17,1);rbMesh(prom,aoRoad(roadMat({map:TX.prom})),.06,1);rbMesh(pier,roadMat({map:TX.pier}),.25,1,.65);
  rbMesh(asph,aoRoad(viceRoad(roadMat({map:TX.asph}),1)),.05,3);ASPHE=asph;rbMesh(dash,roadMat({map:TX.dash,transparent:true,alphaTest:.5}),.06,4);rbMesh(line,roadMat({map:TX.solid}),.06,4);
  rbMesh(zeb,roadMat({map:TX.zebra,transparent:true,alphaTest:.5,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),.11,8);rbMesh(stop,roadMat({map:TX.solid,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),.11,8);
  if(curbs.i.length)chunkMesh(curbs.p,null,curbs.i,new THREE.MeshLambertMaterial({color:0xcfccc4,side:THREE.DoubleSide}),0);
  console.log('env talud',TALN);if(TALUD.i.length)chunkMesh(TALUD.p,null,TALUD.i,new THREE.MeshLambertMaterial({color:0xa89a7c,side:THREE.DoubleSide}),0);
  console.log('env medians',buildMedians());buildRoundabouts();console.log('env struct',JSON.stringify(buildStructures()))}
/* glorietas: isla central con césped, bordillo y palmeras */
function buildRoundabouts(){const segs=WD.roads.filter(r=>r[4]===2&&r[0]<=5);const par=segs.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));const ends=new Map();
  segs.forEach((r,i)=>{for(const idx of [5,r.length-2]){const k=r[idx]+','+r[idx+1];if(ends.has(k))par[f(i)]=f(ends.get(k));else ends.set(k,i)}});
  const groups=new Map();segs.forEach((r,i)=>{const g=f(i);(groups.get(g)||groups.set(g,[]).get(g)).push(r)});
  const G=GB(),col=new THREE.Color('#ffffff'),palms=[];
  for(const rs of groups.values()){const pts=[];let w=0;for(const r of rs){w=Math.max(w,r[1]*K);for(let i=5;i<r.length;i+=2)pts.push([r[i]*K,r[i+1]*K])}if(pts.length<6)continue;
    let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=pts.length;cz/=pts.length;let R=0;for(const p of pts)R+=Math.hypot(p[0]-cx,p[1]-cz);R/=pts.length;
    let dev=0,rmin=1e9;for(const p of pts){const d=Math.hypot(p[0]-cx,p[1]-cz);dev=Math.max(dev,Math.abs(d-R));rmin=Math.min(rmin,d)}if(dev>R*.2||R<6)continue;
    const ri=rmin-w/2-.9;if(ri<2)continue;ISLANDS.push([cx,cz,ri]);const hc=H(cx,cz);
    const N=28,ring=[];for(let k=0;k<N;k++){const a=k/N*TAU;ring.push([cx+Math.cos(a)*ri,cz+Math.sin(a)*ri])}
    // césped de la isleta en anillos que siguen el terreno (antes era un disco plano a la cota del centro y el terreno asomaba por encima en las glorietas en ladera)
    const NR=Math.max(2,Math.ceil(ri/2.5)),A=cellUV(CELL.PLAIN),hp=(x,z)=>{let h=H(x,z);for(const [ox,oz] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]])h=Math.max(h,H(x+ox,z+oz)-.15);return h+.28};
    const v0=G.p.length/3;G.p.push(cx,hp(cx,cz),cz);G.n.push(0,1,0);G.c.push(.42,.62,.3);G.u.push(0,0);G.a.push(A[0],A[1],A[2],A[3]);
    for(let r=1;r<=NR;r++){const rr=ri*r/NR;for(let k=0;k<N;k++){const a=k/N*TAU,x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr;G.p.push(x,hp(x,z),z);G.n.push(0,1,0);G.c.push(.42,.62,.3);G.u.push(0,0);G.a.push(A[0],A[1],A[2],A[3])}}
    for(let k=0;k<N;k++)G.i.push(v0,v0+1+k,v0+1+(k+1)%N);
    for(let r=1;r<NR;r++){const b0=v0+1+(r-1)*N,b1=v0+1+r*N;for(let k=0;k<N;k++){const k1=(k+1)%N;G.i.push(b0+k,b1+k,b1+k1,b0+k,b1+k1,b0+k1)}}
    for(let k=0;k<N;k++){const a=ring[k],b=ring[(k+1)%N];quad(G,[a[0],H(a[0],a[1])-.2,a[1],b[0],H(b[0],b[1])-.2,b[1],b[0],hp(b[0],b[1]),b[1],a[0],hp(a[0],a[1]),a[1]],(a[0]+b[0])/2-cx,0,(a[1]+b[1])/2-cz,col,[0,0,1,0,1,.15,0,.15],CELL.PLAIN,false)}
    const np=ri>7?5:ri>4?3:1;for(let k=0;k<np;k++){const a=k/np*TAU+.4,d=np>1?ri*.45:0,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;palms.push([x,hp(x,z),z,Math.random()*TAU,1+Math.random()*.25])}}
  if(G.i.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));g.setAttribute('atl',new THREE.Float32BufferAttribute(G.a,4));g.setIndex(G.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,atlasMat(TX.atlas,renderer.capabilities.isWebGL2));m.receiveShadow=HQ;scene.add(m)}
  window.__islandPalms=palms}
function islandBlocked(x,z,r){for(const s of ISLANDS){const d=Math.hypot(x-s[0],z-s[1]);if(d<s[2]+r)return true}return false}

/* ============ EDIFICIOS SOBRE LA CUESTA ============ */
const TINT=['#f3e6cc','#ecd4ac','#eab99b','#ddb07f','#f6f0e4','#ffffff','#e9cdb2','#f0dcb8','#dfc8a5','#f2d6c2','#e8c08f','#f7ead2','#e4b08e','#fbf6ec'];
const TINT_HOUSE=['#fbf9f3','#f8f3e8','#f2e6cb','#ecd3a4','#e4bf95','#eccdb0','#fbf9f3','#f0dfbd','#dcd3c4'];
function GB(){return{p:[],n:[],c:[],u:[],a:[],i:[]}}
let BSEED=0;function cellUV(ci){return[(ci%4)/4,1-(Math.floor(ci/4)+1)/8,BSEED,CTYPE[ci]||0]}
function quad(G,P4,nx,ny,nz,col,uv4,ci,ao){const L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;const v=G.p.length/3,A=cellUV(ci);for(let k=0;k<4;k++){G.p.push(P4[k*3],P4[k*3+1],P4[k*3+2]);G.n.push(nx,ny,nz);const d=ao&&k<2?.78:1;G.c.push(col.r*d,col.g*d,col.b*d);G.u.push(uv4[k*2],uv4[k*2+1]);G.a.push(A[0],A[1],A[2],A[3])}G.i.push(v,v+1,v+2,v,v+2,v+3)}
function wall(G,a,c,y0,y1,u0,u1,v0,v1,ci,col,sg,ao){const L=Math.hypot(c[0]-a[0],c[1]-a[1]);const nx=sg*(c[1]-a[1])/L,nz=-sg*(c[0]-a[0])/L;quad(G,[a[0],y0,a[1],c[0],y0,c[1],c[0],y1,c[1],a[0],y1,a[1]],nx,0,nz,col,[u0,v0,u1,v0,u1,v1,u0,v1],ci,ao)}
function polyRoof(G,pts,y,ci,col){let tris=null;try{tris=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[])}catch(e){}if(!tris||!tris.length)return;
  const v=G.p.length/3,A=cellUV(ci);for(const p of pts){G.p.push(p[0],y,p[1]);G.n.push(0,1,0);G.c.push(col.r,col.g,col.b);G.u.push(p[0]/4,p[1]/4);G.a.push(A[0],A[1],A[2],A[3])}for(const t of tris)G.i.push(v+t[0],v+t[1],v+t[2])}
function tri(G,a,b,c,ci,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz)||1;if(ny<0){nx=-nx;ny=-ny;nz=-nz}
  nx/=L;ny/=L;nz/=L;const hl=Math.hypot(nx,nz)*3||1,hx=nz/hl||0,hz=-nx/hl||0,sx=-ny*nx/hl,sz=-ny*nz/hl,sy=(nx*nx+nz*nz)/hl;const v=G.p.length/3,A=cellUV(ci);for(const p of [a,b,c]){G.p.push(p[0],p[1],p[2]);G.n.push(nx,ny,nz);G.c.push(col.r,col.g,col.b);G.u.push(p[0]*hx+p[2]*hz,(p[0]*sx+p[1]*sy+p[2]*sz));G.a.push(A[0],A[1],A[2],A[3])}G.i.push(v,v+1,v+2)}
function hipRoof(G,pts,h,col,TC){TC=TC||CELL.TEJA;let best=0,ux=1,uz=0;for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>best){best=L;ux=(b[0]-a[0])/L;uz=(b[1]-a[1])/L}}
  const vx=-uz,vz=ux;let cx=0,cz=0;for(const p of pts){cx+=p[0]/4;cz+=p[1]/4}let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of pts){const u=(p[0]-cx)*ux+(p[1]-cz)*uz,v=(p[0]-cx)*vx+(p[1]-cz)*vz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
  const hwid=(v1-v0)/2,mv=(v0+v1)/2,mu=(u0+u1)/2,half=Math.max(0,(u1-u0)/2-hwid),rise=Math.min(hwid*.55,3.2);
  const R1=[cx+ux*(mu-half)+vx*mv,h+rise,cz+uz*(mu-half)+vz*mv],R2=[cx+ux*(mu+half)+vx*mv,h+rise,cz+uz*(mu+half)+vz*mv];
  const E=pts.map(p=>{const dx=p[0]-cx,dz=p[1]-cz,L=Math.hypot(dx,dz)||1;return[p[0]+dx/L*.35,h-.12,p[1]+dz/L*.35]});const nearR=p=>((p[0]-cx)*ux+(p[2]-cz)*uz)<mu?R1:R2;
  for(let i=0;i<4;i++){const a=E[i],b=E[(i+1)%4],ra=nearR(a),rb=nearR(b);if(ra===rb)tri(G,a,b,ra,TC,col);else{tri(G,a,b,rb,TC,col);tri(G,a,rb,ra,TC,col)}}}
const FACX=[];const ROOFDET={tank:[],ac:[],cas:[],casC:[],solar:[],posts:[]};
function interiorPoint(b,R,m){for(let k=0;k<8;k++){const x=b.x0+m+R()*(b.x1-b.x0-2*m),z=b.z0+m+R()*(b.z1-b.z0-2*m);if(!pipf(x,z,b.p))continue;let ok=true;const p=b.p;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(distSeg(x,z,p[j],p[j+1],p[i],p[i+1])<m){ok=false;break}if(ok)return[x,z]}return null}
function seaNear(x,z,r){for(let a=0;a<8;a++)if(isSea(x+Math.cos(a*.785)*r,z+Math.sin(a*.785)*r))return true;return false}
let SHOPUP=0;function buildBuildings(webgl2){
  const CH=256,CW=Math.ceil(WM/CH),map=new Map();const getG=b=>{const k=clamp(Math.floor((b.z0+b.z1)/2/CH),0,99)*CW+clamp(Math.floor((b.x0+b.x1)/2/CH),0,CW-1);let g=map.get(k);if(!g){g=GB();map.set(k,g)}return g};
  const col=new THREE.Color(),stone=new THREE.Color('#d8cdb8');
  // alturas de todos los edificios antes de levantar paredes: hace falta saber cuánto tapa el vecino
  let PCALLE=0,PCMAX=0;const PCP=[];for(const b of BL){let hx=-1e9,hn=1e9;for(let i=0;i<b.p.length;i+=2){const y=H(b.p[i],b.p[i+1]);if(y>hx)hx=y;if(y<hn)hn=y}
    /* planta baja a la cota de la calle: el suelo de la calle (rebajado al trazar la calzada) puede quedar más bajo en mitad de una fachada que en sus
       esquinas (calle sin salida que muere en la fachada, calle que pasa en vaguada): se mira también el terreno a lo largo de las paredes pegadas a una
       calzada, no solo en los vértices (antes quedaba un zócalo liso de hasta 1,5 m entre la calle y los escaparates) */
    let hs=hn;if(b.kind!==6)for(let i=0,n=b.p.length/2;i<n;i++){const ax=b.p[i*2],az=b.p[i*2+1],j=(i+1)%n,cx=b.p[j*2],cz=b.p[j*2+1],L=Math.hypot(cx-ax,cz-az);
      for(let s=1.5;s<L-.5;s+=1.5){const x=ax+(cx-ax)*s/L,z=az+(cz-az)*s/L,y=H(x,z);if(y<hs-.05){const rn=roadNear(x,z,0,7,false);if(rn&&rn.d<2.5)hs=y}}}
    if(hs<hn-.05&&hn>hx-2.2){const nb=Math.max(hs,hx-2.2);PCALLE++;PCMAX=Math.max(PCMAX,hn-nb);PCP.push([Math.round((b.x0+b.x1)/2),Math.round((b.z0+b.z1)/2),+(hn-nb).toFixed(2)])}
    b._B=Math.max(hs,hx-2.2);
    /* bajos comerciales en ladera (locales a pie de calle): el suelo de la tienda va a la cota de la acera baja y la parte de atrás queda metida en el cerro,
       con la cubierta a la altura de la calle alta (antes el edificio se subía hasta 2,2 m y los escaparates quedaban sobre un zócalo) */
    if(hx-hn>1&&hx-hn<=8&&b.kind===3&&b.lv<=3&&((b.area<1800&&b.lv<=2)||b.use===42)){let lx=0,lz=0;for(let i=0;i<b.p.length;i+=2)if(H(b.p[i],b.p[i+1])===hn){lx=b.p[i];lz=b.p[i+1]}
      const rn=roadNear(lx,lz,0,7,false);if(rn&&rn.d<10){b._B=hn+.05;if(b._B+b.h<hx+.3)b.h=hx+.3-b._B;b.slopeShop=1}}
    /* al revés: local en poca pendiente cuyo frente (la parte alta) da a la calle y la trasera queda más baja: la planta baja va a la cota de
       la acera y detrás sale zócalo (antes se apoyaba en la esquina baja de atrás y la tierra de delante tapaba hasta 1,5 m de escaparate) */
    if(!b.slopeShop&&hx-hn>.4&&hx-hn<=1.6&&b.kind===3&&b.lv<=3&&((b.area<1800&&b.lv<=2)||b.use===42)){let ux=0,uz=0,lx=0,lz=0;for(let i=0;i<b.p.length;i+=2){const y=H(b.p[i],b.p[i+1]);if(y===hx){ux=b.p[i];uz=b.p[i+1]}if(y===hn){lx=b.p[i];lz=b.p[i+1]}}
      const ru=roadNear(ux,uz,0,7,false),rl=roadNear(lx,lz,0,7,false);if(ru&&ru.d<6&&(!rl||rl.d>ru.d+3)){b._B=hx-.05;b.frontUp=1;SHOPUP++}}
    // edificios del muelle: la planta baja a la cota del muelle aunque por detrás se metan en la ladera (como los reales, adosados al cerro)
    if(PMASK&&hn<=PDECK+.05&&portBld((b.x0+b.x1)/2,(b.z0+b.z1)/2))b._B=PDECK;b._top=b._B+b.h}
  console.log('env planta calle',PCALLE,+PCMAX.toFixed(2),JSON.stringify(PCP.sort((a,b)=>b[2]-a[2]).slice(0,8)));
  /* tramos de pared compartidos con el edificio de al lado (medianeras): no se dibujan hasta la altura del vecino.
     Dos caras en el mismo plano se pelean por pintarse y eso daba los parpadeos de textura y de sombra */
  let onx=0,onz=0;const cover=(b,a,c)=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,out=[];const gx0=clamp(Math.floor((Math.min(a[0],c[0])-1)/GC),0,GWc-1),gx1=clamp(Math.floor((Math.max(a[0],c[0])+1)/GC),0,GWc-1),gz0=clamp(Math.floor((Math.min(a[1],c[1])-1)/GC),0,GHc-1),gz1=clamp(Math.floor((Math.max(a[1],c[1])+1)/GC),0,GHc-1);const seen=new Set();
    for(let gz=gz0;gz<=gz1;gz++)for(let gx=gx0;gx<=gx1;gx++){const l=GBL[gz*GWc+gx];if(!l)continue;for(const N of l){if(N===b||seen.has(N)||N.kind===6)continue;seen.add(N);const q=N.p,n=q.length/2;
      for(let i=0;i<n;i++){const px=q[i*2],pz=q[i*2+1],j=(i+1)%n,qx=q[j*2],qz=q[j*2+1];const d1=Math.abs((px-a[0])*dz-(pz-a[1])*dx),d2=Math.abs((qx-a[0])*dz-(qz-a[1])*dx);if(d1>.35||d2>.35)continue;
        const t1=((px-a[0])*dx+(pz-a[1])*dz)/L,t2=((qx-a[0])*dx+(qz-a[1])*dz)/L,lo=Math.max(0,Math.min(t1,t2)),hi=Math.min(1,Math.max(t1,t2));if((hi-lo)*L>.3){const tm=(lo+hi)/2,mx=a[0]+(c[0]-a[0])*tm+onx*.35,mz=a[1]+(c[1]-a[1])*tm+onz*.35;if(ptIn(N.p,mx,mz))out.push([lo,hi,N._top]);
          // pared que coincide con la de otro edificio solapado (las dos miran hacia fuera): solo se pinta una
          else if(ptIn(N.p,mx-onx*.7,mz-onz*.7)&&(N._top>b._top+.05||(Math.abs(N._top-b._top)<=.05&&N.idx<b.idx)))out.push([lo,hi,N._top])}}}}return out};
  const ptIn=(p,x,z)=>{let c=false;const n=p.length/2;for(let i=0,j=n-1;i<n;j=i++){const ax=p[i*2],az=p[i*2+1],bx=p[j*2],bz=p[j*2+1];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c}return c};
  let shared=0;
  for(const b of BL){const G=getG(b);const n=b.p.length/2;const pts=[];for(let i=0;i<n;i++){const x=b.p[i*2],z=b.p[i*2+1],q=pts[pts.length-1];if(!q||Math.hypot(q[0]-x,q[1]-z)>.05)pts.push([x,z])}
    if(pts.length>2&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<.05)pts.pop();if(pts.length<3)continue;
    let ar=0;for(let i=0,j=pts.length-1;i<pts.length;j=i++)ar+=pts[j][0]*pts[i][1]-pts[i][0]*pts[j][1];const sg=ar>0?1:-1;
    const gh_=pts.map(p=>H(p[0],p[1]));let hmax=-1e9,hmin=1e9;for(const q of gh_){hmax=Math.max(hmax,q);hmin=Math.min(hmin,q)}b.hb=hmax;b.hmin=hmin;
    BSEED=Math.abs(b.seed|0)%241;const R=lcg(b.seed),kind=b.kind,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,B=b._B,top=B+b.h;b.top=top;b.hb=B;
    if(kind===6){col.set('#e8e2d6');polyRoof(G,pts,B+2.75,CELL.PLAIN,col);polyRoof(G,pts,B+2.6,CELL.PLAIN,col);for(let i=0;i<Math.min(pts.length,8);i++)ROOFDET.posts.push([pts[i][0],gh_[i]+1.3,pts[i][1]]);continue}
    b.inv=kind===2&&b.area>1200;// invernadero (Catastro): plástico blanco, no un bloque marrón
    // bajos comerciales que el Catastro clasifica como industriales (fila de bares y tiendas): fachada de locales, no de nave
    b.comm=kind===3&&b.area<1800&&b.lv<=2;
    /* estilo según la ficha del Catastro: uso (vivienda, comercio, oficinas, equipamiento), año de construcción y nº de viviendas */
    const Y=b.year||1990,office=b.use===41,retail=b.use===42,pub=b.use===43;if(retail&&kind===3&&b.lv<=3)b.comm=true;
    const PS=pubStyle(b);if(PS){b.comm=false}
    const house=!PS&&((kind===0&&b.lv<=3&&b.area<500)||(b.use===1&&b.dw===1&&b.lv<=2&&b.area<900)),ind=kind===3&&!b.comm&&!retail&&!office&&!pub&&!(PS&&b.pubT!=="sports"),beach=!house&&!ind&&b.lv>=3&&seaNear(cx,cz,90);
    // paleta por época: años 60-70 cal y ocres; 80-90 ocres, salmón y ladrillo; 2000 en adelante blanco y gris claro
    const TOLD=['#f1e9d6','#e6d2a4','#dcbd82','#e9d8b4','#d9ae74','#cfd6d0','#e2bfa2'],TMID=['#ecdab4','#e0bd82','#dc9c78','#cf9a5e','#dfb692','#e8cb94','#d28f69','#e9c0a6','#f3ecdf','#c9b08a'],TNEW=['#f8f6f1','#f1ede4','#dcd8cf','#ebe2d2','#c9c6bf','#e6d9c2','#f8f6f1'];
    const pal=Y<1980?TOLD:Y<2000?TMID:TNEW;
    const tint=new THREE.Color(PS?PS.tint:b.inv?'#f2f4f3':ind?'#e4e6e7':portBld(cx,cz)?'#f8f7f3':pub?['#f1e3c4','#e9d1a5','#f4ead7'][Math.floor(R()*3)]:office?'#e6e9ec':house?(Y<1990?TINT_HOUSE[Math.floor(R()*TINT_HOUSE.length)]:TNEW[Math.floor(R()*TNEW.length)]):pal[Math.floor(R()*pal.length)]);
    const RF=lcg(b.seed*13+5),pk=a=>a[Math.floor(RF()*a.length)];// variedad de fachada (serie aparte: no mueve lo demás)
    const up=PS?CELL[PS.up]:ind?CELL.METAL:office?CELL.OFFICE:house?pk([CELL.HOUSEUP,CELL.HOUSEUP2,CELL.HOUSEUP]):pub?CELL.APT2:beach?(Y>=1995&&R()<.65?pk([CELL.GLASS,CELL.GLASS2]):pk([CELL.APT,CELL.APT4,CELL.APT3])):Y>=2005?(R()<.4?pk([CELL.GLASS,CELL.GLASS2]):CELL.APT3):(Y<1985&&b.lv<=6&&R()<.34)?pk([CELL.BRICK,CELL.BRICK2]):Y<1980?pk([CELL.APT2,CELL.APT2,CELL.GALERIA]):pk([CELL.APT,CELL.APT4,CELL.APT2,CELL.APT,CELL.GALERIA]);
    const isG=up===CELL.GLASS||up===CELL.GLASS2,isA=up===CELL.APT||up===CELL.APT3||up===CELL.APT4;
    const terr=beach||(isA&&R()<.45),railT=isG||(up===CELL.APT3&&R()<.5)?1:(R()<.75?0:2);
    const shopA=pk([CELL.SHOP,CELL.SHOP2,CELL.SHOP3,CELL.SHOP3,CELL.SHOP4]),portal=Y<1990&&RF()<.5?CELL.PORTAL2:CELL.PORTAL,blind=b.lv>=2&&!house?CELL.PLAIN2:CELL.PLAIN,hdn=RF()<.35?CELL.HOUSEDN2:CELL.HOUSEDN,zoc=RF()<.45?CELL.STONE:CELL.PLAIN,gh=kind===2?3:Math.min(3.2,b.h);b.edges=[];
    let acc=0;
    for(let i=0;i<pts.length;i++){const a=pts[i],c=pts[(i+1)%pts.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;const u0=acc/6,u1=(acc+L)/6;acc+=L;
      const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,nx=sg*(c[1]-a[1])/L,nz=-sg*(c[0]-a[0])/L,rn=roadNear(mx+nx*3,mz+nz*3,1,6,false),street=rn&&rn.d<12&&L>3;
      const E={a,c,L,nx,nz,street,u0:acc-L};b.edges.push(E);
      let gc=CELL.PLAIN;
      if(b.inv)gc=CELL.PLAIN;else if(PS)gc=street?(b.pubT==='marketplace'||b.pubT==='cinema'?CELL.SHOP2:portal):CELL.APT2;else if(ind)gc=street?CELL.GARAGE:CELL.METAL;else if(kind===2)gc=street&&R()<.5?CELL.GARAGE:CELL.PLAIN;else if(house)gc=street?hdn:(L>4?up:CELL.PLAIN);
      else if(street)gc=b.comm?(R()<.85?shopA:portal):b.lv>=3&&R()<.75?shopA:(R()<.6?portal:CELL.GARAGE);else gc=b.lv>=3?blind:CELL.APT2;E.gc=gc;
      const ha=gh_[i],hc=gh_[(i+1)%pts.length];
      onx=nx;onz=nz;const cv=kind===6?[]:cover(b,a,c);
      // zócalo hasta el punto más bajo del terreno a lo largo de la pared (no solo en las esquinas)
      let hlow=Math.min(ha,hc);for(let s=2;s<L;s+=2){const y=H(a[0]+(c[0]-a[0])*s/L,a[1]+(c[1]-a[1])*s/L);if(y<hlow)hlow=y}
      // zócalo / muro de contención en la parte baja de la cuesta (siempre: aunque la pared sea medianera, por debajo no hay vecino que la tape)
      if(B-hlow>.05){const ix=cv.length?-nx*.04:0,iz=cv.length?-nz*.04:0,yb=hlow-.5;quad(G,[a[0]+ix,yb,a[1]+iz,c[0]+ix,yb,c[1]+iz,c[0]+ix,B,c[1]+iz,a[0]+ix,B,a[1]+iz],nx,0,nz,stone,[u0,0,u1,0,u1,(B-yb)/3,u0,(B-yb)/3],zoc,true)}
      if(!cv.length){
      wall(G,a,c,B,B+gh,u0,u1,0,.995,gc,tint,sg,true);
      if(b.h>gh+.1)wall(G,a,c,B+gh,top,u0,u1,0,(b.h-gh)/3,up,tint,sg,false);
      if(!house&&!ind&&kind!==2)wall(G,a,c,top,top+.9,u0,u1,0,.3,CELL.PLAIN,tint,sg,false)}
      else{shared++;E.street=false;E.shared=true;const cuts=[0,1];for(const q of cv)cuts.push(q[0],q[1]);cuts.sort((x,y)=>x-y);const par=!house&&!ind&&kind!==2;
        for(let k=0;k<cuts.length-1;k++){const t0=cuts[k],t1=cuts[k+1];if(t1-t0<1e-3)continue;const tm=(t0+t1)/2;let ch=-1e9;for(const q of cv)if(tm>=q[0]&&tm<=q[1]&&q[2]>ch)ch=q[2];
          const A=[a[0]+(c[0]-a[0])*t0,a[1]+(c[1]-a[1])*t0],C=[a[0]+(c[0]-a[0])*t1,a[1]+(c[1]-a[1])*t1],U0=u0+(u1-u0)*t0,U1=u0+(u1-u0)*t1;
          if(ch<B+.2){wall(G,A,C,B,B+gh,U0,U1,0,.995,gc,tint,sg,true);if(b.h>gh+.1)wall(G,A,C,B+gh,top,U0,U1,0,(b.h-gh)/3,up,tint,sg,false);if(par)wall(G,A,C,top,top+.9,U0,U1,0,.3,CELL.PLAIN,tint,sg,false);continue}
          const y0=ch+.02;if(y0<B+gh)wall(G,A,C,y0,B+gh,U0,U1,(y0-B)/gh*.995,.995,blind,tint,sg,false);
          if(b.h>gh+.1&&y0<top){const ya=Math.max(y0,B+gh);wall(G,A,C,ya,top,U0,U1,(ya-B-gh)/3,(b.h-gh)/3,blind,tint,sg,false)}
          if(par&&y0<top+.9){const ya=Math.max(y0,top);wall(G,A,C,ya,top+.9,U0,U1,0,.3,CELL.PLAIN,tint,sg,false)}}}}
    if(!ind&&kind!==2)FACX.push({b,B,gh,top,up,terr,railT,tint,house});
    // cada tejado a una cota ligeramente distinta: si dos parcelas se solapan sus tejados no se pelean (parpadeo)
    const re=.02+(b.idx%9)*.006;
    if(house&&pts.length===4&&b.area<400&&(Y<1995||R()<.35)){hipRoof(G,pts,top,col.set(['#ffffff','#f2e4d8','#e8d6c6','#fff2e6'][b.idx%4]),b.idx%3?CELL.TEJA:CELL.TEJA2);polyRoof(G,pts,top,CELL.PLAIN,tint)}
    else if(house){polyRoof(G,pts,top+re,R()<(Y<1990?.7:.25)&&b.idx%2?CELL.TEJA:CELL.AZOTEA,col.set('#f4efe8'));for(let i=0;i<pts.length;i++){const a=pts[i],c=pts[(i+1)%pts.length];if(Math.hypot(c[0]-a[0],c[1]-a[1])>.05)wall(G,a,c,top,top+.5,0,1,0,.15,CELL.PLAIN,tint,sg,false)}}
    else if(ind)polyRoof(G,pts,top+re,CELL.GRAVEL,col.set('#d0d0cc'));
    else if(b.inv)polyRoof(G,pts,top+re,CELL.PLAIN,col.set('#eef0ee'));
    else{polyRoof(G,pts,top+re,kind===2?CELL.GRAVEL:b.idx%5<3?CELL.AZOTEA:CELL.AZOTEA2,col.set(['#ffffff','#efe6dc','#dcd8d0','#f6eee4'][b.idx%4]));
      if(b.area>60&&kind!==2){const nt=1+Math.floor(R()*Math.min(4,b.area/120));for(let k=0;k<nt;k++){const q=interiorPoint(b,R,1.2);if(q)ROOFDET.tank.push([q[0],top+.6,q[1],R()*3])}
        const na=Math.floor(R()*3);for(let k=0;k<na;k++){const q=interiorPoint(b,R,1);if(q)ROOFDET.ac.push([q[0],top+.3,q[1],R()*3])}
        if(b.lv>=3){const q=interiorPoint(b,R,2.2);if(q){ROOFDET.cas.push([q[0],top+1.1,q[1],R()*3]);ROOFDET.casC.push(tint.clone())}}}}
    if(house&&R()<.25){const q=interiorPoint(b,R,1.5);if(q&&!(pts.length===4&&b.area<400))ROOFDET.solar.push([q[0],top+.45,q[1],R()*3])}}
  console.log('env medianeras',shared);buildFacadeExtras();
  const mat=atlasMatPBR(TX.atlas,webgl2);
  for(const G of map.values()){if(!G.i.length)continue;const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(G.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));g.setAttribute('atl',new THREE.Float32BufferAttribute(G.a,4));g.setIndex(G.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mat);if(HQ){m.castShadow=true;m.receiveShadow=true}scene.add(m)}
  const vc=new THREE.MeshLambertMaterial({vertexColors:true});
  instanced(mergeParts([[cylG(.48,.48,1.15,8),0,0,0,0,0,0,1,1,1,'#f2f2f0'],[cylG(.12,.12,.1,5),0,.62,0,0,0,0,1,1,1,'#d8d8d8'],[boxG(1,.1,1),0,-.62,0,0,0,0,1,1,1,'#9a9a9a']]),vc,ROOFDET.tank);
  instanced(mergeParts([[boxG(.85,.55,.45),0,0,0,0,0,0,1,1,1,'#d9dcdc'],[cylG(.17,.17,.02,6),.15,0,.23,Math.PI/2,0,0,1,1,1,'#555']]),vc,ROOFDET.ac);
  instanced(mergeParts([[boxG(2.6,2.2,2.4),0,0,0,0,0,0,1,1,1,'#ffffff'],[boxG(.9,1.9,.05),0,-.15,1.21,0,0,0,1,1,1,'#7a5a3a']]),new THREE.MeshLambertMaterial({vertexColors:true}),ROOFDET.cas,ROOFDET.casC);
  instanced(mergeParts([[boxG(1.7,.05,1),0,0,0,-.5,0,0,1,1,1,'#1d3550'],[boxG(.05,.5,.05),0,-.2,-.3,0,0,0,1,1,1,'#999']]),vc,ROOFDET.solar);
  instanced(cylG(.08,.08,2.6,6),M(0xe0dbd0),ROOFDET.posts);
  // invernaderos
  const GH=GB();col.set('#f2f3f1');
  /* los invernaderos de OSM no se recortaban contra las calles (como los edificios del Catastro, roadBldFix): una calle que cruza
     el polígono pasaba por DEBAJO del techo de plástico y parecía un túnel. Ahora se apartan de la calzada (+1 m) o se parten por ella */
  const INVP=[];let invCut=0;for(const a of WD.areas){if(a[0]!==5)continue;const p0=fixPoly(dec(a,2));if(p0.length<6)continue;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<p0.length;i+=2){x0=Math.min(x0,p0[i]);x1=Math.max(x1,p0[i]);z0=Math.min(z0,p0[i+1]);z1=Math.max(z1,p0[i+1])}
    const P=roadBldFix(p0,2,x0,z0,x1,z1,1);if(P.length!==1||P[0]!==p0)invCut++;INVP.push(...P)}
  console.log('env invernaderos OSM recortados',invCut,'piezas',INVP.length);
  for(const p of INVP){const pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i],p[i+1]]);if(pts.length<3)continue;
    let ar=0;for(let i=0,j=pts.length-1;i<pts.length;j=i++)ar+=pts[j][0]*pts[i][1]-pts[i][0]*pts[j][1];const sg=ar>0?1:-1;let acc=0,hm=-1e9;for(const q of pts)hm=Math.max(hm,H(q[0],q[1]));
    for(let i=0;i<pts.length;i++){const A=pts[i],C=pts[(i+1)%pts.length],L=Math.hypot(C[0]-A[0],C[1]-A[1]);if(L<.05)continue;const ha=H(A[0],A[1]),hc=H(C[0],C[1]);
      quad(GH,[A[0],ha-.3,A[1],C[0],hc-.3,C[1],C[0],hm+3.4,C[1],A[0],hm+3.4,A[1]],sg*(C[1]-A[1]),0,-sg*(C[0]-A[0]),col,[acc/6,0,(acc+L)/6,0,(acc+L)/6,1.1,acc/6,1.1],CELL.PLAIN,false);acc+=L}
    polyRoof(GH,pts,hm+3.4,CELL.PLAIN,col)}
  if(GH.i.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(GH.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(GH.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(GH.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(GH.u,2));g.setAttribute('atl',new THREE.Float32BufferAttribute(GH.a,4));g.setIndex(GH.i);g.computeBoundingSphere();const gm=atlasMat(TX.atlas,webgl2);gm.transparent=true;gm.opacity=.85;scene.add(new THREE.Mesh(g,gm))}}

/* ============ RÓTULOS DE NEGOCIOS REALES (OpenStreetMap) ============ */
const SIGNCOL={restaurant:['#7a1f1f','#fff3d6'],cafe:['#3b2416','#f7e2c4'],bar:['#1d1d1d','#ffcf5a'],ice_cream:['#f9d2e3','#a0225c'],fuel:['#0b5a2c','#ffffff'],supermarket:['#0f5aa6','#ffffff'],bank:['#123a6b','#ffffff'],pharmacy:['#1d8a3c','#ffffff'],hotel:['#20314f','#e7c873'],fast_food:['#b71c1c','#ffd54f'],dentist:['#ffffff','#0b6fa4'],clinic:['#ffffff','#127a3a'],doctors:['#ffffff','#127a3a'],veterinary:['#ffffff','#2e7d32'],bakery:['#6d3b14','#ffe0b2'],butcher:['#8e1b1b','#ffffff'],optician:['#ffffff','#263238'],clothes:['#111111','#ffffff'],cinema:['#1a1a2e','#ffcc00'],post_office:['#ffcc00','#003f87'],gambling:['#4a148c','#ffd54f'],lottery:['#ffffff','#c62828'],insurance:['#c62828','#ffffff'],estate_agent:['#ffffff','#e53935'],mobile_phone:['#e30613','#ffffff'],telecommunication:['#019df4','#ffffff'],marketplace:['#f1e3c6','#5b3a1a'],library:['#f4efe6','#2b3a55']};
/* colores de marca reales (solo el nombre en sus colores corporativos; sin logotipos) */
const BRANDCOL={'mercadona':['#0d7a3c','#ffffff'],'lidl':['#0050aa','#fff000'],'dia':['#e30613','#ffffff'],'carrefour':['#ffffff','#004e9f'],'consum':['#f57c00','#ffffff'],'supercor':['#00883b','#ffffff'],'bbva':['#004481','#ffffff'],'caixabank':['#007eae','#ffffff'],'unicaja banco':['#00953b','#ffffff'],'cajamar':['#00a19a','#ffffff'],"mcdonald's":['#da291c','#ffc72c'],'burger king':['#d62300','#ffaa00'],'correos':['#ffcc00','#002d72'],'kiabi':['#5c2d91','#ffffff'],'jysk':['#143c8c','#ffffff'],'rossmann':['#c8102e','#ffffff'],'obramat':['#ffd100','#1a1a1a'],'repsol':['#ff8200','#ffffff'],'bp':['#007f00','#ffe600'],'moeve':['#00a19b','#ffffff'],'phonehouse':['#e2001a','#ffffff'],'tecnocasa':['#ffffff','#e2001a'],'mapfre':['#d81e05','#ffffff'],'orenes':['#2d1457','#ffd54f']};

function signTex(txt,kind){const W=1024,Hh=192,c=cvs(W,Hh),g=c.getContext('2d');const k=BRANDCOL[String(txt).toLowerCase()]||SIGNCOL[kind]||['#f5f2ea','#1c2a3a'];
  const gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,k[0]);gr.addColorStop(.5,k[0]);gr.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=k[0];g.fillRect(0,0,W,Hh);g.fillStyle=gr;g.fillRect(0,0,W,Hh);
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,W,10);g.strokeStyle='#2a2a2a';g.lineWidth=10;g.strokeRect(5,5,W-10,Hh-10);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=3;g.strokeRect(16,16,W-32,Hh-32);
  const ic=kind==='pharmacy'?150:0;let fs=118;const F=s=>`900 ${s}px "Arial Black",system-ui,Arial`;g.font=F(fs);while(g.measureText(txt).width>W-70-ic&&fs>30){fs-=3;g.font=F(fs)}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(0,0,0,.45)';g.fillText(txt,W/2+ic/2+4,Hh/2+7);g.fillStyle=k[1];g.fillText(txt,W/2+ic/2,Hh/2+3);
  if(kind==='pharmacy'){g.fillStyle='#22e35a';g.fillRect(40,70,110,40);g.fillRect(75,35,40,110)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
/* material de rótulo retroiluminado (se lee de día y brilla de noche) */
function signMat(tex){return new THREE.MeshLambertMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.42})}
const SHOPS=[],SBACK=[];
function shopTex(){if(TX.shopf)return TX.shopf;const W=256,Hh=256,c=cvs(W,Hh),g=c.getContext('2d');g.fillStyle='#3a3d40';g.fillRect(0,0,W,Hh);
  const gr=g.createLinearGradient(0,30,0,Hh);gr.addColorStop(0,'#fff1d2');gr.addColorStop(.55,'#e9c992');gr.addColorStop(1,'#8a6a45');g.fillStyle=gr;g.fillRect(10,14,W-20,Hh-14);
  g.fillStyle='rgba(60,40,25,.55)';for(let i=0;i<5;i++)g.fillRect(24+i*44,150+(i%2)*14,30,Hh-160);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(18,96,W-36,5);g.fillRect(18,140,W-36,5);
  g.fillStyle='rgba(30,30,35,.85)';g.fillRect(W*.62,40,W*.3,Hh-40);g.fillStyle='rgba(255,236,200,.85)';g.fillRect(W*.65,52,W*.24,Hh-56);g.fillStyle='#bbb';g.fillRect(W*.66,150,8,30);
  g.strokeStyle='#26282a';g.lineWidth=8;g.strokeRect(10,14,W-20,Hh-14);g.beginPath();g.moveTo(W*.62,14);g.lineTo(W*.62,Hh);g.stroke();
  const lg=g.createLinearGradient(0,0,W,Hh);lg.addColorStop(0,'rgba(255,255,255,.35)');lg.addColorStop(.35,'rgba(255,255,255,0)');lg.addColorStop(.6,'rgba(255,255,255,.12)');lg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lg;g.fillRect(10,14,W-20,Hh-14);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return TX.shopf=t}
/* escaparate iluminado bajo cada rótulo + caja del rótulo */
function addShopfront(e,b,t,w,hgt){const ux=(e.c[0]-e.a[0])/e.L,uz=(e.c[1]-e.a[1])/e.L,x=e.a[0]+ux*t+e.nx*.1,z=e.a[1]+uz*t+e.nz*.1,ry=Math.atan2(e.nx,e.nz);
  SBACK.push([e.a[0]+ux*t+e.nx*.06,b.hb+2.5+hgt/2,e.a[1]+uz*t+e.nz*.06,ry,w+.16,hgt+.16]);const sw=Math.min(w+.6,e.L-.8);if(sw>1.6)SHOPS.push([x,b.hb+1.25,z,ry,sw,2.4])}
/* terrazas de los bares: mesas, sillas y sombrillas en la acera, delante del local */
const TERR={t:[],c:[],u:[],uc:[]};const TCOL=['#f4f4f0','#1f5f9e','#c0392b','#2e7d32','#f2c14e','#3b3b3b'];
function addTerrace(e,b,t,w,kind){if(!/^(bar|cafe|restaurant|ice_cream|fast_food|pub)$/.test(kind||''))return;const ux=(e.c[0]-e.a[0])/e.L,uz=(e.c[1]-e.a[1])/e.L;const col=new THREE.Color(TCOL[(b.seed>>>3)%TCOL.length]);
  const nT=Math.max(1,Math.min(4,Math.floor(Math.min(w+2,e.L-1)/2.4)));for(let k=0;k<nT;k++){const a=t+(k-(nT-1)/2)*2.4;for(const d of [1.9,3.6]){const x=e.a[0]+ux*a+e.nx*d,z=e.a[1]+uz*a+e.nz*d;
    if(!roadFree(x,z,1)||blockedAt(x,z,.5))continue;const y=H(x,z)+.17;TERR.t.push([x,y,z,0]);for(const s of [-1,1])TERR.c.push([x+ux*.55*s,y,z+uz*.55*s,Math.atan2(-ux*s,-uz*s)]);
    if((k+(d>2?1:0))%2===0){TERR.u.push([x,y,z,0]);TERR.uc.push(col)}}}}
function buildTerraces(){if(!TERR.t.length)return 0;
  const tg=hc('tbl',()=>{const a=new THREE.CylinderGeometry(.36,.36,.03,14);a.translate(0,.74,0);const l=new THREE.CylinderGeometry(.03,.05,.74,6);l.translate(0,.37,0);const f=new THREE.CylinderGeometry(.22,.22,.02,10);f.translate(0,.01,0);return mergeG([a,l,f])});
  const cg=hc('chr',()=>{const s=new THREE.BoxGeometry(.42,.04,.42);s.translate(0,.45,0);const bk=new THREE.BoxGeometry(.42,.42,.04);bk.translate(0,.67,-.2);const ls=[];for(const[x,z]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]]){const l=new THREE.CylinderGeometry(.015,.015,.45,4);l.translate(x,.225,z);ls.push(l)}return mergeG([s,bk,...ls])});
  const ug=hc('umb',()=>{const c=new THREE.ConeGeometry(1.35,.5,10,1,true);c.translate(0,2.35,0);const p=new THREE.CylinderGeometry(.025,.025,2.35,6);p.translate(0,1.17,0);const bs=new THREE.CylinderGeometry(.2,.22,.08,10);bs.translate(0,.04,0);return mergeG([c,p,bs])});
  instanced(tg,M(0xd9d9d6),TERR.t);instanced(cg,M(0x5a5f66),TERR.c);instanced(ug,new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide}),TERR.u,TERR.uc);return TERR.t.length}
function buildShopfronts(){if(SHOPS.length){const g=new THREE.PlaneGeometry(1,1);const m=new THREE.MeshLambertMaterial({map:shopTex(),emissive:0xffffff,emissiveMap:shopTex(),emissiveIntensity:.35});
    const im=new THREE.InstancedMesh(g,m,SHOPS.length),o=new THREE.Object3D();SHOPS.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.rotation.set(0,s[3],0);o.scale.set(s[4],s[5],1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});scene.add(im)}
  if(SBACK.length){const g=new THREE.BoxGeometry(1,1,.1);const m=new THREE.MeshLambertMaterial({color:0x2b2d30});const im=new THREE.InstancedMesh(g,m,SBACK.length),o=new THREE.Object3D();
    SBACK.forEach((s,i)=>{o.position.set(s[0],s[1],s[2]);o.rotation.set(0,s[3],0);o.scale.set(s[4],s[5],1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});scene.add(im)}console.log('env terrazas',buildTerraces())}
/* rótulos de negocios reales: todos en unas pocas texturas-atlas (cada una 4×21 rótulos) y una malla por atlas */
const SATL={list:[],cur:null,n:0};
function satlCell(txt,kind){if(!SATL.cur||SATL.cur.n>=84){const c=cvs(2048,2048);SATL.cur={c,g:c.getContext('2d'),n:0,q:[]};SATL.list.push(SATL.cur)}const A=SATL.cur,k=A.n++,cx=(k%4)*512,cy=Math.floor(k/4)*96;
  const t=signTex(txt,kind);A.g.drawImage(t.image,cx,cy,512,96);t.dispose();return{A,u0:cx/2048,u1:(cx+512)/2048,v0:1-(cy+96)/2048,v1:1-cy/2048}}
function satlFinish(){for(const A of SATL.list){if(!A.q.length)continue;const P=[],N=[],U=[],I=[];for(const q of A.q){const [x,y,z,ry,w,h,c]=q,cs=Math.cos(ry),sn=Math.sin(ry),ux=cs,uz=-sn,nx=Math.sin(ry),nz=Math.cos(ry),b=P.length/3;
      for(const [a,bb,uu,vv] of [[-w/2,-h/2,c.u0,c.v0],[w/2,-h/2,c.u1,c.v0],[w/2,h/2,c.u1,c.v1],[-w/2,h/2,c.u0,c.v1]]){P.push(x+ux*a,y+bb,z+uz*a);N.push(nx,0,nz);U.push(uu,vv)}I.push(b,b+1,b+2,b,b+2,b+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const t=new THREE.CanvasTexture(A.c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=new THREE.Mesh(g,signMat(t));m.matrixAutoUpdate=false;scene.add(m);A.c=null}SATL.list.length=0;SATL.cur=null}
/* busca en la fachada más cercana un hueco libre para el rótulo (varios negocios por fachada, sin solaparse) */
const BIGK=/^(supermarket|department_store|mall|doityourself|furniture|sports|car|garden_centre|hardware|variety_store)$/;
function placeSign(x,z,txt,kind,maxd){const gx=Math.floor(x/GC),gz=Math.floor(z/GC),C=[];
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const l=GBL[(gz+dz)*GWc+gx+dx];if(!l)continue;for(const b of l){if(!b.edges||b.pubT)continue;for(const e of b.edges){if(e.L<3||e.shared)continue;const d=distSeg(x,z,e.a[0],e.a[1],e.c[0],e.c[1]);if(d<(maxd||30))C.push({b,e,d:d+(e.street?0:6)})}}}
  C.sort((p,q)=>p.d-q.d);const big=BIGK.test(kind||'');
  for(const {b,e} of C){const L=e.L,ux=(e.c[0]-e.a[0])/L,uz=(e.c[1]-e.a[1])/L;const w=Math.min(L-1,big?clamp(3+txt.length*.7,7,13):clamp(1.6+txt.length*.36,3,6.5)),hgt=big?w/4.6:w/5.33;if(w<2.4)continue;
    const want=clamp((x-e.a[0])*ux+(z-e.a[1])*uz,w/2+.3,L-w/2-.3),S=e.slots||(e.slots=[]);let t=null;
    for(let k=0;k<12&&t===null;k++){for(const sg of k?[1,-1]:[1]){const c=want+sg*k*1.2;if(c<w/2+.2||c>L-w/2-.2)continue;if(S.every(r=>c+w/2+.3<r[0]||c-w/2-.3>r[1])){t=c;break}}}
    if(t===null)continue;S.push([t-w/2,t+w/2]);
    // edificios bajos y grandes (súper, naves): rótulo arriba, cerca de la cornisa; resto: sobre el escaparate
    const y=big&&b.lv<=2&&b.top?Math.max(b.hb+2.6+hgt/2,b.top-.5-hgt/2):b.hb+2.5+hgt/2;
    SATL.cur&&0;const c=satlCell(txt,kind);c.A.q.push([e.a[0]+ux*t+e.nx*.13,y,e.a[1]+uz*t+e.nz*.13,Math.atan2(e.nx,e.nz),w,hgt,c]);
    if(!big||b.lv>2)addShopfront(e,b,t,Math.min(w,6.5),Math.min(w,6.5)/5.33);addTerrace(e,b,t,w,kind);e.signed=true;return true}
  return false}
const GENERIC=[['BAR','bar'],['CAFÉ BAR','bar'],['BAR TAPAS','restaurant'],['CERVECERÍA','bar'],['RESTAURANTE','restaurant'],['PIZZERÍA','restaurant'],['CAFETERÍA','cafe'],['BAR','bar'],['FARMACIA','pharmacy'],['PANADERÍA',''],['ESTANCO',''],['PELUQUERÍA',''],['FRUTERÍA',''],['INMOBILIARIA',''],['TAPAS','restaurant'],['CAFETERÍA','cafe'],['ÓPTICA',''],['FERRETERÍA',''],['ALIMENTACIÓN','supermarket'],['HELADERÍA','ice_cream'],['ZAPATERÍA',''],['LOTERÍAS',''],['ASESORÍA','']];
function buildSigns(){let n=0,miss=0;for(const p of (window.AG_POI||[])){const kind=p[3].split(':')[1];if(placeSign(p[0],p[1],p[2],kind))n++;else miss++}satlFinish();console.log('env negocios',n,'sin fachada',miss);
  // rótulos genéricos en algunos bajos comerciales de las calles principales (no son negocios reales concretos)
  const R=lcg(777);let g=0;for(const b of BL){if(g>260)break;if(!b.edges||b.lv<3||b.kind===0||b.kind===3||b.pubT)continue;for(const e of b.edges){if(!e.street||e.signed||e.L<6||R()>.26)continue;if(portBld((e.a[0]+e.c[0])/2,(e.a[1]+e.c[1])/2))continue;const s=GENERIC[Math.floor(R()*GENERIC.length)];
    const mx=(e.a[0]+e.c[0])/2,mz=(e.a[1]+e.c[1])/2;const L=e.L,w=Math.min(L-1,clamp(1.2+s[0].length*.32,2.5,6)),hgt=w/5.33;
    const key=s[0];GENTEX[key]=GENTEX[key]||signMat(signTex(s[0],s[1]));(GENI[key]||(GENI[key]=[])).push([mx+e.nx*.13,b.hb+2.5+hgt/2,mz+e.nz*.13,Math.atan2(e.nx,e.nz),w,hgt]);addShopfront(e,b,L/2,w,hgt);addTerrace(e,b,L/2,w,s[1]);e.signed=true;g++;break}}buildShopfronts();
  // rótulos genéricos: uno instanciado por tipo (BAR, FARMACIA…) en vez de cientos de mallas sueltas
  for(const k in GENI){const L=GENI[k],im=new THREE.InstancedMesh(hc('unitPlane',()=>new THREE.PlaneGeometry(1,1)),GENTEX[k],L.length),o=new THREE.Object3D();L.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(0,q[3],0);o.scale.set(q[4],q[5],1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});scene.add(im)}
  return n}
const GENTEX={},GENI={};

/* ============ VEGETACIÓN, FAROLAS, PUERTO ============ */
/* farolas de mapillary, parques y puerto: [x,y,z,giro,altura,brazo] para encenderlas de noche */
const GLAMPS=[];
function buildDecor(){
  const vc=new THREE.MeshLambertMaterial({vertexColors:true}),vcd=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const lamps=[];window.__lampsArr=lamps;const palms=(window.__islandPalms||[]).slice(),trees=[],umb=[],umbC=[],loung=[],bins=[],boats=[],boatC=[];let side=1;
  for(const rp of ROADPATHS){const {P,hw,cls}=rp;let carry=Math.random()*20;
    for(let i=0;i<P.length-2;i+=2){const ax=P[i],az=P[i+1],bx=P[i+2],bz=P[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.5)continue;const dx=(bx-ax)/L,dz=(bz-az)/L,nx=-dz,nz=dx;
      const step=cls===6?11:cls<=4?27:cls===9?7:0;if(!step)continue;let t=carry;for(;t<L;t+=step){side=-side;
        if(cls>=1&&cls<=4){const o=hw+1.6,x=ax+dx*t+nx*o*side,z=az+dz*t+nz*o*side;if(!blockedAt(x,z,.4))lamps.push([x,H(x,z)+.15,z,Math.atan2(-nx*side,-nz*side)]);
          if(cls<=2){const x3=ax+dx*(t+13)+nx*o*side,z3=az+dz*(t+13)+nz*o*side;if(!blockedAt(x3,z3,.9)&&!isSea(x3,z3)&&roadFree(x3,z3,.7))palms.push([x3,H(x3,z3)+.1,z3,Math.random()*TAU,.85+Math.random()*.45])}
          if(Math.random()<.15){const x2=ax+dx*(t+6)-nx*o*side,z2=az+dz*(t+6)-nz*o*side;if(!blockedAt(x2,z2,.6))bins.push([x2,H(x2,z2)+.15,z2,Math.atan2(dx,dz)])}}
        else if(cls===6){for(const s of [-1,1]){const o=hw-1.2,x=ax+dx*t+nx*o*s,z=az+dz*t+nz*o*s;if(!blockedAt(x,z,.4)&&!isSea(x,z))palms.push([x,H(x,z),z,Math.random()*TAU,.85+Math.random()*.35])}
          if(Math.random()<.5){const o=Math.max(.6,hw-.45),x=ax+dx*(t+5)+nx*o*side,z=az+dz*(t+5)+nz*o*side;if(!blockedAt(x,z,.3)&&!isSea(x,z))lamps.push([x,H(x,z),z,Math.atan2(-nx*side,-nz*side)])}}
        else if(cls===9){for(const s of [-1,1]){const o=hw+3.2,x=ax+dx*t+nx*o*s,z=az+dz*t+nz*o*s;if(isSea(x,z)&&isSea(x+nx*s*4,z+nz*s*4)&&Math.random()<.8){boats.push([x+nx*s*1.5,0,z+nz*s*1.5,Math.atan2(nx*s,nz*s),.8+Math.random()*.6]);boatC.push(new THREE.Color(['#ffffff','#f4f4f4','#1d3d6b','#ffffff','#c0392b'][Math.floor(Math.random()*5)]))}}}}
      carry=t-L}}
  const prep=t=>WD.areas.filter(a=>a[0]===t).map(a=>{const p=dec(a,2);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1])}return{p,x0,z0,x1,z1,w:(x1-x0)*(z1-z0)}}).filter(a=>a.w>4);
  const pick=A=>{let tot=0;for(const a of A)tot+=a.w;let r=Math.random()*tot;for(const a of A){r-=a.w;if(r<=0)return a}return A[A.length-1]};
  const G=prep(0);let tries=0;
  while(trees.length+palms.length<2800&&tries++<20000&&G.length){const a=pick(G);const x=rnd(a.x0,a.x1),z=rnd(a.z0,a.z1);if(!pipf(x,z,a.p)||blockedAt(x,z,1.5))continue;const rn=roadNear(x,z,0,7,false);if(rn&&rn.d<1.5)continue;
    if(Math.random()<.2)palms.push([x,H(x,z),z,Math.random()*TAU,.8+Math.random()*.4]);else trees.push([x,H(x,z),z,Math.random()*TAU,.7+Math.random()*.6])}
  const SAND=prep(2);tries=0;const UC=['#e74c3c','#2980b9','#f1c40f','#27ae60','#ffffff','#e67e22','#8e44ad'];
  while(umb.length<380&&tries++<12000&&SAND.length){const a=pick(SAND);const x=rnd(a.x0,a.x1),z=rnd(a.z0,a.z1);if(!pipf(x,z,a.p)||isSea(x,z)||!seaNear(x,z,30))continue;const ry=Math.random()*TAU,y=H(x,z);umb.push([x,y,z,ry]);umbC.push(new THREE.Color(UC[Math.floor(Math.random()*UC.length)]));
    loung.push([x+Math.cos(ry)*1.1,y,z+Math.sin(ry)*1.1,ry]);if(Math.random()<.6)loung.push([x-Math.cos(ry)*1.1,y,z-Math.sin(ry)*1.1,ry])}
  const lampG=mergeParts([[cylG(.06,.1,6.6,7),0,3.3,0,0,0,0,1,1,1,'#3c4147'],[boxG(.07,.07,1.3),0,6.45,.6,0,0,0,1,1,1,'#3c4147'],[boxG(.3,.12,.6),0,6.38,1.25,0,0,0,1,1,1,'#2b2f34'],[boxG(.24,.02,.48),0,6.31,1.25,0,0,0,1,1,1,'#fff6d2'],[cylG(.15,.17,.5,8),0,.25,0,0,0,0,1,1,1,'#3c4147']]);
  {const ok=q=>roadFree(q[0],q[2],.35);for(const A of [lamps,bins]){const k=A.filter(ok);A.length=0;A.push(...k)}}
  instanced(lampG,vc,lamps);
  palms.push(...MEDPALMS);plants('palm',palms);
  const OT=orthoTrees();console.log('env arboles orto',JSON.stringify([OT.t.length,OT.o.length,OT.c.length,OT.s.length]));plants(0,trees.filter((t,i)=>i%4).concat(OT.t));plants(1,trees.filter((t,i)=>i%4===0).concat(OT.o));plants(6,OT.c);plants(3,OT.s);buildGrass();
  instanced(mergeParts([[cylG(.03,.03,2.4,6),0,1.2,0,0,0,0,1,1,1,'#dddddd'],[new THREE.ConeGeometry(1.35,.45,10,1,true),0,2.38,0,0,0,0,1,1,1,'#ffffff']]),vcd,umb,umbC);
  instanced(mergeParts([[boxG(.62,.08,1.9),0,.32,0,0,0,0,1,1,1,'#f4f4f4'],[boxG(.62,.08,.7),0,.52,-.75,-.6,0,0,1,1,1,'#f4f4f4']]),vc,loung);
  // papeleras suprimidas
  // barcos del puerto deportivo
  const hull=new THREE.Shape();hull.moveTo(0,-4);hull.quadraticCurveTo(1.4,-1,1.3,3);hull.lineTo(-1.3,3);hull.quadraticCurveTo(-1.4,-1,0,-4);
  const hg=new THREE.ExtrudeGeometry(hull,{depth:1.1,bevelEnabled:false});hg.rotateX(Math.PI/2);hg.translate(0,.8,0);
  instanced(mergeParts([[hg,0,0,0,0,Math.PI,0,1,1,1,'#ffffff'],[boxG(1.6,.7,2.2),0,1.1,.4,0,0,0,1,1,1,'#e9eef0'],[boxG(1.5,.25,1.6),0,1.55,.5,0,0,0,1,1,1,'#2b3a4a'],[cylG(.05,.06,9,5),0,5,-.3,0,0,0,1,1,1,'#cfcfcf']]),vc,boats,boatC);
}
/* ============ MEDIANAS: isla central elevada con bordillo entre los dos sentidos de las avenidas ============ */
function buildMedians(){const OW=ROADPATHS.map((r,i)=>Object.assign(r,{idx:i})).filter(r=>r.ow&&r.cls>=1&&r.cls<=3&&!r.rb&&!r.st);if(!OW.length)return 0;
  const grid=new Map(),GC2=30;for(const r of OW){const P=r.P;for(let i=0;i<P.length-2;i+=2){const k=Math.floor(P[i+1]/GC2)*1000+Math.floor(P[i]/GC2);(grid.get(k)||grid.set(k,[]).get(k)).push([r,i])}}
  const near=(x,z,R)=>{const o=[];const gx=Math.floor(x/GC2),gz=Math.floor(z/GC2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=grid.get((gz+a)*1000+gx+b);if(l)o.push(...l)}return o};
  const top={p:[],u:[],i:[]},grass={p:[],u:[],i:[]},curbs={p:[],i:[]},palms=[];let n=0;
  for(const A of OW){const P=A.P;let run=[];
    const flush=()=>{if(run.length>=7){n++;for(let i=0;i<run.length-1;i++){const a=run[i],b=run[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L;const G=a[2]>1.3&&b[2]>1.3?grass:top;
        const v=G.p.length/3;G.p.push(a[0]+nx*a[2],0,a[1]+nz*a[2],a[0]-nx*a[2],0,a[1]-nz*a[2],b[0]+nx*b[2],0,b[1]+nz*b[2],b[0]-nx*b[2],0,b[1]-nz*b[2]);G.u.push(a[2]/2,a[3]/2,-a[2]/2,a[3]/2,b[2]/2,b[3]/2,-b[2]/2,b[3]/2);G.i.push(v,v+1,v+2,v+1,v+3,v+2);
        for(const s of [1,-1]){const x0=a[0]+nx*a[2]*s,z0=a[1]+nz*a[2]*s,x1=b[0]+nx*b[2]*s,z1=b[1]+nz*b[2]*s,h0=H(x0,z0),h1=H(x1,z1),c=curbs.p.length/3;curbs.p.push(x0,h0-.05,z0,x1,h1-.05,z1,x1,h1+.25,z1,x0,h0+.25,z0);curbs.i.push(c,c+1,c+2,c,c+2,c+3)}
        if(G===grass&&(i%3===0))palms.push([a[0],H(a[0],a[1])+.15,a[1],Math.random()*TAU,.8+Math.random()*.3])}}run=[]};
    let acc=0;for(let i=0;i<P.length-2;i+=2){const ax=P[i],az=P[i+1],bx=P[i+2],bz=P[i+3],L=Math.hypot(bx-ax,bz-az);if(L<.1)continue;acc+=L;const dx=(bx-ax)/L,dz=(bz-az)/L,mx=(ax+bx)/2,mz=(az+bz)/2;
      let best=null,bd=1e9;for(const [B,j] of near(mx,mz)){if(B===A||B.idx<A.idx&&false)continue;const Q=B.P,ex=Q[j+2]-Q[j],ez=Q[j+3]-Q[j+1],El=Math.hypot(ex,ez)||1;if((ex*dx+ez*dz)/El>-.85)continue;const d=distSeg(mx,mz,Q[j],Q[j+1],Q[j+2],Q[j+3]);if(d<bd){bd=d;best=B}}
      const gap=best?bd-A.hw-best.hw:0;if(!best||gap<1.2||gap>24||best.idx<A.idx){flush();continue}
      // lado hacia la otra calzada
      const nx=-dz,nz=dx;const sx=mx+nx*(A.hw+gap/2),sz=mz+nz*(A.hw+gap/2),tx=mx-nx*(A.hw+gap/2),tz=mz-nz*(A.hw+gap/2);
      const side=distToRoad(best,sx,sz)<distToRoad(best,tx,tz)?1:-1;const cx=mx+nx*side*(A.hw+gap/2),cz=mz+nz*side*(A.hw+gap/2);
      // no cortar calles transversales
      let cross=false;for(const rp of roadsNear(cx,cz)){if(rp===A||rp===best)continue;if(distToRoad(rp,cx,cz)<rp.hw+gap/2+1.5){cross=true;break}}if(cross){flush();continue}
      // la isleta nunca pisa una calzada (la propia, la de enfrente, la glorieta o un ramal): se estrecha y, si no cabe, se corta
      if(carriageD(cx,cz)<.5){flush();continue}let w=Math.max(.4,gap/2-.15);for(let it=0;it<8;it++){let dm=1e9;for(const s of [1,-1]){const d=carriageD(cx+nx*w*s,cz+nz*w*s);if(d<dm)dm=d}if(dm>=.3)break;w-=(.3-dm)+.05}
      if(w<.4){flush();continue}run.push([cx,cz,w,acc])}
    flush()}
  rbMesh(top,roadMat({map:TX.walk,depthWrite:true}),.25,6);TX.grassM=TX.gGrass;rbMesh(grass,roadMat({map:TX.grassM,depthWrite:true}),.25,6);
  if(curbs.i.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(curbs.p,3));g.setIndex(curbs.i);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xcfccc4,side:THREE.DoubleSide}));m.receiveShadow=HQ;scene.add(m)}
  MEDPALMS=palms;return n}
let MEDPALMS=[];
function distToRoad(r,x,z){const P=r.P,n=P.length-2;let m=1e18;for(let i=0;i<n;i+=2){const ax=P[i],az=P[i+1],dx=P[i+2]-ax,dz=P[i+3]-az,qx=x-ax,qz=z-az,L=dx*dx+dz*dz;let t=L?(qx*dx+qz*dz)/L:0;t=t<0?0:t>1?1:t;const u=qx-dx*t,v=qz-dz*t,d=u*u+v*v;if(d<m)m=d}return Math.sqrt(m)}
/* índice espacial de calles: incremental. Antes se creaba una sola vez en la primera llamada (en mitad de buildRoads, con solo 7 calles
   cargadas) y todas las comprobaciones «¿pisa otra calzada?» (aceras, pasos de cebra, isletas) veían el mapa casi vacío */
let _RN=null,_RNn=0;function roadsNear(x,z){if(!_RN)_RN=new Map();if(_RNn<ROADPATHS.length){for(;_RNn<ROADPATHS.length;_RNn++){const rp=ROADPATHS[_RNn];if(rp.cls>5)continue;const P=rp.P,seen=new Set();for(let i=0;i<P.length;i+=2){const k=Math.floor(P[i+1]/40)*1000+Math.floor(P[i]/40);if(seen.has(k))continue;seen.add(k);(_RN.get(k)||_RN.set(k,[]).get(k)).push(rp)}}}
  const o=new Set(),gx=Math.floor(x/40),gz=Math.floor(z/40);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=_RN.get((gz+a)*1000+gx+b);if(l)for(const r of l)o.add(r)}return o}
