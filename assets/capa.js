/* Capa: X, Y e Z definem a posição de um ponto do terreno; a análise técnica (4D) classifica a nuvem de pontos.
   Terreno e coordenadas são fictícios. Chamado pelo terreno.js quando a página é a inicial. */
{
const {nf,rng,fbm}=window.__4d;
const CLS=[['Pastagem',0xc9b36a],['Vegetação',0x6fb552],['Curso d’água',0x4fa9e6],['Estrada',0xf2efe6],['Terraplenagem',0xe39a6c],['Talude',0xb8623a]];
const COR={x:0xff6b5e,y:0x7fd06a,z:0x5fb4ff,ia:0xf07a2a};
window.__capa=c=>{
 const {THREE,scene,camera,controls,alt,nat,yS,near,RIVER,ROAD,PADS,small,reduce,box}=c;
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const li=Object.fromEntries([...document.querySelectorAll('.dims li')].map(e=>[e.dataset.d,e])),val=k=>li[k].querySelector('output');
 const O=small?{x:-44,z:65,X:50,Z:-40}:{x:-27,z:66,X:76,Z:-62};      // origem e fim dos eixos
 const classe=(x,z)=>{const r=near(x,z,RIVER)[0];if(r<2.2)return 2;if(near(x,z,ROAD)[0]<2)return 3;if(PADS.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return 4;if(Math.abs(alt(x,z)-nat(x,z))>.35)return 5;return r<6+fbm(x*.06+4,z*.06+4,71,3)*13||fbm(x*.045+20,z*.045+20,83,3)>.6?1:0};

 /* nuvem de pontos: terreno inteiro; só aparece quando a varredura da análise passa por ela */
 const n=small?15000:36000,L=96,ps=new Float32Array(n*3),co=new Float32Array(n*3),r=rng(41),cc=new THREE.Color();
 for(let i=0;i<n;i++){let x=L*(2*r()-1),z=L*(2*r()-1);if(i<n*.06){const p=PADS[i%PADS.length];x=p.x+p.w*(r()-.5);z=p.z+p.d*(r()-.5)}const k=classe(x,z);
  ps.set([x,yS(x,z)+(k===1?.3+r()*1.7:.18),z],i*3);cc.setHex(CLS[k][1]);const f=.75+r()*.35;co.set([cc.r*f,cc.g*f,cc.b*f],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(ps,3));g.setAttribute('cor',new THREE.BufferAttribute(co,3));
 const U={uC:{value:new THREE.Vector2()},uR:{value:0},uA:{value:0},uS:{value:(small?1.7:2.5)*Math.min(devicePixelRatio,1.75)}};
 const nuvem=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 cor;uniform vec2 uC;uniform float uR,uA,uS;varying vec4 vC;
void main(){float d=distance(position.xz,uC),in_=(1.0-smoothstep(uR-2.0,uR,d))*uA,fr=smoothstep(uR-9.0,uR-1.0,d)*(1.0-smoothstep(uR-1.0,uR+1.0,d))*uA*step(1.0,uR);
vC=vec4(mix(mix(vec3(.62,.64,.67),cor,in_),vec3(1.0,.62,.32),fr*.8),.95*max(in_,fr)*(1.0-smoothstep(76.0,96.0,max(abs(position.x),abs(position.z)))));
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=uS*(1.0+.35*in_+.9*fr);}`,
  fragmentShader:`varying vec4 vC;void main(){vec2 p=gl_PointCoord-.5;if(dot(p,p)>.25)discard;gl_FragColor=vC;}`}));nuvem.visible=false;nuvem.frustumCulled=false;scene.add(nuvem);

 /* traços sobre o relevo, desenhados aos poucos */
 const mat=(cor,op=1)=>new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:op,depthTest:false,depthWrite:false});
 const tubo=(pts,m,e)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(2,pts.length*2),e,6,false),m);t.renderOrder=5;t.frustumCulled=false;scene.add(t);return t};
 const reta=(a,b)=>{const L=[],q=Math.max(3,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6));for(let i=0;i<=q;i++){const x=a[0]+(b[0]-a[0])*i/q,z=a[1]+(b[1]-a[1])*i/q;L.push(V(x,yS(x,z)+.5,z))}return L};
 const ate=(t,k)=>{const m=t.geometry.index.count;t.geometry.setDrawRange(0,Math.floor(m*Math.max(0,Math.min(1,k))/36)*36);t.visible=k>.001};
 const fino=small?.2:.17,forte=small?.42:.38,y0=yS(O.x,O.z),ALT=small?26:32;
 tubo(reta([O.x,O.z],[O.X,O.z]),mat(COR.x,.75),fino);tubo(reta([O.x,O.z],[O.x,O.Z]),mat(COR.y,.75),fino);tubo([V(O.x,y0,O.z),V(O.x,y0+ALT/2,O.z),V(O.x,y0+ALT,O.z)],mat(COR.z,.75),fino);
 const M={x:mat(COR.x),y:mat(COR.y),z:mat(COR.z)};
 const bola=new THREE.Mesh(new THREE.SphereGeometry(small?1.1:1,20,14),mat(0xffffff));bola.renderOrder=7;scene.add(bola);
 const anel=new THREE.Mesh(new THREE.RingGeometry(1.7,2.15,40).rotateX(-Math.PI/2),mat(COR.ia));anel.renderOrder=6;scene.add(anel);

 /* pontos visitados: um de cada classe */
 const P=(small?[[-10,24],[14,2],[15,55],[20,-22],[-22,-12]]:[[6,36],[30,8],[15,55],[50,-26],[4,-22]]).map(([x,z],i)=>{const quer=[1,2,4,3,0][i];let b=[x,z],m=1e9;
  for(let a=-24;a<=24;a+=1)for(let e=-24;e<=24;e+=1){const d=a*a+e*e,X=x+a,Z=z+e;if(d<m&&X>O.x+12&&X<O.X-8&&Z<O.z-6&&Z>O.Z+8&&classe(X,Z)===quer){m=d;b=[X,Z]}}
  return{x:b[0],z:b[1],k:classe(...b)}});
 const lab=document.createElement('div');lab.className='eixos';lab.setAttribute('aria-hidden','true');
 lab.innerHTML='<b class="x">X</b><b class="y">Y</b><b class="z">Z</b><span></span>';document.querySelector('.cena').append(lab);
 const [lx,ly,lz,tag]=lab.children,q=V(0,0,0);
 let lt=120;const poe=(e,x,y,z,on=1)=>{const [w,h]=box();q.set(x,y,z).project(camera);e.style.transform=`translate(${Math.max(12,Math.min(w-(e===tag?lt:16),(q.x+1)/2*w)).toFixed(1)}px,${((1-q.y)/2*h).toFixed(1)}px)`;e.style.opacity=on};

 let i=-1,p,T3=[],t=0;const H=small?13:15;
 function novo(){T3.forEach(m=>{scene.remove(m);m.geometry.dispose()});i=(i+1)%P.length;p=P[i];p.y=yS(p.x,p.z);t=0;
  T3=[tubo(reta([O.x,p.z],[p.x,p.z]),M.x,forte),tubo(reta([p.x,O.z],[p.x,p.z]),M.y,forte),tubo([V(p.x,p.y,p.z),V(p.x,p.y+H/2,p.z),V(p.x,p.y+H,p.z)],M.z,forte)];
  U.uC.value.set(p.x,p.z);tag.textContent=CLS[p.k][0];lt=tag.offsetWidth+4;tag.style.setProperty('--c','#'+CLS[p.k][1].toString(16).padStart(6,'0'));p.v={x:750000+p.x*5,y:7730000-p.z*5,z:alt(p.x,p.z)}}
 const s=(a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
 document.querySelector('.dims').classList.add('vivo');
 const dir=camera.position.clone().sub(controls.target).multiplyScalar(small?.8:1);let ang=0;novo();if(reduce)t=10;
 return dt=>{
  if(!reduce){t+=dt;ang+=dt}if(t>13.4)novo();
  const kx=s(.2,1.7),ky=s(1.7,3.2),kz=s(3.2,4.4),ki=s(4.7,9.6),fim=1-s(12.6,13.3);
  ate(T3[0],kx);ate(T3[1],ky);ate(T3[2],kz);M.x.opacity=M.y.opacity=M.z.opacity=fim;
  bola.position.set(p.x,p.y+.5,p.z);bola.material.opacity=ky*fim;
  U.uR.value=ki*190;U.uA.value=ki>0?fim:0;nuvem.visible=ki>0&&fim>0;
  const pu=reduce?.3:(t*.8)%1;anel.position.set(p.x,p.y+.7,p.z);anel.scale.setScalar(1+pu*3);anel.material.opacity=(1-pu)*(t>4.4?1:0)*fim;
  [['x',kx],['y',ky],['z',kz]].forEach(([k,f])=>{const tx=nf(k==='z'?p.v.z*f:(k==='x'?749700:7729700)+(p.v[k]-(k==='x'?749700:7729700))*f)+' m',o=val(k);if(o.textContent!==tx)o.textContent=tx;li[k].classList.toggle('on',f>0&&fim>.05)});
  const ia=ki>.05?CLS[p.k][0]:'Analisando…';if(val('ia').textContent!==ia)val('ia').textContent=ia;li.ia.classList.toggle('on',ki>0&&fim>.05);
  controls.autoRotate=false;const a=reduce?-.12:-.12+.2*Math.sin(ang*.13),cs=Math.cos(a),sn=Math.sin(a);
  camera.position.set(controls.target.x+dir.x*cs+dir.z*sn,controls.target.y+dir.y*.82,controls.target.z-dir.x*sn+dir.z*cs);camera.lookAt(controls.target);camera.updateMatrixWorld();
  poe(lx,O.X+3,yS(O.X,O.z)+1,O.z);poe(ly,O.x,yS(O.x,O.Z)+2,O.Z-3);poe(lz,O.x,y0+ALT+3,O.z);poe(tag,p.x,p.y+H+1,p.z,(s(5,5.6)*fim).toFixed(2))}}
}
