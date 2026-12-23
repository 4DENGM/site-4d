/* Terreno 3D da 4D: usado na capa (index.html) e na visita por camadas (terreno-3d.html) */
{
const {LAYERS,LC,LN,SERV,wa,nf,esc,fbm,rng,shoe,plen}=window.__4d;
// modo "capa": só o terreno girando, sem painéis, etiquetas nem cliques (página inicial)
const CAPA=document.body.dataset.terreno==='capa';
const $=s=>document.querySelector(s)||(CAPA?document.createElement('div'):null),$$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'),canvas=$('#c'),lab=$('#labels'),card=$('#card');
const small=innerWidth<760,fine=matchMedia('(pointer:fine)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtE=x=>nf(5000+x*5),fmtN=z=>nf(10000-z*5);
function init(){
 if(!window.THREE||!THREE.OrbitControls)throw Error('three');
 const S=200,N=small?120:200,n1=N+1,st=S/N,M=5,EX=2.6,Y=e=>(e-520)/M*EX;
 const curve=(p,n)=>new THREE.CatmullRomCurve3(p.map(a=>new THREE.Vector3(a[0],0,a[1]))).getSpacedPoints(n).map(v=>[v.x,v.z]);
 const cum=P=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return L};
 const RIVER=curve([[-112,22],[-75,36],[-40,12],[-5,20],[28,-8],[60,-28],[112,-20]],180);
 const ROAD=curve([[-104,-74],[-62,-54],[-25,-40],[10,-22],[42,6],[70,38],[104,58]],150),RS=cum(ROAD);
 function near(x,z,P,C){let b=1e9,s=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],dx=P[i+1][0]-ax,dz=P[i+1][1]-az,l2=dx*dx+dz*dz;let t=((x-ax)*dx+(z-az)*dz)/l2;t=t<0?0:t>1?1:t;const qx=ax+dx*t-x,qz=az+dz*t-z,d=qx*qx+qz*qz;if(d<b){b=d;s=C?C[i]+t*(C[i+1]-C[i]):0}}return[Math.sqrt(b),s]}
 const raw=(x,z,r)=>140*fbm(x*.0085+3.1,z*.0085+7.3,11)+16*(1-Math.abs(2*fbm(x*.03,z*.03,23,3)-1))+6*(1-Math.abs(2*fbm(x*.075+9,z*.075,57,3)-1))+3*fbm(x*.16,z*.16,31,2)+.06*z-18*Math.exp(-r*r/450)-4*Math.exp(-r*r/12);
 let rlo=1e9,rhi=-1e9;for(let x=-96;x<=96;x+=4)for(let z=-96;z<=96;z+=4){const v=raw(x,z,near(x,z,RIVER)[0]);if(v<rlo)rlo=v;if(v>rhi)rhi=v}
 const eH=(x,z,r=near(x,z,RIVER)[0])=>488+(raw(x,z,r)-rlo)/(rhi-rlo)*62;
 let G=ROAD.map(p=>eH(p[0],p[1]));
 for(let k=0;k<4;k++)G=G.map((_,i)=>{let s=0,c=0;for(let j=i-8;j<=i+8;j++)if(j>=0&&j<G.length){s+=G[j];c++}return s/c});
 const gAt=s=>{let i=0;while(i<RS.length-2&&RS[i+1]<s)i++;const t=Math.max(0,Math.min(1,(s-RS[i])/((RS[i+1]-RS[i])||1)));return G[i]+(G[i+1]-G[i])*t};
 const PADS=[{n:'Plataforma A',x:50,z:42,w:26,d:16},{n:'Plataforma B',x:16,z:56,w:18,d:13}];
 PADS.forEach(p=>{let s=0,c=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){s+=eH(p.x+i*p.w/6,p.z+j*p.d/6);c++}p.e=Math.round(s/c*2)/2});
 const RW=1.4,slope=(e,g,d)=>e>g?Math.min(e,g+d/1.5):Math.max(e,g-d/2);
 const MARC=[[-66,-58],[-8,-70],[48,-64],[70,-12],[68,48],[28,68],[-40,64],[-70,12]];
 const QX0=-58,QZ0=-33,QZ1=-13,ZM=-23;
 const lotPoly=(r,c)=>{const x0=QX0+c*6,x1=x0+6,z0=r?ZM:QZ0,z1=r?QZ1:ZM;return[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]};
 const L05=[[QX0+24,-33],[QX0+29.2,-32.3],[QX0+29.6,-23.3],[QX0+24,-23]];
 const LPAD={n:'Plataforma do loteamento',x:QX0+15,z:(QZ0+QZ1)/2,w:34,d:24};
 {let s=0,c=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){s+=eH(LPAD.x+i*LPAD.w/6,LPAD.z+j*LPAD.d/6);c++}LPAD.e=Math.round(s/c*2)/2}
 const geo=new THREE.PlaneGeometry(S,S,N,N);geo.rotateX(-Math.PI/2);
 const pa=geo.attributes.position,cnt=pa.count;
 const H=new Float32Array(cnt),D=new Float32Array(cnt),DL=new Float32Array(cnt),AR=new Float32Array(cnt),AP=new Float32Array(cnt),AL=new Float32Array(cnt),DR=new Float32Array(cnt),RD=new Float32Array(cnt);
 const padD=(p,x,z)=>[Math.max(Math.abs(x-p.x)-p.w/2,0),Math.max(Math.abs(z-p.z)-p.d/2,0)];
 for(let k=0;k<cnt;k++){const x=pa.getX(k),z=pa.getZ(k),r=near(x,z,RIVER)[0],h=eH(x,z,r);DR[k]=r;H[k]=h;let e=h,inP=0;
  for(const p of PADS){const[dx,dz]=padD(p,x,z);if(!dx&&!dz)inP=1;e=slope(e,p.e,Math.hypot(dx,dz)*M)}
  const[rd,rs]=near(x,z,ROAD,RS);RD[k]=rd;e=slope(e,gAt(rs),Math.max(rd-RW,0)*M);D[k]=e;AR[k]=rd<=RW?1:0;AP[k]=inP;
  const[lx,lz]=padD(LPAD,x,z);DL[k]=slope(h,LPAD.e,Math.hypot(lx,lz)*M);AL[k]=!lx&&!lz?1:0}
 const smp=(A,x,z)=>{let fx=(x+100)/st,fz=(z+100)/st;fx=Math.max(0,Math.min(N-1e-4,fx));fz=Math.max(0,Math.min(N-1e-4,fz));const i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*n1+i;return A[k]*(1-u)*(1-v)+A[k+1]*u*(1-v)+A[k+n1]*(1-u)*v+A[k+n1+1]*u*v};
 const yH=(x,z)=>Y(smp(H,x,z)),yD=(x,z)=>Y(smp(D,x,z)),yL=(x,z)=>Y(smp(DL,x,z));
 for(let k=0;k<cnt;k++)pa.setY(k,Y(D[k]));geo.computeVertexNormals();const N2=geo.attributes.normal.array.slice();
 for(let k=0;k<cnt;k++)pa.setY(k,Y(DL[k]));geo.computeVertexNormals();const N3=geo.attributes.normal.array.slice();
 for(let k=0;k<cnt;k++)pa.setY(k,Y(H[k]));pa.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
 [['aN2',N2,3],['aN3',N3,3],['aH',H,1],['aD',D,1],['aL',DL,1],['aR',AR,1],['aP',AP,1],['aPL',AL,1]].forEach(([n,a,s])=>geo.setAttribute(n,new THREE.BufferAttribute(a,s)));

 /* ortofoto procedural */
 function ortho(){const W=small?1024:2048,u=W/1024,b=document.createElement('canvas');b.width=b.height=n1;const bx=b.getContext('2d'),im=bx.createImageData(n1,n1);
  for(let k=0;k<cnt;k++){const x=pa.getX(k),z=pa.getZ(k),v=fbm(x*.05,z*.05,77,3),pt=fbm(x*.028,z*.028,91,3);let c=[112+56*v,118+34*v,60+24*v];
   if(pt>.6)c=[62,80,44];if(DR[k]<6)c=[38,56,34];else if(DR[k]<8.5)c=[66,84,48];im.data.set([c[0],c[1],c[2],255],k*4)}
  bx.putImageData(im,0,0);const cv=document.createElement('canvas');cv.width=cv.height=W;const g=cv.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(b,0,0,W,W);
  const P=(x,z)=>[(x+100)/200*W,(z+100)/200*W],R=rng(7);
  for(let i=0;i<14000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.09)':'rgba(255,250,210,.07)';g.fillRect(R()*W,R()*W,2*u,2*u)}
  const path=(A,close)=>{g.beginPath();A.forEach((p,i)=>{const q=P(p[0],p[1]);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});if(close)g.closePath()};
  g.lineCap=g.lineJoin='round';g.strokeStyle='rgba(60,84,92,.95)';g.lineWidth=3*u;path(RIVER);g.stroke();
  for(let i=0;i<6500;i++){const x=R()*200-100,z=R()*200-100,r=near(x,z,RIVER)[0],pt=fbm(x*.028,z*.028,91,3);if(!((r<8&&R()<.95)||(pt>.6&&R()<.7)||R()<.02))continue;const q=P(x,z),s=(1.6+R()*2.6)*u;
   g.fillStyle='rgba(8,16,6,.45)';g.beginPath();g.arc(q[0]+s*.6,q[1]+s*.7,s,0,7);g.fill();g.fillStyle=`rgb(${36+R()*22|0},${58+R()*26|0},${28+R()*14|0})`;g.beginPath();g.arc(q[0],q[1],s,0,7);g.fill()}
  g.strokeStyle='#9a5634';g.lineWidth=6*u;path(ROAD);g.stroke();g.strokeStyle='rgba(222,160,118,.55)';g.lineWidth=2*u;g.stroke();
  g.strokeStyle='rgba(240,236,220,.5)';g.lineWidth=1.3*u;path(MARC,1);g.stroke();
  const R2=rng(3);for(let r=0;r<2;r++)for(let c=0;c<5;c++){if(R2()<.35)continue;const p=lotPoly(r,c),q=P(p[0][0]+1.5+R2()*1.5,p[0][1]+(r?5:2)+R2()*2),w=(2+R2()*1.4)*W/200,h=(1.6+R2())*W/200;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(q[0]+3*u,q[1]+3*u,w,h);g.fillStyle=R2()<.5?'#c9c6bf':'#a8543a';g.fillRect(q[0],q[1],w,h)}
  return cv}
 const tex=new THREE.CanvasTexture(ortho());tex.anisotropy=4;

 const U={uContour:{value:0},uOrtho:{value:0},uProj:{value:0},uLot:{value:0},uVol:{value:0},uEx:{value:EX},uTex:{value:tex},uBg:{value:new THREE.Color(0x0c0d0f)},uHole:{value:new THREE.Vector4(0,0,0,0)},uHoleA:{value:0}};
 const mat=new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,
 vertexShader:`attribute float aH;attribute float aD;attribute float aL;attribute float aR;attribute float aP;attribute float aPL;attribute vec3 aN2;attribute vec3 aN3;uniform float uProj;uniform float uLot;uniform float uEx;
varying float vE;varying float vDiff;varying float vDL;varying vec3 vN;varying vec2 vXZ;varying vec2 vUv;varying float vR;varying float vP;varying float vPL;
void main(){float e=aH+(aD-aH)*uProj+(aL-aH)*uLot;vec3 p=position;p.y=(e-520.0)/5.0*uEx;vE=e;vDiff=aH-aD;vDL=aH-aL;vN=normalize(normal+(aN2-normal)*uProj+(aN3-normal)*uLot);vXZ=p.xz;vUv=uv;vR=aR;vP=aP;vPL=aPL;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
 fragmentShader:`uniform float uContour;uniform float uOrtho;uniform float uVol;uniform float uProj;uniform float uLot;uniform sampler2D uTex;uniform vec3 uBg;uniform vec4 uHole;uniform float uHoleA;
