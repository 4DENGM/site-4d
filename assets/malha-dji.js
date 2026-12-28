/* Malha de altitude para DJI
   Monta, no navegador, a malha hgeoHNOR2025 do IBGE no formato que o DJI Terra importa (GeoTIFF GTG).
   Nada é enviado nem guardado: a malha é calculada aqui e vai direto para os downloads. */
{
const $=s=>document.querySelector(s),nf=(v,d=3)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','\u2212');
/* malha do IBGE: 5 minutos, Imbituba (Brasil) e Santana (Amapá) */
const GR=[{r:492,c:516,la:5+57.5/60,lo:285+2.5/60-360},{r:96,c:96,la:5+27.5/60,lo:303+2.5/60-360}],K=10;   // K=10: grade de 0,5 minuto
let malha=null;
const carrega=()=>malha||(malha=(async()=>{
 const r=await fetch('assets/hgeohnor2025.bin?v=1');if(!r.ok)throw 0;
 const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n0=GR[0].r*GR[0].c,d=new Int16Array(b,0,n0+GR[1].r*GR[1].c);
 return GR.map((g,q)=>{const f=new Float64Array(g.r*g.c),i=q?n0:0;for(let k=0;k<f.length;k++)f[k]=d[i+k]+(k%g.c?f[k-1]:k?f[k-g.c]:0);return{...g,f:f.map(v=>v/1000)}})})().catch(e=>{malha=null;throw e}));

/* spline cúbica natural, a interpolação que repete os valores do IBGE-PPP: n linhas viram (n-1)*K+1 */
function densa(a,n,m){
 const M=new Float64Array(n*m),c=new Float64Array(n),R=(n-1)*K+1,o=new Float64Array(R*m);
 for(let i=1;i<n-1;i++){const w=4-c[i-1];c[i]=1/w;for(let j=0;j<m;j++)M[i*m+j]=(6*(a[(i-1)*m+j]-2*a[i*m+j]+a[(i+1)*m+j])-M[(i-1)*m+j])/w}
 for(let i=n-2;i>0;i--)for(let j=0;j<m;j++)M[i*m+j]-=c[i]*M[(i+1)*m+j];
 for(let r=0;r<R;r++){const i=Math.min(n-2,Math.floor(r/K)),u=r/K-i,v=1-u,p=v**3/6,q=u**3/6;for(let j=0;j<m;j++){const x=i*m+j,y=x+m;o[r*m+j]=M[x]*p+M[y]*q+(a[x]-M[x]/6)*v+(a[y]-M[y]/6)*u}}
 return o}
const vira=(a,n,m)=>{const o=new Float64Array(n*m);for(let i=0;i<n;i++)for(let j=0;j<m;j++)o[j*n+i]=a[i*m+j];return o};
async function recorte(uf){
 const G=(await carrega())[uf==='AP'?1:0],[w,n,e,s]=ESTADOS[uf][1],F=.1,B=8,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
 const r0=lim(Math.floor((G.la-n-F)*12),0,G.r-2),r1=lim(Math.ceil((G.la-s+F)*12),r0+1,G.r-1),c0=lim(Math.floor((w-F-G.lo)*12),0,G.c-2),c1=lim(Math.ceil((e+F-G.lo)*12),c0+1,G.c-1);
 const R0=Math.max(0,r0-B),R1=Math.min(G.r-1,r1+B),C0=Math.max(0,c0-B),C1=Math.min(G.c-1,c1+B),nr=R1-R0+1,nc=C1-C0+1,a=new Float64Array(nr*nc);
 for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)a[i*nc+j]=G.f[(R0+i)*G.c+C0+j];
 let d=densa(a,nr,nc);const h=(nr-1)*K+1;d=densa(vira(d,h,nc),nc,h);const l=(nc-1)*K+1;           // d está virada: coluna x linha
 const H=(r1-r0)*K+1,W=(c1-c0)*K+1,o=new Float32Array(H*W),y0=(r0-R0)*K,x0=(c0-C0)*K;
 for(let i=0;i<H;i++)for(let j=0;j<W;j++)o[i*W+j]=Math.round(d[(x0+j)*h+y0+i]*1e4)/1e4;
 return{uf,W,H,v:o,la:G.la-r0/12,lo:G.lo+c0/12,p:1/12/K}}
const fator=(m,la,lo)=>{const y=(m.la-la)/m.p,x=(lo-m.lo)/m.p,i=Math.floor(y),j=Math.floor(x);if(i<0||j<0||i>m.H-2||j>m.W-2)return NaN;const u=y-i,t=x-j,k=i*m.W+j;return(m.v[k]*(1-t)+m.v[k+1]*t)*(1-u)+(m.v[k+m.W]*(1-t)+m.v[k+m.W+1]*t)*u};

/* GeoTIFF GTG: Float32, blocos de 256, Deflate com preditor de ponto flutuante, como as malhas oficiais do PROJ */
const comprime=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
async function tiff(m){
 const T=256,tx=Math.ceil(m.W/T),ty=Math.ceil(m.H/T),B=[];
 for(let q=0;q<ty;q++)for(let p=0;p<tx;p++){const u=new Uint8Array(T*T*4),f=new DataView(new ArrayBuffer(4));
  for(let i=0;i<T;i++){const y=Math.min(m.H-1,q*T+i),o=i*T*4;for(let j=0;j<T;j++){f.setFloat32(0,m.v[y*m.W+Math.min(m.W-1,p*T+j)]);for(let k=0;k<4;k++)u[o+k*T+j]=f.getUint8(k)}
   for(let k=T*4-1;k>0;k--)u[o+k]-=u[o+k-1]}
  B.push(comprime(u))}
 const D=await Promise.all(B),st=m.uf==='AP',asc=s=>new TextEncoder().encode(s+'\0'),it=(n,v,e='')=>`<Item name="${n}"${e}>${v}</Item>`;
 const meta='<GDALMetadata>'+it('TYPE','VERTICAL_OFFSET_GEOGRAPHIC_TO_VERTICAL')+it('area_of_use','Brazil - '+m.uf)+it('DESCRIPTION','geoid_undulation',' sample="0" role="description"')+it('UNITTYPE','metre',' sample="0" role="unittype"')+'</GDALMetadata>';
 const S=a=>new Uint8Array(new Uint16Array(a).buffer),L=a=>new Uint8Array(new Uint32Array(a).buffer),F=a=>new Uint8Array(new Float64Array(a).buffer);
 const E=[[256,4,1,L([m.W])],[257,4,1,L([m.H])],[258,3,1,S([32])],[259,3,1,S([8])],[262,3,1,S([1])],[270,2,0,asc(`hgeoHNOR2025 ${st?'Santana':'Imbituba'} ${m.uf} - SIRGAS 2000 ellipsoidal height to normal height (IBGE)`)],[277,3,1,S([1])],[284,3,1,S([1])],[317,3,1,S([3])],[322,3,1,S([T])],[323,3,1,S([T])],
  [324,4,D.length,L(D.map(()=>0))],[325,4,D.length,L(D.map(d=>d.length))],[339,3,1,S([3])],[33432,2,0,asc('Derived from the IBGE hgeoHNOR2025 model')],[33550,12,3,F([m.p,m.p,0])],[33922,12,6,F([0,0,0,m.lo,m.la,0])],
  [34735,3,20,S([1,1,1,4,1024,0,1,2,1025,0,1,2,2048,0,1,4674,4096,0,1,4989])],[42112,2,0,asc(meta)]];
 let p=8+2+E.length*12+4;E.forEach(e=>{e[2]=e[2]||e[3].length;if(e[3].length>4){p+=p%2;e[4]=p;p+=e[3].length}});p+=p%2;
 const of=D.map(d=>{const o=p;p+=d.length+d.length%2;return o});E.find(e=>e[0]===324)[3]=L(of);
 const u=new Uint8Array(p),w=new DataView(u.buffer);u.set([73,73,42,0,8,0,0,0]);w.setUint16(8,E.length,true);
 E.forEach(([t,y,n,b,o],i)=>{const a=10+i*12;w.setUint16(a,t,true);w.setUint16(a+2,y,true);w.setUint32(a+4,n,true);if(o){w.setUint32(a+8,o,true);u.set(b,o)}else u.set(b,a+8)});
 D.forEach((d,i)=>u.set(d,of[i]));return u}