varying float vE;varying float vDiff;varying float vDL;varying vec3 vN;varying vec2 vXZ;varying vec2 vUv;varying float vR;varying float vP;varying float vPL;
float ln(float v,float w){float d=abs(fract(v-0.5)-0.5)/max(fwidth(v),1e-5);return 1.0-smoothstep(w*0.5-0.5,w*0.5+0.5,d);}
float hs2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(vN);
float h1=max(dot(n,normalize(vec3(-0.6,0.62,-0.48))),0.0),h2=max(dot(n,normalize(vec3(-0.15,0.8,0.58))),0.0),h3=max(dot(n,normalize(vec3(0.75,0.55,-0.2))),0.0);
float sh=h1*0.62+h2*0.24+h3*0.14;float slp=1.0-n.y;float t=smoothstep(486.0,552.0,vE);float amb=0.3+0.75*sh;
float gr=vn(vXZ*1.7)*0.6+vn(vXZ*5.3)*0.4;
vec3 low=mix(vec3(0.05,0.058,0.068),vec3(0.075,0.07,0.065),t),high=mix(vec3(0.42,0.44,0.47),vec3(0.7,0.66,0.6),t);
vec3 col=mix(low,high,pow(sh,1.35));col*=0.78+0.4*t;col*=1.0-slp*0.45;col*=0.94+0.12*gr;
col+=vec3(0.05,0.035,0.02)*pow(h1,6.0)*t;
col=mix(col,texture2D(uTex,vUv).rgb*(0.45+0.75*sh),uOrtho);
float rr=smoothstep(0.35,0.75,vR);float earth=(1.0-rr)*(1.0-smoothstep(0.35,0.75,vP));
col=mix(col,vec3(0.6,0.4,0.27)*amb*(0.9+0.2*gr),uProj*0.75*smoothstep(0.15,1.2,abs(vDiff))*earth);
col=mix(col,vec3(0.5,0.47,0.42)*amb*(0.9+0.2*gr),uProj*smoothstep(0.35,0.75,vP)*(1.0-rr));
col=mix(col,vec3(0.6,0.4,0.27)*amb*(0.9+0.2*gr),uLot*0.75*smoothstep(0.15,1.2,abs(vDL))*(1.0-smoothstep(0.35,0.75,vPL)));
col=mix(col,vec3(0.56,0.5,0.42)*amb*(0.88+0.24*gr),uLot*smoothstep(0.35,0.75,vPL));
float ht=step(0.5,fract((vXZ.x+vXZ.y)*0.7));col=mix(col,vec3(0.94,0.45,0.16),uVol*smoothstep(0.1,2.5,vDiff)*(0.55+0.3*ht));col=mix(col,vec3(0.42,0.66,0.84),uVol*smoothstep(0.1,2.5,-vDiff)*(0.55+0.3*ht));
float ca=uContour*(1.0-0.35*uOrtho);float mj=ln(vE/10.0,1.8);float mn=ln(vE/2.0,1.0)*(1.0-mj);col=mix(col,vec3(0.86,0.87,0.88),mn*0.42*ca);col=mix(col,vec3(0.95,0.49,0.17),mj*0.95*ca);
vec2 gd=abs(fract(vXZ/20.0-0.5)-0.5)*20.0;vec2 px=gd/max(fwidth(vXZ),vec2(1e-4));float gl=1.0-smoothstep(0.0,1.0,min(px.x,px.y));float cr=(1.0-smoothstep(0.3,1.3,px.x))*step(gd.y,1.5)+(1.0-smoothstep(0.3,1.3,px.y))*step(gd.x,1.5);
col=mix(col,vec3(1.0),clamp(gl*0.06+cr*0.6,0.0,1.0));
if(uHoleA>0.001){vec2 hc=(uHole.xy+uHole.zw)*0.5,hh=(uHole.zw-uHole.xy)*0.5,dq=abs(vXZ-hc)-hh;float sd=length(max(dq,0.0))+min(max(dq.x,dq.y),0.0);
float shd=(1.0-smoothstep(-4.0,7.0,sd))*0.78;col*=1.0-0.38*uHoleA;col*=1.0-shd*uHoleA;
float ed=1.0-smoothstep(0.5,1.6,abs(sd)/max(fwidth(sd),1e-4));col=mix(col,vec3(0.94,0.48,0.16),ed*uHoleA*0.55);}
col=mix(col,uBg,smoothstep(72.0,99.0,max(abs(vXZ.x),abs(vXZ.y))));gl_FragColor=vec4(col,1.0);}`});

 const renderer=new THREE.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.5:1.75));
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x0c0d0f);
 const camera=new THREE.PerspectiveCamera(38,1,1,2000);
 const terrain=new THREE.Mesh(geo,mat);terrain.frustumCulled=false;scene.add(terrain);
 scene.add(new THREE.HemisphereLight(0xffffff,0x2a2622,1.15));{const dl=new THREE.DirectionalLight(0xffffff,1.3);dl.position.set(-60,110,-50);scene.add(dl)}
 const controls=new THREE.OrbitControls(camera,canvas);
 Object.assign(controls,{enableDamping:true,dampingFactor:.08,enableZoom:false,minDistance:30,maxDistance:340,maxPolarAngle:1.36,screenSpacePanning:false,autoRotateSpeed:.35});

 /* helpers de desenho */
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 function drape(P,yf,off,closed){const A=closed?[...P,P[0]]:P,o=[];for(let i=0;i<A.length-1;i++){const[a,b]=A[i],[c,d]=A[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));for(let k=0;k<n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n;o.push(V3(x,yf(x,z)+off,z))}}const l=A[A.length-1];o.push(V3(l[0],yf(l[0],l[1])+off,l[1]));return o}
 function line(pts,color,op,dash){const g=new THREE.BufferGeometry().setFromPoints(pts),m=dash?new THREE.LineDashedMaterial({color,transparent:true,opacity:op,dashSize:dash[0],gapSize:dash[1]}):new THREE.LineBasicMaterial({color,transparent:true,opacity:op});m.userData.b=op;const l=new THREE.Line(g,m);if(dash)l.computeLineDistances();return l}
 function mesh(g,color,op=1){const m=new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,side:THREE.DoubleSide});m.userData.b=op;return new THREE.Mesh(g,m)}
 function std(g,color,op=1,o={}){const m=new THREE.MeshStandardMaterial(Object.assign({color,roughness:.5,metalness:.15,transparent:true,opacity:op},o));m.userData.b=op;return new THREE.Mesh(g,m)}
 const offL=(P,o)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[p[0]-dz/l*o,p[1]+dx/l*o]});
 const flat=g=>{g.rotateX(-Math.PI/2);return g};
 const Gp={};['gnss','lotes','drone','projeto'].forEach(k=>{Gp[k]=new THREE.Group();scene.add(Gp[k])});

 /* rótulos e hotspots */
 const LB=[];
 function addL(el,layer,x,z,off,mode,dyn){lab.append(el);LB.push({el,layer,x,z,off,mode,dyn,s:-1})}
 function hs(layer,text,x,z,c,off=2.4,dyn){const b=document.createElement('button');b.type='button';b.className='hs';b.style.setProperty('--c',LC[layer]);b.append(document.createElement('i'),text);b.addEventListener('click',e=>{e.stopPropagation();c.fn?c.fn():openCard(layer,c)});addL(b,layer,x,z,off,'M',dyn)}
 function cl(layer,text,x,z,off=.5,mode='H',w){const s=document.createElement('span');s.className='cl'+(w?' w':'');s.textContent=text;addL(s,layer,x,z,off,mode)}
 const pt=(x,z)=>[['Coordenada E',fmtE(x)+' m'],['Coordenada N',fmtN(z)+' m']];

 /* córrego (sempre visível) */
 [-.9,.9].forEach(o=>scene.add(line(drape(offL(RIVER,o),yH,.25),0x8fb0c4,.85,[1.3,.8])));

 /* relevo: rótulos das curvas mestras e pontos cotados */
 {const used={};[.28,.52,.76].forEach(f=>{const iz=Math.round(N*f);let lastX=-1e9;for(let ix=Math.round(N*.16);ix<Math.round(N*.84);ix++){const k=iz*n1+ix,a=H[k],b=H[k+1];const L=Math.ceil(Math.min(a,b)/10)*10;if(L<=Math.max(a,b)&&L>Math.min(a,b)&&(used[L]||0)<2){const x=pa.getX(k)+st*(L-a)/(b-a),z=pa.getZ(k);if(x-lastX<24)continue;lastX=x;used[L]=(used[L]||0)+1;cl('relevo',L+'m',x,z)}}})}
 {let lo=1e9,lk=0;for(let k=0;k<cnt;k++){const x=pa.getX(k),z=pa.getZ(k);if(Math.abs(x)<60&&Math.abs(z)<60&&H[k]<lo){lo=H[k];lk=k}}
  const P1=[-28,42],P3=[54,-40],lx=pa.getX(lk),lz=pa.getZ(lk);
  const sl=(x,z)=>Math.hypot(smp(H,x+1,z)-smp(H,x-1,z),smp(H,x,z+1)-smp(H,x,z-1))/(2*M)*100;
  hs('relevo','P-01',P1[0],P1[1],{n:'Ponto cotado P-01',d:[['Cota',nf(smp(H,...P1))+' m'],...pt(...P1),['Declividade local',nf(sl(...P1),1)+' %']]},1.2);
  hs('relevo','P-02',lx,lz,{n:'P-02 · fundo de vale',d:[['Cota',nf(lo)+' m'],...pt(lx,lz),['Feição','Leito do córrego']]},1.2);
  hs('relevo','P-03',P3[0],P3[1],{n:'Ponto cotado P-03',d:[['Cota',nf(smp(H,...P3))+' m'],...pt(...P3),['Declividade local',nf(sl(...P3),1)+' %']]},1.2)}

 /* GNSS: marcos, perímetro, base, rover */
 let B=[0,0];{let hi=-1e9;for(let k=0;k<cnt;k++){const x=pa.getX(k),z=pa.getZ(k);if(Math.abs(x)<45&&Math.abs(z)<45&&DR[k]>16&&RD[k]>10&&H[k]>hi){hi=H[k];B=[x,z]}}}
 const R=rng(41),cyl=new THREE.CylinderGeometry(.5,.6,1.4,10),cap=new THREE.CylinderGeometry(.62,.62,.2,12),ring=flat(new THREE.RingGeometry(1.3,1.65,28));
 const btop=V3(B[0],yH(...B)+4.2,B[1]),tops=[];
 MARC.forEach(([x,z],i)=>{const y=yH(x,z),id='M-'+String(i+1).padStart(2,'0');const c=mesh(cyl,0x8d8d88);c.position.set(x,y+.6,z);const t=mesh(cap,0xf07a2a);t.position.set(x,y+1.35,z);const r=mesh(ring,0xf07a2a,.85);r.position.set(x,y+.4,z);Gp.gnss.add(c,t,r);tops.push(V3(x,y+1.4,z));
  const sh=.004+R()*.008,sv=sh*1.6+R()*.006;
  hs('gnss',id,x,z,{n:'Marco '+id,d:[...pt(x,z),['Altitude',nf(smp(H,x,z),3)+' m'],['Tipo','Marco de concreto (M)'],['Precisão H / V',nf(sh,3)+' / '+nf(sv,3)+' m'],['Método','GNSS relativo estático']]},2.6)});
 tops.forEach(t=>Gp.gnss.add(line([btop,t],0xffffff,.28,[1.2,.9])));
 const per=drape(MARC,yH,.4,true);Gp.gnss.add(line(per,0xffffff,.95));
 [[0,2],[2,4],[4,6],[6,0],[1,5],[3,7]].forEach(([a,b])=>Gp.gnss.add(line(drape([MARC[a],MARC[b]],yH,.3),0xffffff,.18)));
 [[1.5,0],[-.75,1.3],[-.75,-1.3]].forEach(([a,b])=>Gp.gnss.add(line([btop,V3(B[0]+a,yH(B[0]+a,B[1]+b),B[1]+b)],0xe8b730,1)));
 const ant=mesh(new THREE.CylinderGeometry(.95,.95,.35,18),0xf2f2ef);ant.position.copy(btop).y+=.2;Gp.gnss.add(ant);
 const pulse=mesh(flat(new THREE.RingGeometry(1,1.18,40)),0xf07a2a,1);pulse.position.copy(btop);Gp.gnss.add(pulse);
 const ha=shoe(MARC)*M*M/1e4,pm=plen(MARC,true)*M;
 let maxBL=0;MARC.forEach(([x,z])=>maxBL=Math.max(maxBL,Math.hypot(x-B[0],z-B[1])*M));
 hs('gnss','Base GNSS',B[0],B[1],{n:'Base GNSS',d:[...pt(...B),['Altitude',nf(smp(H,...B),3)+' m'],['Rastreio','4 h, estático'],['Maior linha de base',nf(maxBL,0)+' m']]},6);
 const pmid=[(MARC[4][0]+MARC[5][0])/2,(MARC[4][1]+MARC[5][1])/2];
 hs('gnss','Imóvel · '+nf(ha)+' ha',pmid[0],pmid[1],{n:'Perímetro do imóvel',d:[['Área',nf(ha,4)+' ha'],['Perímetro',nf(pm)+' m'],['Vértices','8 marcos'],['Situação','Vértices codificados']]},1.6);
 const rover=new THREE.Group();rover.add(line([V3(0,0,0),V3(0,2.4,0)],0xffffff,1));const rb=mesh(new THREE.SphereGeometry(.45,12,8),0xf07a2a);rb.position.y=2.6;rover.add(rb);Gp.gnss.add(rover);
 const perL=cum(per.map(v=>[v.x,v.z]));const radio=line([btop.clone(),btop.clone()],0xf07a2a,.7,[.8,.6]);Gp.gnss.add(radio);
 const along=(pts,L,s,out)=>{s=((s%L.at(-1))+L.at(-1))%L.at(-1);let i=0;while(i<L.length-2&&L[i+1]<s)i++;const t=(s-L[i])/((L[i+1]-L[i])||1);out.lerpVectors(pts[i],pts[i+1],t);return i};

 /* lotes */
 {const W=0xffffff;Gp.lotes.add(line(drape([[QX0,QZ0],[QX0+30,QZ0],[QX0+30,QZ1],[QX0,QZ1]],yL,.3,true),W,.95));
  const pc=[[LPAD.x-LPAD.w/2,LPAD.z-LPAD.d/2],[LPAD.x+LPAD.w/2,LPAD.z-LPAD.d/2],[LPAD.x+LPAD.w/2,LPAD.z+LPAD.d/2],[LPAD.x-LPAD.w/2,LPAD.z+LPAD.d/2]];
  Gp.lotes.add(line(drape(pc,yL,.25,true),0xf07a2a,.55,[1,.7]));
  for(let r=0;r<2;r++)for(let c=0;c<5;c++)if(!(r===0&&c===4))Gp.lotes.add(line(drape(lotPoly(r,c),yL,.28,true),W,.65));
  Gp.lotes.add(line(drape([[QX0+15,QZ0],[QX0+15,ZM]],yL,.32),0xf07a2a,1,[.7,.45]));
  Gp.lotes.add(line(drape([[QX0+12,ZM],[QX0+12,QZ1]],yL,.32),0xf07a2a,.9,[.4,.6]));
  Gp.lotes.add(line(drape([[QX0+6,ZM],[QX0+18,ZM],[QX0+18,QZ1],[QX0+6,QZ1]],yL,.36,true),0xf07a2a,.95));
  Gp.lotes.add(line(drape(L05,yL,.36,true),0xf07a2a,1));
  const pk=[];for(let c=0;c<=5;c++)for(const z of[QZ0,ZM,QZ1])pk.push([QX0+c*6,z]);
  pk.forEach(([x,z])=>{const y=yL(x,z);Gp.lotes.add(line([V3(x,y,z),V3(x,y+.9,z)],0xf07a2a,.9))});
  let lc=0,lf=0;for(let k=0;k<cnt;k++){const df=H[k]-DL[k];if(df>0)lc+=df;else lf-=df}lc*=(st*M)**2;lf*=(st*M)**2;
  const a=6*10*M*M,a5=shoe(L05)*M*M;
  hs('lotes','Quadra 07 · ver plataforma',QX0+15,QZ1+1.5,{fn:()=>openPad(LPAD,true),n:'Quadra 07 sobre plataforma',d:[['Lotes','10'],['Área da quadra',nf(30*20*M*M)+' m²'],['Lote padrão','30 × 50 m'],['Cota da plataforma',nf(LPAD.e)+' m'],['Terraplenagem','corte '+nf(Math.round(lc/10)*10,0)+' m³ · aterro '+nf(Math.round(lf/10)*10,0)+' m³']]},1);
  hs('lotes','L03',QX0+15,QZ0+5,{n:'L03 · desmembramento',d:[['Área original',nf(a)+' m²'],['L03-A',nf(a/2)+' m²'],['L03-B',nf(a/2)+' m²'],['Testada de cada parte','15,00 m']]},1);
  hs('lotes','L05',QX0+26.8,-28,{n:'L05 · retificação de área',d:[['Área na matrícula',nf(a)+' m²'],['Área medida',nf(a5)+' m²'],['Diferença',nf(a5-a)+' m²'],['Situação','Divisa existente em campo']]},1);
  hs('lotes','L07 + L08',QX0+12,ZM+5,{n:'L07 + L08 · unificação',d:[['L07',nf(a)+' m²'],['L08',nf(a)+' m²'],['Lote unificado',nf(2*a)+' m²'],['Testada','60,00 m']]},1)}

 /* drone */
 let maxH=-1e9;for(let k=0;k<cnt;k++)maxH=Math.max(maxH,H[k]);
 const FX0=-10,FX1=70,FZ0=-50,FZ1=30,SP=8,FY=Y(maxH)+7,FP=[];
 for(let i=0,z=FZ0;z<=FZ1+1e-6;z+=SP,i++){const a=i%2?FX1:FX0,b=i%2?FX0:FX1;FP.push(V3(a,FY,z),V3(b,FY,z))}
 Gp.drone.add(line(FP,0xffffff,.5));Gp.drone.add(line(drape([[FX0,FZ0],[FX1,FZ0],[FX1,FZ1],[FX0,FZ1]],yH,.4,true),0xf07a2a,.9,[1.4,.9]));
 const drone=new THREE.Group(),props=[];drone.rotation.order='YXZ';
 {const white=0xe8e7e3,dark=0x25272b;
  const shell=std(new THREE.CapsuleGeometry(.62,1.25,6,14),white,1,{roughness:.35});shell.rotation.x=Math.PI/2;shell.scale.set(1.15,1,.62);drone.add(shell);
  const top=std(new THREE.BoxGeometry(.22,.06,1.3),0xc4521a,1,{roughness:.8,metalness:0});top.position.y=.4;drone.add(top);
  const gimbal=std(new THREE.BoxGeometry(.5,.42,.46),dark);gimbal.position.set(0,-.5,.85);drone.add(gimbal);
  const lens=std(new THREE.CylinderGeometry(.15,.15,.12,16),0x0a0a0b,1,{metalness:.6,roughness:.2});lens.rotation.x=Math.PI/2;lens.position.set(0,-.5,1.12);drone.add(lens);
  const armG=new THREE.CylinderGeometry(.08,.11,1.85,10),motG=new THREE.CylinderGeometry(.23,.26,.32,16),bladeG=new THREE.BoxGeometry(1.7,.025,.17),discG=flat(new THREE.CircleGeometry(.86,28));
  [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4].forEach((a,i)=>{const piv=new THREE.Group();piv.rotation.y=-a;
   const arm=std(armG,dark);arm.rotation.z=Math.PI/2;arm.position.x=1.15;piv.add(arm);
   const mot=std(motG,dark);mot.position.set(2.05,.12,0);piv.add(mot);
   const led=mesh(new THREE.SphereGeometry(.07,8,6),i<2?0x4cd964:0xff3b30);led.position.set(2.05,-.08,0);piv.add(led);
   const pr=new THREE.Group();pr.position.set(2.05,.33,0);const b=std(bladeG,0x1c1d20,.95);pr.add(b);const d=mesh(discG,0xd8d8d8,.12);pr.add(d);piv.add(pr);props.push(pr);drone.add(piv)});
  const legG=new THREE.CylinderGeometry(.04,.04,.7,6),skidG=new THREE.CylinderGeometry(.045,.045,1.9,8);
  [-.55,.55].forEach(x=>{[-.45,.45].forEach(z=>{const l=std(legG,dark);l.position.set(x*.8,-.55,z);l.rotation.z=x>0?-.25:.25;drone.add(l)});const s=std(skidG,dark);s.rotation.x=Math.PI/2;s.position.set(x,-.88,0);drone.add(s)})}
 drone.scale.setScalar(2.3);Gp.drone.add(drone);
 const dShadow=mesh(flat(new THREE.CircleGeometry(3.2,24)),0x000000,.35);Gp.drone.add(dShadow);
 const fov=line(Array.from({length:16},()=>V3(0,0,0)),0xffffff,.4);fov.geometry.setDrawRange(0,16);
 const fovL=new THREE.LineSegments(fov.geometry,fov.material);Gp.drone.add(fovL);
 const fpW=13.7,fpD=9.1;
 function updFov(){const p=drone.position,cy=p.y-.9*2.3,ry=drone.rotation.y,c=Math.cos(ry),s=Math.sin(ry),cs=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>{const lx=a*fpW/2,lz=b*fpD/2,x=p.x+lx*c+lz*s,z=p.z-lx*s+lz*c;return V3(x,yH(x,z)+.35,z)});
  const at=fov.geometry.attributes.position;let j=0;cs.forEach(v=>{at.setXYZ(j++,p.x,cy,p.z);at.setXYZ(j++,v.x,v.y,v.z)});for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4];at.setXYZ(j++,a.x,a.y,a.z);at.setXYZ(j++,b.x,b.y,b.z)}at.needsUpdate=true;
  dShadow.position.set(p.x+2,yH(p.x+2,p.z+1.5)+.3,p.z+1.5)}
 const FL=cum(FP.map(v=>[v.x,v.z])),lines=FP.length/2,lineLen=(FX1-FX0)*M,base=3648*.025*.2,photos=lines*(Math.ceil(lineLen/base)+1);
 const gcpW=flat(new THREE.PlaneGeometry(1.8,1.8)),gcpB=flat(new THREE.PlaneGeometry(.9,.9));gcpB.rotateY(Math.PI/4);
 [[-6,-46],[66,-46],[66,26],[-6,26],[24,-26]].forEach(([x,z],i)=>{const y=yH(x,z);const w=mesh(gcpW,0xffffff);w.position.set(x,y+.45,z);const b=mesh(gcpB,0x111111);b.position.set(x,y+.5,z);Gp.drone.add(w,b);
  hs('drone','PC-0'+(i+1),x,z,{n:'Ponto de controle PC-0'+(i+1),d:[...pt(x,z),['Altitude',nf(smp(H,x,z),3)+' m'],['Alvo','Placa 60 × 60 cm'],['Medição','GNSS RTK']]},1.3)});
 const dv=V3(0,0,0);
 hs('drone','Drone',0,0,{n:'Voo do drone (exemplo)',d:[['Área do voo',nf((FX1-FX0)*(FZ1-FZ0)*M*M/1e4,1)+' ha'],['Altura de voo','120 m'],['GSD','2,5 cm/pixel'],['Sobreposição','80% frontal / 70% lateral'],['Faixas',String(lines)],['Fotos (estimado)',String(photos)]]},2.4,o=>o.copy(drone.position).y+=4);

 /* projeto */
 {// pista: textura de asfalto com acostamento, faixas de bordo e faixa central tracejada
  const rc=document.createElement('canvas');rc.width=128;rc.height=256;const g=rc.getContext('2d'),R3=rng(9);
  g.fillStyle='#a0663f';g.fillRect(0,0,128,256);g.fillStyle='#3a3b3d';g.fillRect(14,0,100,256);
  for(let i=0;i<5000;i++){const x=R3()*128,y=R3()*256;g.fillStyle=x<14||x>114?(R3()<.5?'rgba(60,30,10,.35)':'rgba(255,210,170,.18)'):(R3()<.5?'rgba(0,0,0,.25)':'rgba(255,255,255,.09)');g.fillRect(x,y,1.5,1.5)}
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(36,0,10,256);g.fillRect(82,0,10,256);
  g.fillStyle='#f4f3ee';g.fillRect(17,0,4,256);g.fillRect(107,0,4,256);
  g.fillStyle='#f2b316';g.fillRect(61,0,2.5,150);g.fillRect(65.5,0,2.5,150);
  const rt=new THREE.CanvasTexture(rc);rt.wrapT=THREE.RepeatWrapping;rt.anisotropy=8;
  const L=offL(ROAD,-RW),Rr=offL(ROAD,RW),pos=[],uv=[],col=[],idx=[];let n=0;
  const shd=(x,z)=>{const gx=(yD(x+1,z)-yD(x-1,z))/2,gz=(yD(x,z+1)-yD(x,z-1))/2,l=Math.hypot(gx,1,gz);return .78+.3*Math.max(0,(.6*gx+.62-.48*-gz)/l)};
  for(let i=0;i<ROAD.length;i++){const[x,z]=ROAD[i];if(Math.max(Math.abs(x),Math.abs(z))>86)continue;const v=RS[i]/7;
   [[L[i],0],[Rr[i],1]].forEach(([p,u])=>{pos.push(p[0],yD(p[0],p[1])+.1,p[1]);uv.push(u,v);const s=Math.min(1.05,shd(p[0],p[1]));col.push(s,s,s)});
   if(n){const a=(n-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}n++}
  const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g2.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g2.setIndex(idx);
  const rm=new THREE.MeshBasicMaterial({map:rt,vertexColors:true,transparent:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});rm.userData.b=1;Gp.projeto.add(new THREE.Mesh(g2,rm))}
 {const len=RS.at(-1);for(let s=0;s<=len;s+=40){let i=0;while(i<RS.length-2&&RS[i+1]<s)i++;const t=(s-RS[i])/(RS[i+1]-RS[i]),x=ROAD[i][0]+(ROAD[i+1][0]-ROAD[i][0])*t,z=ROAD[i][1]+(ROAD[i+1][1]-ROAD[i][1])*t;if(Math.abs(x)>80||Math.abs(z)>80)continue;
  const[ox,oz]=offL(ROAD,RW+.5)[i],y=yD(ox,oz);Gp.projeto.add(line([V3(ox,y,oz),V3(ox,y+1.6,oz)],0xf07a2a,1));cl('projeto','E '+Math.round(s*M/20),ox,oz,2.4,'M',1)}}
 PADS.forEach(p=>{const C=[[p.x-p.w/2,p.z-p.d/2],[p.x+p.w/2,p.z-p.d/2],[p.x+p.w/2,p.z+p.d/2],[p.x-p.w/2,p.z+p.d/2]];Gp.projeto.add(line(drape(C,yD,.35,true),0xf07a2a,1));C.forEach(([x,z])=>{const y=yD(x,z);Gp.projeto.add(line([V3(x,y,z),V3(x,y+2,z)],0xf07a2a,1))});
  hs('projeto',p.n,p.x,p.z,{fn:()=>openPad(p,false),n:p.n,d:[['Cota de projeto',nf(p.e)+' m'],['Dimensões',nf(p.w*M,0)+' × '+nf(p.d*M,0)+' m'],['Área',nf(p.w*p.d*M*M)+' m²'],['Taludes','corte 1:1,5 · aterro 1:2'],['Locação','4 piquetes nos cantos']]},1.4)});
 {let gmax=0;for(let i=1;i<G.length;i++)gmax=Math.max(gmax,Math.abs(G[i]-G[i-1])/((RS[i]-RS[i-1])*M)*100);
  let ci=0,cd=1e9;ROAD.forEach((p,i)=>{const d=near(p[0],p[1],RIVER)[0];if(d<cd){cd=d;ci=i}});
  let fmax=0;for(let k=0;k<cnt;k++)if(Math.hypot(pa.getX(k)-ROAD[ci][0],pa.getZ(k)-ROAD[ci][1])<6)fmax=Math.max(fmax,D[k]-H[k]);
  const mi=Math.round(ROAD.length*.3),len=RS.at(-1)*M;
  hs('projeto','Estrada · eixo',ROAD[mi][0],ROAD[mi][1],{n:'Estrada vicinal (exemplo)',d:[['Extensão',nf(len,0)+' m'],['Estacas','a cada 20 m ('+(Math.floor(len/20)+1)+')'],['Plataforma',nf(2*RW*M,0)+' m'],['Rampa máxima',nf(gmax,1)+' %'],['Greide na estaca '+Math.round(RS[mi]*M/20),nf(G[mi])+' m']]},1.4);
  hs('projeto','Travessia do córrego',ROAD[ci][0],ROAD[ci][1],{n:'Travessia do córrego',d:[['Estaca',String(Math.round(RS[ci]*M/20))],['Cota do greide',nf(G[ci])+' m'],['Altura máxima de aterro',nf(fmax)+' m'],['Obra','Bueiro a dimensionar']]},1.4)}

 /* volumes */
 {let cut=0,fil=0,cx=0,cz=0,fx=0,fz=0;const cell=(st*M)**2;for(let k=0;k<cnt;k++){const x=pa.getX(k),z=pa.getZ(k),df=H[k]-D[k];if(df>0){cut+=df;cx+=x*df;cz+=z*df}else if(df<0){fil-=df;fx-=x*df;fz-=z*df}}
  cx/=cut;cz/=cut;fx/=fil;fz/=fil;cut*=cell;fil*=cell;const r10=v=>Math.round(v/10)*10,bal=r10(cut)-r10(fil);
  const dd=[['Corte',nf(r10(cut),0)+' m³'],['Aterro',nf(r10(fil),0)+' m³'],['Balanço',(bal>0?'sobra ':'falta ')+nf(Math.abs(bal),0)+' m³'],['Malha de cálculo',nf(st*M,1)+' m'],['Método','Diferença entre superfícies']];
  hs('volumes','Corte · '+nf(r10(cut),0)+' m³',cx,cz,{n:'Volume de corte',d:dd},1.4);hs('volumes','Aterro · '+nf(r10(fil),0)+' m³',fx,fz,{n:'Volume de aterro',d:dd},1.4);
  $('#vCut').textContent=nf(r10(cut),0);$('#vFil').textContent=nf(r10(fil),0);$('#vBal').textContent=(bal>0?'+':'−')+nf(Math.abs(bal),0)}

 /* card */
 function openCard(layer,c){const sv=SERV[layer];
  card.innerHTML=`<button class="x" type="button" aria-label="Fechar">×</button><p class="tag"><i style="--c:${LC[layer]}"></i>${esc(LN[layer])}</p><h3>${esc(c.n)}</h3><dl>${c.d.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl><h4>${esc(sv.t)}</h4><p>${esc(sv.o)}</p><p><b>Para que serve:</b> ${esc(sv.s)}</p><p class="fine" style="margin-bottom:6px">Produtos</p><ul class="ent">${sv.e.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn or" target="_blank" rel="noopener" href="${esc(wa('Olá, 4D! Gostaria de um orçamento de '+sv.t.toLowerCase()+'.'))}">Solicitar orçamento no WhatsApp</a><p class="fine">Dados demonstrativos · coordenadas em sistema local fictício.</p>`;
  card.hidden=false;card.querySelector('.x').addEventListener('click',()=>card.hidden=true);card.querySelector('.x').focus({preventScroll:true})}

 /* camadas */
 const vis={},on=new Set(['relevo']);LAYERS.forEach(l=>vis[l.id]=0);
 const chips=$('#layers');chips.innerHTML=LAYERS.map(l=>`<button type="button" class="chip" data-l="${l.id}" style="--c:${l.c}" aria-pressed="false"><i></i>${l.n}</button>`).join('');
 const sync=()=>$$('.chip').forEach(b=>b.setAttribute('aria-pressed',on.has(b.dataset.l)));
 chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const id=b.dataset.l;on.has(id)?on.delete(id):on.add(id);sync()});
 const STEPS=[CAPA?['relevo','projeto']:['relevo'],['relevo'],['gnss','relevo'],['lotes','relevo'],['drone'],['projeto','relevo'],['volumes','projeto'],['relevo','gnss','lotes']];
 const VIEWS=[[[0,10],[0,135,165]],[[0,0],[-105,80,100]],[[0,0],[15,190,95]],[[-43,-23],[26,42,50]],[[30,-10],[34,58,62]],[[36,30],[72,58,84]],[[32,18],[-52,82,100]],[[0,0],[0,170,175]]];
 let fl=null,cur=-1,moved=false;
 function view(i){const[t,o]=VIEWS[i],k=camera.aspect<.9?1.55:1,ty=yH(t[0],t[1]);return{t:V3(t[0],ty,t[1]),p:V3(t[0]+o[0]*k,ty+o[1]*k,t[1]+o[2]*k)}}
 function fly(i,now){flyTo(view(i),now)}
 function flyTo(v,now,d=1700){if(now||reduce){camera.position.copy(v.p);controls.target.copy(v.t);fl=null;return}fl={fp:camera.position.clone(),ft:controls.target.clone(),v,t0:performance.now(),d}}
 function setStep(i,now){if(i===cur)return;cur=i;on.clear();STEPS[i].forEach(x=>on.add(x));sync();fly(i,now)}

 /* tamanho e câmera */
 let VW=1,VH=1;
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;VW=w;VH=h;renderer.setSize(w,h,false);camera.aspect=w/h;
  if(document.body.classList.contains('detail')){if(w>=900)camera.setViewOffset(w,h,w*.17,0,w,h);else camera.setViewOffset(w,h,0,h*.25,w,h)}
  else if(document.body.classList.contains('free'))camera.clearViewOffset();else if(w>=900)camera.setViewOffset(w,h,-w*(CAPA?.22:.17),0,w,h);else if(CAPA)camera.clearViewOffset();else camera.setViewOffset(w,h,0,h*.17,w,h);camera.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(stage);resize();

 /* modo explorar */
 function setFree(f){document.body.classList.toggle('free',f);controls.enableZoom=f;controls.enablePan=f;$('#freeBtn').textContent=f?'Sair':'Tela cheia';resize();if(!f){const s=$(`.step[data-step="${Math.max(0,cur)}"]`);if(s)s.scrollIntoView({block:'center'})}}
 $$('[data-free]').forEach(b=>b.addEventListener('click',()=>{if(DT.open)closePad();else setFree(!document.body.classList.contains('free'))}));
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(!card.hidden)card.hidden=true;else if(DT.open)closePad();else if(document.body.classList.contains('free'))setFree(false)}});
 const dolly=k=>{fl=null;moved=true;const o=camera.position.clone().sub(controls.target);const l=Math.max(controls.minDistance,Math.min(controls.maxDistance,o.length()*k));camera.position.copy(controls.target).add(o.setLength(l))};
 $('#zin').addEventListener('click',()=>dolly(.75));$('#zout').addEventListener('click',()=>dolly(1.33));$('#zreset').addEventListener('click',()=>fly(Math.max(0,cur)));
 controls.addEventListener('start',()=>{moved=true;fl=null});

 /* passos com a rolagem */
 const io=new IntersectionObserver(es=>{if(document.body.classList.contains('free'))return;es.forEach(e=>{if(e.isIntersecting)setStep(+e.target.dataset.step)})},{rootMargin:'-50% 0px -50% 0px'});
 $$('.step').forEach(s=>io.observe(s));
 let active=true;const vo=new IntersectionObserver(es=>{active=es[0].isIntersecting||document.body.classList.contains('free')});vo.observe(stage);

 /* leitura de coordenadas */
 if(fine){const ro=$('#ro'),rc=new THREE.Raycaster(),nd=new THREE.Vector2();let due=0;
  canvas.addEventListener('pointermove',e=>{const t=performance.now();if(t<due)return;due=t+70;const r=canvas.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(nd,camera);const h=rc.intersectObject(terrain)[0];
   if(h&&Math.abs(h.point.x)<90&&Math.abs(h.point.z)<90)ro.innerHTML=`E <b>${fmtE(h.point.x)}</b> · N <b>${fmtN(h.point.z)}</b> · Cota <b>${nf(smp(H,h.point.x,h.point.z))} m</b><br>Dados demonstrativos · sistema local fictício`})}

 /* ---------- maquete da plataforma: sobe, mostra corte/aterro, terraplena e loca ---------- */
 vis.det=0;
 const LIFT=14,DT={open:false,closing:false,lift:0,liftT:0,t:0,tt:0,spd:.45,auto:false,grp:null,lbl:[]};
 const det=$('#det'),dS=$('#det-s'),dR=$('#det-r');
 const cl01=x=>Math.max(0,Math.min(1,x)),sm01=x=>{x=cl01(x);return x*x*(3-2*x)},back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2;
 // seção A–A: terreno natural, projeto e superfície atual (sincronizada com a linha do tempo)
 function eNow(h,d){const S=DT.S,e1=Math.min(h,S.uRb.value);if(Math.abs(d-h)<=.02)return e1;const e2=Math.min(e1,Math.max(d,S.uRc.value));return Math.max(e2,Math.min(d,S.uRf.value))}
 function profInit(){const s=DT.secS;let lo=1e9,hi=-1e9;s.h.forEach((v,i)=>{lo=Math.min(lo,v,s.d[i]);hi=Math.max(hi,v,s.d[i])});lo=Math.floor(lo-1);hi=Math.ceil(hi+1.5);
  const X=i=>34+i/120*278,Yp=e=>116-(e-lo)/(hi-lo)*104;DT.pX=X;DT.pY=Yp;
  let g='';const st=hi-lo>12?4:hi-lo>6?2:1;for(let e=Math.ceil(lo/st)*st;e<=hi;e+=st){const y=Yp(e).toFixed(1);g+=`<line x1="34" x2="312" y1="${y}" y2="${y}" stroke="#d3d0c8" stroke-width=".6"/><text x="30" y="${(+y+3).toFixed(1)}" text-anchor="end">${e}</text>`}
  const Lm=DT.W*M,ds=Lm>250?100:50;for(let m=0;m<=Lm+.1;m+=ds){const x=(34+m/Lm*278).toFixed(1);g+=`<line x1="${x}" x2="${x}" y1="116" y2="119.5" stroke="#8a8c90" stroke-width=".8"/><text x="${x}" y="129" text-anchor="middle">${m}</text>`}
  const ln=a=>'M'+a.map((v,i)=>X(i).toFixed(1)+' '+Yp(v).toFixed(1)).join('L');
  $('#det-prof').innerHTML=`<rect width="320" height="140" rx="8" fill="#ebe9e3"/>${g}<line x1="34" x2="312" y1="116" y2="116" stroke="#8a8c90" stroke-width=".8"/><text x="312" y="138" text-anchor="end">distância (m)</text><text x="34" y="8" text-anchor="start">cota (m)</text><g id="pdyn"></g><path d="${ln(s.h)}" fill="none" stroke="#3d3f44" stroke-width="1.1" stroke-dasharray="3 2"/><path id="pdes" d="${ln(s.d)}" fill="none" stroke="#d9601a" stroke-width="1.5" stroke-dasharray="5 3" opacity="0"/>`;DT.pt=-1}
 function profUpd(){const t=DT.t;if(Math.abs(t-DT.pt)<.004)return;DT.pt=t;const s=DT.secS,X=DT.pX,Yp=DT.pY,E=s.h.map((h,i)=>eNow(h,s.d[i])),P=i=>X(i).toFixed(1),Q=e=>Yp(e).toFixed(1);
  const top='M'+E.map((e,i)=>P(i)+' '+Q(e)).join('L');let f='';
  if(t>1)for(let i=0;i<120;i++){const a=s.h[i]-E[i],b=s.h[i+1]-E[i+1];if(Math.abs(s.h[i]-s.d[i])<.02&&Math.abs(s.h[i+1]-s.d[i+1])<.02)continue;if(Math.abs(a)<.02&&Math.abs(b)<.02)continue;
   f+=`<path fill="${a+b>0?'rgba(232,104,30,.8)':'rgba(60,135,205,.78)'}" d="M${P(i)} ${Q(s.h[i])}L${P(i+1)} ${Q(s.h[i+1])}L${P(i+1)} ${Q(E[i+1])}L${P(i)} ${Q(E[i])}Z"/>`}
  $('#pdyn').innerHTML=`<path d="${top}L312 116L34 116Z" fill="#d9d0c0"/>${f}<path d="${top}" fill="none" stroke="#16171a" stroke-width="1.7" stroke-linejoin="round"/>`;$('#pdes').setAttribute('opacity',cl01((t-.9)*5).toFixed(2))}
 const ss=(a,b,x)=>{x=cl01((x-a)/(b-a));return x*x*(3-2*x)},stepR=x=>Math.floor(x)+ss(.4,1,x-Math.floor(x));
 // superfície em camadas: natural -> corte (camadas retiradas) -> aterro (camadas compactadas)
 const GQ=`uniform float uRb;uniform float uRc;uniform float uRf;uniform float uEx;uniform float uLs;uniform float uDat;uniform float uY0;
float q(float h){float v=h/uLs;return (floor(v)+smoothstep(0.72,1.0,fract(v)))*uLs;}
float yv(float e){return uY0+(e-uDat)/5.0*uEx;}
float surf(float h,float d){float hq=q(h);float e1=min(hq,uRb);float wk=step(0.02,abs(d-h));float e2=mix(e1,min(e1,max(d,uRc)),wk);return mix(e2,max(e2,min(d,uRf)),wk);}
`;
 function buildBlock(p,lots){
  const mx=14,mz=12,x0=p.x-p.w/2-mx,x1=p.x+p.w/2+mx,z0=p.z-p.d/2-mz,z1=p.z+p.d/2+mz,W=x1-x0,Dd=z1-z0,r=small?.6:.34,nx=Math.round(W/r),nz=Math.round(Dd/r);
  const g=new THREE.PlaneGeometry(W,Dd,nx,nz);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);
  const P2=g.attributes.position,c2=P2.count,h=new Float32Array(c2),d=new Float32Array(c2),m=new Float32Array(c2);
  let cut=0,fil=0,minH=1e9,maxH=-1e9,minD=1e9,maxD=-1e9;
  for(let k=0;k<c2;k++){const x=P2.getX(k),z=P2.getZ(k),hv=eH(x,z),[dx,dz]=padD(p,x,z),dv=slope(hv,p.e,Math.hypot(dx,dz)*M);h[k]=hv;d[k]=dv;m[k]=!dx&&!dz?1:0;
   const df=hv-dv;if(df>0)cut+=df;else fil-=df;minH=Math.min(minH,hv);maxH=Math.max(maxH,hv);minD=Math.min(minD,dv);maxD=Math.max(maxD,dv)}
  const ca=(W/nx*M)*(Dd/nz*M);cut*=ca;fil*=ca;
  // maquete: exagero vertical próprio e camadas de 0,5 m ou 1 m conforme o desnível
  const lo=Math.min(minH,minD),rel=Math.max(maxH,maxD)-lo,EXB=Math.min(EX*4,Math.max(EX,.2*Math.max(W,Dd)*M/rel)),Ls=rel>14?1:.5;
  const qf=v=>{v/=Ls;return (Math.floor(v)+ss(.72,1,v-Math.floor(v)))*Ls};let minDc=1e9,minF=1e9,maxF=-1e9;
  for(let k=0;k<c2;k++){const hv=h[k],dv=d[k],df=hv-dv;P2.setY(k,Y(p.e)+(hv-p.e)/M*EXB);if(Math.abs(df)>.02){minF=Math.min(minF,qf(hv),dv);if(df>0)minDc=Math.min(minDc,dv);else maxF=Math.max(maxF,dv)}}
  [['aH',h],['aD',d],['aP',m]].forEach(([a,v])=>g.setAttribute(a,new THREE.BufferAttribute(v,1)));
  const Yb=e=>Y(p.e)+(e-p.e)/M*EXB,h0=Math.floor(minH/Ls)*Ls,hTop=Math.ceil(maxH/Ls)*Ls,base=Yb(lo)-3.2,f0=Math.floor(minF*2)/2;
  Object.assign(DT,{h0,Ls,nL:Math.round((hTop-h0)/Ls),hTop,nC:minDc<1e8?Math.round((hTop-Math.floor(minDc/Ls)*Ls)/Ls):0,f0,nF:maxF>-1e8?Math.ceil((maxF-f0)/.5):0,EXB,lo,py:Yb(p.e)});
  const S={uRb:{value:h0},uRc:{value:1e4},uRf:{value:-1e4},uEx:{value:EX},uLs:{value:Ls},uDat:{value:p.e},uY0:{value:Y(p.e)},uCutHi:{value:0},uFillHi:{value:0},uEng:{value:0},uGhost:{value:0},uGhostUp:{value:0},uLo:{value:minH},uHi:{value:maxH},uBase:{value:base}};
  const topM=new THREE.ShaderMaterial({uniforms:S,extensions:{derivatives:true},
   vertexShader:GQ+`attribute float aH;attribute float aD;attribute float aP;varying vec3 vW;varying float vE;varying float vHq;varying float vD;varying float vH;varying float vP;varying float vWk;
void main(){float e=surf(aH,aD);vec3 p=position;p.y=yv(e);vE=e;vHq=min(q(aH),uRb);vD=aD;vH=aH;vP=aP;vWk=step(0.02,abs(aD-aH));vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
   fragmentShader:`uniform float uCutHi;uniform float uFillHi;uniform float uLo;uniform float uHi;uniform float uLs;uniform float uEng;varying vec3 vW;varying float vE;varying float vHq;varying float vD;varying float vH;varying float vP;varying float vWk;
void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(n.y<0.0)n=-n;
float l1=max(dot(n,normalize(vec3(-0.45,0.8,0.42))),0.0),l2=max(dot(n,normalize(vec3(0.6,0.45,-0.3))),0.0);float sh=0.3+0.62*l1+0.16*l2;
float riser=1.0-smoothstep(0.8,0.95,n.y);float hn=clamp((vE-uLo)/max(uHi-uLo,1.0),0.0,1.0);
vec3 col=mix(vec3(0.7,0.72,0.74),vec3(0.97,0.965,0.955),hn)*sh;
float nat=1.0-smoothstep(0.02,0.08,abs(vE-vHq));float lv=ceil((vE-0.03)/uLs)*uLs;float mst=step(mod(lv+0.1,5.0),0.2);
col=mix(col,vec3(0.95,0.48,0.17)*(0.5+0.6*sh),riser*mst*nat*0.92);
float done=vWk*uEng*(1.0-smoothstep(0.02,0.1,abs(vE-vD)));float pad=smoothstep(0.4,0.6,vP);
vec3 eng=mix(vH>vD?vec3(0.64,0.35,0.23):vec3(0.76,0.62,0.47),vec3(0.89,0.85,0.77),pad)*(0.42+0.68*sh);col=mix(col,eng,done);
float fl=smoothstep(0.03,0.15,vE-vHq)*vWk;col=mix(col,vec3(0.3,0.57,0.86)*(0.5+0.62*sh),fl*uFillHi*0.9);
float cr=step(0.02,vH-vD)*smoothstep(0.02,0.12,vE-vD);col=mix(col,vec3(0.96,0.46,0.14)*(0.5+0.62*sh),cr*uCutHi*0.88);
gl_FragColor=vec4(col,1.0);}`});
  const wallM=new THREE.ShaderMaterial({uniforms:S,side:THREE.DoubleSide,
   vertexShader:GQ+`attribute float aH;attribute float aD;attribute float aB;uniform float uBase;varying vec3 vN;varying float vY;varying float vNat;
void main(){float top=yv(surf(aH,aD));vec3 p=position;p.y=aB>0.5?uBase:top;vY=p.y;vNat=yv(min(q(aH),uRb));vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
   fragmentShader:`uniform float uFillHi;uniform float uEx;varying vec3 vN;varying float vY;varying float vNat;
void main(){float sh=0.55+0.45*max(dot(normalize(vN),normalize(vec3(-0.5,0.3,0.8))),0.0);float m1=uEx/5.0;vec3 c;
if(vY>vNat+0.01){c=mix(vec3(0.8,0.7,0.56),vec3(0.32,0.58,0.86),uFillHi);c*=0.92+0.08*step(0.5,fract(vY/(m1*0.5)));}
else if(vNat-vY<0.2){c=vec3(0.24,0.19,0.14);}
else{float b=floor((vY+400.0)/m1);c=mod(b,2.0)<1.0?vec3(0.69,0.39,0.24):vec3(0.8,0.52,0.33);c*=0.88+0.12*fract(sin(b*12.9898)*43758.5453);}
gl_FragColor=vec4(c*sh,1.0);}`});
  const ghostM=new THREE.ShaderMaterial({uniforms:S,transparent:true,depthWrite:false,side:THREE.DoubleSide,extensions:{derivatives:true},
   vertexShader:GQ+`attribute float aH;attribute float aD;uniform float uGhostUp;varying float vGap;varying vec3 vW;
void main(){float eg=min(q(aH),uRb);vGap=eg-surf(aH,aD);vec3 p=position;p.y=yv(eg)+uGhostUp;vW=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
   fragmentShader:`uniform float uGhost;varying float vGap;varying vec3 vW;
void main(){if(vGap<0.03)discard;vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));if(n.y<0.0)n=-n;float sh=0.55+0.45*max(dot(n,normalize(vec3(-0.45,0.8,0.42))),0.0);
gl_FragColor=vec4(vec3(1.0,0.56,0.22)*sh,uGhost*(0.3+0.3*(1.0-n.y)));}`});
  const grp=new THREE.Group(),top=new THREE.Mesh(g,topM);top.frustumCulled=false;grp.add(top);
  const ghost=new THREE.Mesh(g,ghostM);ghost.frustumCulled=false;ghost.renderOrder=3;grp.add(ghost);
  const side=(ks,nr)=>{const pos=[],ah=[],ad=[],ab=[],nm=[],idx=[];ks.forEach((k,i)=>{const x=P2.getX(k),z=P2.getZ(k);pos.push(x,0,z,x,0,z);ah.push(h[k],h[k]);ad.push(d[k],d[k]);ab.push(0,1);nm.push(...nr,...nr);if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
   const gg=new THREE.BufferGeometry();[['position',pos,3],['normal',nm,3],['aH',ah,1],['aD',ad,1],['aB',ab,1]].forEach(([a,v,s])=>gg.setAttribute(a,new THREE.Float32BufferAttribute(v,s)));gg.setIndex(idx);const ms=new THREE.Mesh(gg,wallM);ms.frustumCulled=false;return ms};
  const row=j=>Array.from({length:nx+1},(_,i)=>j*(nx+1)+i),col=i=>Array.from({length:nz+1},(_,j)=>j*(nx+1)+i);
  grp.add(side(row(0),[0,0,-1]),side(row(nz),[0,0,1]),side(col(0),[-1,0,0]),side(col(nx),[1,0,0]));
  const plate=std(new THREE.BoxGeometry(W+1.2,.35,Dd+1.2),0x1d2024,1,{roughness:.6,metalness:.2});plate.position.set((x0+x1)/2,base-.18,(z0+z1)/2);grp.add(plate);DT.plate=plate;
  const py=Yb(p.e),sheet=mesh(flat(new THREE.PlaneGeometry(p.w,p.d)),0xf07a2a,0);sheet.material.depthWrite=false;sheet.renderOrder=4;sheet.position.set(p.x,py+.03,p.z);grp.add(sheet);
  const C=[[p.x-p.w/2,p.z-p.d/2],[p.x+p.w/2,p.z-p.d/2],[p.x+p.w/2,p.z+p.d/2],[p.x-p.w/2,p.z+p.d/2]];
  const sheetL=line([...C,C[0]].map(([x,z])=>V3(x,py+.05,z)),0xf07a2a,0);grp.add(sheetL);
  const addLab=(txt,cls,fn,html)=>{const el=document.createElement('span');el.className='cl w'+(cls?' '+cls:'');if(html)el.innerHTML=txt;else el.textContent=txt;lab.append(el);const L={el,layer:'det',s:-1,a:0,dyn:fn};LB.push(L);DT.lbl.push(L);return L};
  // divisas (esticadas depois dos piquetes, como linhas de nylon)
  const seg=[];const S2=(a,b)=>seg.push(V3(a[0],py+.07,a[1]),V3(b[0],py+.07,b[1]));let VX,LOTS=[];
  if(lots){const xs=[0,1,2,3,4,5].map(c=>QX0+c*6),zs=[QZ0,ZM,QZ1];S2([xs[0],QZ0],[xs[5],QZ0]);S2([xs[5],QZ0],[xs[5],QZ1]);S2([xs[5],QZ1],[xs[0],QZ1]);S2([xs[0],QZ1],[xs[0],QZ0]);S2([xs[0],ZM],[xs[5],ZM]);for(let c=1;c<5;c++)S2([xs[c],QZ0],[xs[c],QZ1]);
   VX=[];zs.forEach(z=>xs.forEach(x=>VX.push([x,z])));[[QZ0,ZM],[ZM,QZ1]].forEach(([za,zb],rw)=>{for(let c=0;c<5;c++)LOTS.push({n:'L'+String(rw*5+c+1).padStart(2,'0'),x:xs[c]+3,z:(za+zb)/2,a:6*(zb-za)*M*M})})}
  else{C.forEach((a,i)=>S2(a,C[(i+1)%4]));VX=C;LOTS=[{n:p.n,x:p.x,z:p.z,a:p.w*p.d*M*M}]}
  const segO=seg.map(v=>v.clone()),lg=new THREE.BufferGeometry().setFromPoints(seg),lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x1c1d20,transparent:true,opacity:.95}));lg.setDrawRange(0,0);grp.add(lines);
  let per=0;for(let i=0;i<seg.length;i+=2)per+=seg[i].distanceTo(seg[i+1])*M;
  // piquete (ponto exato, com prego) + estaca testemunha (identificação)
  const wood=0xc8a173,stG=new THREE.BoxGeometry(.2,2.1,.2),capG=new THREE.BoxGeometry(.23,.5,.23),pqG=new THREE.BoxGeometry(.5,.2,.5),nailG=new THREE.CylinderGeometry(.06,.06,.08,8);
  const stakes=VX.map(([x,z])=>{const s=new THREE.Group();s.position.set(x,py,z);const pq=std(pqG,wood,1,{roughness:.9,metalness:0});pq.position.y=.1;const nl=std(nailG,0x222222);nl.position.y=.24;
   const es=new THREE.Group();es.position.set(.75,0,.55);const st=std(stG,wood,1,{roughness:.9,metalness:0});st.position.y=1.05;const cp=std(capG,0xe0661c,1,{roughness:.7,metalness:0});cp.position.y=1.9;es.add(st,cp);s.add(pq,nl,es);s.visible=false;grp.add(s);return s});
  const vlab=VX.map(([x,z],i)=>addLab('V'+String(i+1).padStart(2,'0'),'',o=>o.set(x+.75,py+2.9+grp.position.y,z+.55)));
  const llab=LOTS.map(o=>addLab(`${esc(o.n)}<small>${nf(o.a,0)} m²</small>`,'lot',v=>v.set(o.x,py+.4+grp.position.y,o.z),1));
  // estação total sobre um marco, fora da área de obra
  let best=0,bd=1e9;const ax=p.x-p.w*.32,az=p.z+p.d/2+6;
  for(let k=0;k<c2;k++){if(Math.abs(h[k]-d[k])>.02)continue;const dd=Math.hypot(P2.getX(k)-ax,P2.getZ(k)-az);if(dd<bd){bd=dd;best=k}}
  const sx=P2.getX(best),sz=P2.getZ(best),sy=Yb(qf(h[best])),ts=new THREE.Group();ts.position.set(sx,sy,sz);ts.visible=false;
  const tv=new THREE.Vector3(),cylB=(a,b,rr,c)=>{const m=std(new THREE.CylinderGeometry(rr,rr,a.distanceTo(b),8),c,1,{roughness:.55,metalness:.25});m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V3(0,1,0),tv.subVectors(b,a).normalize());return m};
  [0,2.094,4.189].forEach(a=>ts.add(cylB(V3(Math.sin(a)*.8,0,Math.cos(a)*.8),V3(Math.sin(a)*.12,2.02,Math.cos(a)*.12),.045,0xd9b24a)));
  const mc=std(new THREE.BoxGeometry(.34,.18,.34),0x9a9b96,1,{roughness:.9,metalness:0});mc.position.y=.09;
  const tp=std(new THREE.CylinderGeometry(.3,.3,.08,16),0x2a2d31);tp.position.y=2.06;ts.add(mc,tp);
  const head=new THREE.Group();head.position.y=2.1;ts.add(head);
  const hb=std(new THREE.CylinderGeometry(.24,.28,.14,16),0x2a2d31);hb.position.y=.07;
  const body=std(new THREE.BoxGeometry(.5,.44,.34),0xeeece6,1,{roughness:.45,metalness:.1});body.position.y=.36;
  const band=std(new THREE.BoxGeometry(.52,.07,.36),0xf07a2a);band.position.y=.17;
  const scr=mesh(new THREE.PlaneGeometry(.3,.18),0x2b4a5e);scr.position.set(0,.36,-.175);
  const tel=std(new THREE.CylinderGeometry(.09,.11,.6,14),0x26292d);tel.rotation.x=Math.PI/2;tel.position.set(0,.66,.06);
  const lens=mesh(new THREE.CircleGeometry(.075,14),0xff5a3c);lens.position.set(0,.66,.365);
  head.add(hb,body,band,scr,tel,lens);grp.add(ts);
  const laser=line([V3(sx,sy,sz),V3(sx,sy,sz)],0xff3b30,0);laser.renderOrder=5;grp.add(laser);
  const prism=new THREE.Group(),pole=std(new THREE.CylinderGeometry(.03,.03,1.8,8),0xf3f2ee);pole.position.y=.9;
  const pr=std(new THREE.SphereGeometry(.12,14,10),0xc9ced4,1,{metalness:.85,roughness:.2});pr.position.y=1.85;const dot=mesh(new THREE.SphereGeometry(.05,10,8),0xff3b30);dot.position.y=1.85;prism.add(pole,pr,dot);prism.visible=false;grp.add(prism);
  const ring=mesh(flat(new THREE.RingGeometry(.45,.6,40)),0xf07a2a,0);ring.material.depthWrite=false;ring.visible=false;grp.add(ring);
  const tsl=addLab('Estação total','',o=>o.set(sx,sy+5.2+grp.position.y,sz));
  // plano da seção A–A
  const secH=Yb(Math.max(maxH,maxD))+1.4-base,sec=mesh(new THREE.PlaneGeometry(W,secH),0xffffff,0);sec.material.depthWrite=false;sec.renderOrder=2;sec.position.set((x0+x1)/2,base+secH/2,p.z);grp.add(sec);
  const secL=line([V3(x0,base,p.z),V3(x0,base+secH,p.z),V3(x1,base+secH,p.z),V3(x1,base,p.z)],0xf07a2a,0,[.6,.45]);grp.add(secL);
  const sA=[x0,x1].map(x=>addLab('A','sec',o=>o.set(x,base+secH+.7+grp.position.y,p.z)));
  // números da etapa
  let mxC=0,mxF=0,aC=0,aF=0,gs=0,gn=0;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,df=h[k]-d[k];if(df>.02){mxC=Math.max(mxC,df);aC+=ca}else if(df<-.02){mxF=Math.max(mxF,-df);aF+=ca}if(i<nx&&j<nz){gs+=Math.hypot((h[k+1]-h[k])/(W/nx*M),(h[k+nx+1]-h[k])/(Dd/nz*M));gn++}}
  const secS={h:[],d:[]};for(let i=0;i<=120;i++){const x=x0+W*i/120,hv=eH(x,p.z),[dx,dz]=padD(p,x,p.z);secS.h.push(hv);secS.d.push(slope(hv,p.e,Math.hypot(dx,dz)*M))}
  scene.add(grp);
  Object.assign(DT,{grp,S,sheet,sheetL,lines,lg,seg:segO,nSeg:seg.length/2,stakes,vlab,llab,ts,head,laser,prism,ring,tsl,sec,secL,sA,secS,sx,sy,sz,VX,LOTS,per,rect:[x0,z0,x1,z1],W,Dd,cut,fil,nV:VX.length,info:{mxC,mxF,aC,aF,slope:gs/gn*100,area:W*Dd*M*M,minH,maxH}});
  return {x0,x1}}
 function openPad(p,lots){if(DT.grp)cleanPad();card.hidden=true;
  DT.prevFree=document.body.classList.contains('free');DT.prevOn=[...on];DT.prevCam={p:camera.position.clone(),t:controls.target.clone()};
  buildBlock(p,lots);Object.assign(DT,{open:true,closing:false,p,lots,lift:0,liftT:1,t:0,tt:0,auto:true,userCam:false,sel:-1,stg:-1,stgInit:false,vc:-1,vf:-1,vn:-1,lpr:-1});
  U.uHole.value.set(...DT.rect);on.clear();sync();
  document.body.classList.add('free','detail');controls.enableZoom=controls.enablePan=true;$('#freeBtn').textContent='Sair';resize();
  $('#det-k').textContent=lots?'Plataforma do loteamento · exemplo':'Plataforma de projeto · exemplo';$('#det-t').textContent=lots?'Quadra 07':p.n;
  const I=DT.info,bal=Math.round(DT.cut/10)*10-Math.round(DT.fil/10)*10,trips=Math.ceil(Math.abs(bal)/12);
  DT.stats=[
   [['Área do modelo',nf(I.area/1e4,2)+' ha'],['Desnível',nf(I.maxH-I.minH,1)+' m'],['Declividade média',nf(I.slope,1)+' %'],['Camadas do modelo',DT.Ls===1?'1,0 m':'0,5 m']],
   [['Volume de corte','0 m³','dn-c'],['Altura máx. de corte',nf(I.mxC,2)+' m'],['Área de corte',nf(Math.round(I.aC/10)*10,0)+' m²'],['Talude de corte','1 : 1,5']],
   [['Volume de aterro','0 m³','dn-f'],['Altura máx. de aterro',nf(I.mxF,2)+' m'],['Camadas compactadas',Math.max(1,Math.ceil(I.mxF/.5))+' × 0,5 m'],['Balanço',(bal>=0?'Sobra ':'Falta ')+nf(Math.abs(bal),0)+' m³','',`≈ ${trips} viagens de caminhão de 12 m³`]],
   [[lots?'Lotes':'Área da plataforma',lots?DT.LOTS.length+' × '+nf(DT.LOTS[0].a,0)+' m²':nf(p.w*p.d*M*M,0)+' m²'],['Vértices locados','0 de '+DT.nV,'dn-v'],[lots?'Divisas':'Perímetro',nf(DT.per,0)+' m'],['Cota da plataforma',nf(p.e,2)+' m']]];
  $('#det-tb tbody').innerHTML=DT.VX.map(([x,z],i)=>`<tr data-v="${i}" tabindex="0"><td>V${String(i+1).padStart(2,'0')}</td><td>${fmtE(x)}</td><td>${fmtN(z)}</td><td>${nf(p.e,2)}</td></tr>`).join('');
  $('#det-wa').href=wa('Olá, 4D! Gostaria de um orçamento de locação e cálculo de volumes de '+(lots?'lotes':'plataforma')+'.');
  DT.caps=[`Terreno natural do levantamento, montado em camadas de ${DT.Ls===1?'1 m':'0,5 m'}. As bordas laranja são as curvas mestras, a cada 5 m. O plano tracejado marca a seção A–A do gráfico.`,
   `Corte: tudo o que está acima do projeto sai em camadas, de cima para baixo. O volume retirado fica em laranja translúcido; o talude de corte fica 1:1,5.`,
   `Aterro: o material volta em camadas de 0,5 m, compactadas uma a uma (azul), até a cota ${nf(p.e)} m. Talude de aterro 1:2.`,
   lots?`Locação: a estação total, sobre um marco, aponta cada vértice. A equipe crava o piquete no ponto exato e a estaca testemunha ao lado; depois estica as divisas dos ${DT.LOTS.length} lotes.`:`Locação: a estação total, sobre um marco, aponta os 4 cantos da plataforma. Em cada um, piquete no ponto exato e estaca testemunha ao lado.`];
  profInit();det.hidden=false;det.scrollTop=0;flyTo(stageView(0))}
 function stageView(i){const p=DT.p,cy=Y(p.e)+LIFT-2.5,s=Math.max(DT.W,DT.Dd)*(camera.aspect<.9?1.7:camera.aspect<1.2?1.3:1.04),V=[[32,33,1.45],[62,24,1.22],[-32,28,1.25],[-8,44,1.1]][i],th=V[0]*Math.PI/180,ph=V[1]*Math.PI/180,d=s*V[2],oz=i===3?p.d*.15:0;
  return {t:V3(p.x,cy,p.z+oz),p:V3(p.x+d*Math.sin(th)*Math.cos(ph),cy+d*Math.sin(ph),p.z+oz+d*Math.cos(th)*Math.cos(ph))}}
 function renderStage(stg){const n=$('#det-n');n.innerHTML=DT.stats[stg].map(x=>`<div><span>${esc(x[0])}</span><b${x[2]?` id="${x[2]}"`:''}>${esc(x[1])}</b>${x[3]?`<em>${esc(x[3])}</em>`:''}</div>`).join('');
  n.classList.remove('sw');void n.offsetWidth;n.classList.add('sw');DT.vc=DT.vf=DT.vn=-1;$('#det-tbc').hidden=stg!==3;$('#det-cap').textContent=DT.caps[stg];$('#det-sn').textContent=['Terreno natural','Corte','Aterro','Locação'][stg]}
 function closePad(){if(!DT.open)return;DT.closing=true;DT.liftT=0;DT.open=false;det.hidden=true;document.body.classList.remove('detail');
  on.clear();(DT.prevOn||['relevo']).forEach(x=>on.add(x));sync();
  if(DT.prevFree){resize();flyTo(DT.prevCam)}else{setFree(false);flyTo(DT.prevCam)}}
 function cleanPad(){const g=DT.grp;if(!g)return;scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});DT.lbl.forEach(L=>{L.el.remove();const i=LB.indexOf(L);if(i>=0)LB.splice(i,1)});DT.lbl=[];DT.grp=null;DT.closing=false;U.uHoleA.value=0;vis.det=0}
 $('#det-x').addEventListener('click',closePad);
 dS.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;DT.auto=false;const s=+b.dataset.s;if(DT.t>s+1||DT.t<s)DT.t=s;DT.tt=s+1;DT.spd=.6});
 $('#det-p').addEventListener('click',()=>{DT.auto=false;DT.t=0;DT.tt=4;DT.spd=.42;DT.userCam=false;DT.sel=-1;$$('#det-tb tr').forEach(x=>x.classList.remove('on'))});
 dR.addEventListener('input',()=>{DT.auto=false;DT.t=DT.tt=dR.value/100});
 $('#det-tb').addEventListener('click',e=>{const r=e.target.closest('tr[data-v]');if(!r)return;const i=+r.dataset.v;DT.sel=DT.sel===i?-1:i;$$('#det-tb tr[data-v]').forEach(x=>x.classList.toggle('on',+x.dataset.v===DT.sel))});
 $('#det-tb').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const r=e.target.closest('tr[data-v]');if(r){e.preventDefault();r.click()}}});
 controls.addEventListener('start',()=>{if(DT.open)DT.userCam=true});
 const dBtn=$$('#det-s button');
 const bounce=x=>{const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984375};
 function updPad(dt){if(!DT.grp)return;DT.lift+=(DT.liftT-DT.lift)*Math.min(1,dt*(reduce?60:2.2));const L=DT.lift;DT.grp.position.y=(1-(1-L)**3)*LIFT;U.uHoleA.value=L;
  if(DT.closing){vis.det=0;if(L<.01)cleanPad();return}
  if(DT.auto&&L>.35){DT.auto=false;DT.tt=4;DT.spd=.42}
  const f=reduce?60:1,sp=DT.spd*(DT.t<1?1.5:DT.t>=3?.36:1);if(DT.t<DT.tt)DT.t=Math.min(DT.tt,DT.t+dt*sp*f);else if(DT.t>DT.tt)DT.t=Math.max(DT.tt,DT.t-dt*1.6*f);
  const t=DT.t,S=DT.S,b=cl01(t),c=cl01(t-1),fl=cl01(t-2),loc=cl01(t-3);
  S.uEx.value=EX+(DT.EXB-EX)*sm01(L);S.uBase.value=Y(DT.p.e)+(DT.lo-DT.p.e)/M*S.uEx.value-3.2;DT.plate.position.y=S.uBase.value-.18;
  S.uRb.value=DT.h0+stepR(b*DT.nL);S.uRc.value=DT.nC?DT.hTop-stepR(c*DT.nC):1e4;S.uRf.value=DT.nF?DT.f0+.5*stepR(fl*DT.nF):-1e4;
  S.uCutHi.value=cl01((t-1)*6)*(1-cl01((t-2)*4));S.uFillHi.value=cl01((t-2)*8)*(1-cl01((t-2.85)*6.6));S.uEng.value=cl01((t-1)*4);
  S.uGhost.value=cl01((t-1)*5)*(1-cl01((t-2)*2.2));S.uGhostUp.value=sm01((t-2)*2.2)*5;
  const so=cl01((t-1)*5)*(1-cl01((t-2.9)*8));DT.sheet.material.opacity=.16*so;DT.sheetL.material.opacity=so;
  vis.det=cl01((L-.85)*6);
  const sf=cl01((L-.9)*8)*(1-.6*loc);DT.sec.material.opacity=.06*sf;DT.secL.material.opacity=.7*sf;DT.sA.forEach(l=>l.a=sf);
  // locação: estação total aponta, prisma no ponto, piquete cai, anel de confirmação
  const n=DT.stakes.length,dv=.66/n,lv=loc-.12;let cur=-1,cu=0,done=0;
  DT.stakes.forEach((s,i)=>{const u=(lv-i*dv)/dv,e=cl01((u-.45)/.35);s.visible=e>0;s.position.y=DT.py+(1-bounce(e))*2.6;if(e>=1)done++;if(u>=0&&u<1){cur=i;cu=u}
   DT.vlab[i].a=DT.sel===i?1:(!DT.lots&&loc>=.99)?1:(u>=0&&u<1.8?cl01(Math.min(u*5,(1.8-u)*2.5)):0)});
  DT.ts.visible=loc>0;DT.ts.scale.setScalar(Math.max(.001,back(cl01(loc/.1))*1.6));DT.tsl.a=cl01((loc-.05)*10);
  const tg=cur>=0?cur:DT.sel>=0&&loc>=1?DT.sel:(lv>=n*dv?n-1:0),gx=DT.VX[tg][0],gz=DT.VX[tg][1];
  let ya=Math.atan2(gx-DT.sx,gz-DT.sz)-DT.head.rotation.y;ya=Math.atan2(Math.sin(ya),Math.cos(ya));DT.head.rotation.y+=ya*Math.min(1,dt*(reduce?60:9));
  const lo=cur>=0?(cu<.75?1:(1-cu)/.25):0;DT.laser.material.opacity=.95*lo;
  if(lo>0){const pa=DT.laser.geometry.attributes.position,hy=DT.head.rotation.y;pa.setXYZ(0,DT.sx+Math.sin(hy)*.6,DT.sy+4.42,DT.sz+Math.cos(hy)*.6);pa.setXYZ(1,gx,DT.py+1.85,gz);pa.needsUpdate=true}
  DT.prism.visible=cur>=0&&cu<.8;if(DT.prism.visible)DT.prism.position.set(gx,DT.py,gz);
  let rk=-1,ri=cur;if(cur>=0&&cu>=.62)rk=(cu-.62)/.38;else if(DT.sel>=0&&loc>=1){rk=(performance.now()/1100)%1;ri=DT.sel}
  DT.ring.visible=rk>=0;if(rk>=0){DT.ring.position.set(DT.VX[ri][0],DT.py+.04,DT.VX[ri][1]);DT.ring.scale.setScalar(.4+rk*1.8);DT.ring.material.opacity=(1-rk)*.85}
  const pr=cl01((loc-.8)/.15)*DT.nSeg;if(pr!==DT.lpr){DT.lpr=pr;const kk=Math.floor(pr),fr=pr-kk,pa2=DT.lg.attributes.position;
   for(let i=0;i<DT.nSeg;i++){const a=DT.seg[2*i],bb=DT.seg[2*i+1];if(i===kk)pa2.setXYZ(2*i+1,a.x+(bb.x-a.x)*fr,a.y,a.z+(bb.z-a.z)*fr);else pa2.setXYZ(2*i+1,bb.x,bb.y,bb.z)}pa2.needsUpdate=true;DT.lg.setDrawRange(0,pr>0?Math.min(DT.nSeg,kk+1)*2:0)}
  const la=cl01((loc-.9)*10);DT.llab.forEach(l=>l.a=la);
  // números ao vivo
  const vc=Math.round(DT.cut*sm01(c)/10)*10,vf=Math.round(DT.fil*sm01(fl)/10)*10;let el;
  if(vc!==DT.vc&&(el=$('#dn-c'))){DT.vc=vc;el.textContent=nf(vc,0)+' m³'}if(vf!==DT.vf&&(el=$('#dn-f'))){DT.vf=vf;el.textContent=nf(vf,0)+' m³'}if(done!==DT.vn&&(el=$('#dn-v'))){DT.vn=done;el.textContent=done+' de '+n}
  profUpd();
  dBtn.forEach((x,i)=>x.style.setProperty('--p',cl01(t-i).toFixed(3)));
  const stg=Math.min(3,Math.max(0,Math.ceil(t-1e-3)-1));if(stg!==DT.stg){DT.stg=stg;dBtn.forEach(x=>x.setAttribute('aria-pressed',+x.dataset.s===stg));renderStage(stg);if(DT.stgInit&&!DT.userCam)flyTo(stageView(stg),false,2400);DT.stgInit=true}
  if(document.activeElement!==dR)dR.value=Math.round(t*100)}
 {const rc=new THREE.Raycaster(),nd=new THREE.Vector2();let pd=null;canvas.addEventListener('pointerdown',e=>pd=[e.clientX,e.clientY]);
  canvas.addEventListener('click',e=>{if(!pd||Math.hypot(e.clientX-pd[0],e.clientY-pd[1])>6||DT.open)return;const r=canvas.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);rc.setFromCamera(nd,camera);const h=rc.intersectObject(terrain)[0];if(!h)return;
   const inP=p=>padD(p,h.point.x,h.point.z).every(v=>v===0);if(vis.lotes>.5&&inP(LPAD))openPad(LPAD,true);else if(vis.projeto>.5){const q=PADS.find(inP);if(q)openPad(q,false)}})}

 /* loop */
 const setOp=(g,a)=>{g.visible=a>.01;if(g.visible)g.traverse(o=>{const m=o.material;if(m)m.opacity=(m.userData.b??1)*a})};
 const v3=V3(0,0,0),tmp=V3(0,0,0);
 function place(){const pj=U.uProj.value,pl=U.uLot.value;for(const L of LB){const a=vis[L.layer]*(L.a??1);if(a<.35){if(L.s!==0){L.el.style.visibility='hidden';L.s=0}continue}
  if(L.dyn)L.dyn(v3);else{const h=smp(H,L.x,L.z),e=h+(smp(D,L.x,L.z)-h)*pj+(smp(DL,L.x,L.z)-h)*pl;v3.set(L.x,Y(e)+L.off,L.z)}
  v3.project(camera);if(v3.z>1||Math.abs(v3.x)>1.05||Math.abs(v3.y)>1.05){if(L.s!==0){L.el.style.visibility='hidden';L.s=0}continue}
  if(L.s!==1){L.el.style.visibility='visible';L.s=1}L.el.style.transform=`translate(${((v3.x+1)/2*VW).toFixed(1)}px,${((1-v3.y)/2*VH).toFixed(1)}px)`;L.el.style.opacity=Math.min(1,(a-.35)/.4).toFixed(2)}}
 let last=performance.now(),T=0,first=true;
 if(CAPA)controls.enabled=false;
 setStep(0,true);
 const HOOK=CAPA&&window.__capa?window.__capa({THREE,scene,camera,controls,near,RIVER,ROAD,PADS,small:innerWidth<900,reduce,alt:(x,z)=>smp(D,x,z),nat:(x,z)=>smp(H,x,z),yS:yD,box:()=>[VW,VH]}):null;
 function frame(now){requestAnimationFrame(frame);if((!active&&!first)||document.hidden){last=now;return}const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  LAYERS.forEach(l=>{vis[l.id]+=((on.has(l.id)?1:0)-vis[l.id])*Math.min(1,dt*(reduce?60:4))});
  const sm=x=>x*x*(3-2*x);U.uContour.value=vis.relevo*(CAPA?.42:1);U.uOrtho.value=vis.drone;U.uProj.value=sm(vis.projeto);U.uLot.value=sm(vis.lotes);U.uVol.value=vis.volumes;
  ['gnss','lotes','drone','projeto'].forEach(k=>setOp(Gp[k],vis[k]));
  if(vis.gnss>.01){const k=(T*.55)%1;pulse.scale.setScalar(1+k*7);pulse.material.opacity=(1-k)*vis.gnss;
   along(per,perL,T*(reduce?0:4),rover.position);rover.position.y+=0;const ra=radio.geometry.attributes.position;ra.setXYZ(1,rover.position.x,rover.position.y+2.6,rover.position.z);ra.needsUpdate=true;radio.computeLineDistances()}
  if(vis.drone>.01){const s=T*(reduce?0:6),i=along(FP,FL,s,drone.position);tmp.subVectors(FP[i+1]||FP[i],FP[i]);if(tmp.lengthSq()>0){const tg=Math.atan2(tmp.x,tmp.z);let d=tg-drone.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));drone.rotation.y+=d*Math.min(1,dt*5)}drone.rotation.x=.12;drone.position.y+=Math.sin(T*2)*.15;
   if(!reduce)props.forEach((p,k)=>p.rotation.y+=dt*(k%2?-38:38));updFov();
   if(cur===4&&!moved&&!fl&&!document.body.classList.contains('free')){const p=drone.position;tmp.set(p.x,p.y-3,p.z).sub(controls.target).multiplyScalar(Math.min(1,dt*.9));controls.target.add(tmp);camera.position.add(tmp)}}
  updPad(dt);
  if(fl){let k=Math.min(1,(now-fl.t0)/fl.d);const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;camera.position.lerpVectors(fl.fp,fl.v.p,e);controls.target.lerpVectors(fl.ft,fl.v.t,e);if(k>=1)fl=null}
  controls.autoRotate=DT.open?(!DT.userCam&&!fl&&!reduce&&DT.lift>.9):(cur===0&&!moved&&!fl&&!reduce&&!document.body.classList.contains('free'));controls.autoRotateSpeed=DT.open?.2:.35;
  if(HOOK)HOOK(dt);else controls.update();renderer.render(scene,camera);if(!CAPA)place();
  if(first){first=false;stage.classList.add('ready')}}
 requestAnimationFrame(frame);
}
try{init()}catch(e){console.error(e);$('#status').textContent='O terreno 3D não abriu neste navegador. O restante do site funciona normalmente.';$('.tools').style.display='none'}
}