/* tela: mapa do fator no estado */
const sel=$('#uf'),bt=$('#baixa'),av=$('#aviso'),cv=$('#mapa'),lei=$('#leitura');let at=null,vez=0,pt=null;
const curva=(la,lo)=>[(lo-at.w)*at.k*at.e+at.x,(at.n-la)*at.e+at.y];
function desenha(){
 const g=cv.getContext('2d'),r=cv.getBoundingClientRect(),z=Math.min(2,devicePixelRatio||1),W=cv.width=Math.round(r.width*z),H=cv.height=Math.round(r.height*z);if(!at||!W)return;
 const[w,n,e,s]=ESTADOS[at.uf][1],k=Math.cos((n+s)/2*Math.PI/180),M=22*z;at.k=k;at.w=w;at.n=n;at.e=Math.min((W-2*M)/((e-w)*k),(H-2*M)/(n-s));at.x=(W-(e-w)*k*at.e)/2;at.y=(H-(n-s)*at.e)/2;at.z=z;
 const cam=new Path2D(ESTADOS[at.uf][3].map(P=>'M'+P.split(' ').map(q=>{const[a,b]=q.split(',');return curva(+b,+a).map(v=>v.toFixed(1)).join(' ')}).join('L')+'Z').join('')),im=g.createImageData(W,H),V=new Float32Array(W*H),d=at.max-at.min||1;
 for(let y=0;y<H;y++){const la=n-(y-at.y)/at.e;for(let x=0;x<W;x++)V[y*W+x]=fator(at.m,la,w+(x-at.x)/at.e/k)}
 const ps=[.1,.2,.5,1,2,5].find(p=>d/p<=14)||5;at.ps=ps;
 for(let i=0;i<V.length;i++){const v=V[i];if(!(v===v))continue;const t=Math.max(0,Math.min(1,(v-at.min)/d)),q=Math.floor(v/ps),li=(i%W<W-1&&Math.floor(V[i+1]/ps)!==q)||(i<V.length-W&&Math.floor(V[i+W]/ps)!==q),f=li?.72:1;im.data[i*4]=(251-11*t)*f;im.data[i*4+1]=(238-116*t)*f;im.data[i*4+2]=(224-182*t)*f;im.data[i*4+3]=255}
 const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').putImageData(im,0,0);
 g.save();g.clip(cam);g.drawImage(o,0,0);g.restore();g.strokeStyle='#1d2024';g.lineWidth=2.2*z;g.lineJoin='round';g.stroke(cam);
 const[a,b]=curva(pt.la,pt.lo);g.beginPath();g.moveTo(a,b-11*z);g.lineTo(a+11*z,b+8*z);g.lineTo(a-11*z,b+8*z);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=2.6*z;g.stroke();g.beginPath();g.arc(a,b+1.8*z,3.4*z,0,7);g.fillStyle='#e0241b';g.fill();
 const f=fator(at.m,pt.la,pt.lo);lei.innerHTML=`<b>${nf(f,3)} m</b><span>Fator em ${pt.nome}</span>`;$('#passo').textContent=`Uma linha a cada ${nf(ps,ps<1?1:0)} m`}
async function escolhe(){
 const uf=sel.value,q=++vez;av.textContent='';if(!uf)return;bt.disabled=true;$('#quadro').classList.add('lendo');
 try{const m=await recorte(uf);if(q!==vez)return;const[no,,cap]=ESTADOS[uf];let a=1/0,b=-1/0;
  const L=ESTADOS[uf][3].map(P=>P.split(' ').map(x=>x.split(',').map(Number))),den=(x,y)=>L.reduce((s,P)=>{for(let i=0,j=P.length-1;i<P.length;j=i++){const[c,d]=P[i],[e,f]=P[j];if((d>y)!==(f>y)&&x<(e-c)*(y-d)/(f-d)+c)s=!s}return s},false);
  for(let i=0;i<m.H;i+=6)for(let j=0;j<m.W;j+=6)if(den(m.lo+j*m.p,m.la-i*m.p)){const v=m.v[i*m.W+j];if(v<a)a=v;if(v>b)b=v}
  at={uf,m,min:a,max:b};pt={nome:cap[0],la:cap[1],lo:cap[2]};$('#faixa').textContent=`No estado, o fator vai de ${nf(a,2)} m a ${nf(b,2)} m`;$('#datum').textContent=uf==='AP'?'Santana':'Imbituba';bt.textContent='Baixar a malha de '+uf;desenha();bt.disabled=false;try{localStorage.setItem('malha4d-uf',uf)}catch{}
 }catch(e){if(q===vez)av.textContent='Não consegui carregar a malha. Confira a internet e escolha o estado de novo.'}
 finally{if(q===vez)$('#quadro').classList.remove('lendo')}}
sel.innerHTML=Object.keys(ESTADOS).sort((a,b)=>ESTADOS[a][0].localeCompare(ESTADOS[b][0],'pt-BR')).map(k=>`<option value="${k}">${ESTADOS[k][0]}</option>`).join('');
let uf0='MS';try{uf0=localStorage.getItem('malha4d-uf')||uf0}catch{}sel.value=ESTADOS[uf0]?uf0:'MS';sel.onchange=escolhe;
cv.addEventListener('click',e=>{if(!at)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*at.z,y=(e.clientY-r.top)*at.z,lo=at.w+(x-at.x)/at.e/at.k,la=at.n-(y-at.y)/at.e;if(!isFinite(fator(at.m,la,lo)))return;const c=(v,p,n)=>nf(Math.abs(v),3)+'° '+(v<0?n:p);pt={nome:`${c(la,'N','S')}, ${c(lo,'L','O')}`,la,lo};desenha()});
let tm=0;new ResizeObserver(()=>{clearTimeout(tm);tm=setTimeout(desenha,80)}).observe(cv);
bt.onclick=async()=>{bt.disabled=true;const t=bt.textContent;bt.textContent='Montando o arquivo';
 try{const u=await tiff(at.m),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u],{type:'image/tiff'}));a.download=`hgeoHNOR2025_${at.uf}.tif`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);av.textContent=`Arquivo hgeoHNOR2025_${at.uf}.tif baixado, com ${nf(u.length/1048576,1)} MB. Agora importe no DJI Terra.`}
 catch(e){av.textContent='Não consegui montar o arquivo. Atualize o navegador ou use o Chrome ou o Edge no computador.'}
 bt.textContent=t;bt.disabled=false};
window.__malha={recorte,tiff,fator};escolhe();
}