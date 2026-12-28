/* Malha de altitude para DJI, gratuita
   Monta, no navegador, a malha hgeoHNOR2025 do IBGE no formato que o DJI Terra importa (GeoTIFF GTG).
   Nada é enviado nem guardado: a malha é calculada aqui e vai direto para os downloads. */
{
const $=s=>document.querySelector(s),nf=(v,d=3)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','\u2212');
/* malha do IBGE: 5 minutos, Imbituba (Brasil) e Santana (Amapá) */
const GR=[{r:492,c:516,la:5+57.5/60,lo:285+2.5/60-360},{r:96,c:96,la:5+27.5/60,lo:303+2.5/60-360}];
/* limite oficial do datum de Santana (IBGE), o mesmo do plugin e da Planilha de Marcos */
const SANT=[[-49.76,4.74],[-49.76,1],[-50.5,-.48],[-52,-1.49],[-52.99,-1.7],[-56.2,1],[-56.2,4.74]],
 dentro=(x,y,P)=>{let s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)s=!s}return s};
let malha=null;
const carrega=()=>malha||(malha=(async()=>{
 const r=await fetch('assets/hgeohnor2025.bin?v=1');if(!r.ok)throw 0;
 const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n0=GR[0].r*GR[0].c,d=new Int16Array(b,0,n0+GR[1].r*GR[1].c);
 return GR.map((g,q)=>{const f=new Float64Array(g.r*g.c),i=q?n0:0;for(let k=0;k<f.length;k++)f[k]=d[i+k]+(k%g.c?f[k-1]:k?f[k-g.c]:0);return{...g,f:f.map(v=>v/1000)}})})().catch(e=>{malha=null;throw e}));

/* spline cúbica natural, a interpolação que repete os valores do IBGE-PPP: K valores por intervalo, das linhas r0 a r1 */
function densa(a,n,m,K,r0,r1){
 const M=new Float64Array(n*m),c=new Float64Array(n),R=r1-r0+1,o=new Float64Array(R*m);
 for(let i=1;i<n-1;i++){const w=4-c[i-1];c[i]=1/w;for(let j=0;j<m;j++)M[i*m+j]=(6*(a[(i-1)*m+j]-2*a[i*m+j]+a[(i+1)*m+j])-M[(i-1)*m+j])/w}
 for(let i=n-2;i>0;i--)for(let j=0;j<m;j++)M[i*m+j]-=c[i]*M[(i+1)*m+j];
 for(let q=0;q<R;q++){const r=(r0+q)/K,i=Math.min(n-2,Math.floor(r)),u=r-i,v=1-u,p=v**3/6,s=u**3/6;for(let j=0;j<m;j++){const x=i*m+j,y=x+m;o[q*m+j]=M[x]*p+M[y]*s+(a[x]-M[x]/6)*v+(a[y]-M[y]/6)*u}}
 return o}
const vira=(a,n,m)=>{const o=new Float64Array(n*m);for(let i=0;i<n;i++)for(let j=0;j<m;j++)o[j*n+i]=a[i*m+j];return o};
/* malha densa de um retângulo [oeste, norte, leste, sul], com um valor a cada seg segundos de arco */
async function recorte([w,n,e,s],st,seg){
 const G=(await carrega())[st?1:0],K=300/seg,B=8,f=3600/seg,lim=(v,b)=>Math.max(0,Math.min(b,v));
 const y0=lim(Math.floor((G.la-n)*f),(G.r-1)*K),y1=lim(Math.ceil((G.la-s)*f),(G.r-1)*K),x0=lim(Math.floor((w-G.lo)*f),(G.c-1)*K),x1=lim(Math.ceil((e-G.lo)*f),(G.c-1)*K);
 if(y1-y0<2||x1-x0<2)throw Error('fora');
 const R0=Math.max(0,Math.floor(y0/K)-B),R1=Math.min(G.r-1,Math.ceil(y1/K)+B),C0=Math.max(0,Math.floor(x0/K)-B),C1=Math.min(G.c-1,Math.ceil(x1/K)+B),nr=R1-R0+1,nc=C1-C0+1,a=new Float64Array(nr*nc);
 for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)a[i*nc+j]=G.f[(R0+i)*G.c+C0+j];
 const H=y1-y0+1,W=x1-x0+1,d=densa(vira(densa(a,nr,nc,K,y0-R0*K,y1-R0*K),H,nc),nc,H,K,x0-C0*K,x1-C0*K),o=new Float32Array(H*W);   // d sai virada: coluna x linha
 for(let i=0;i<H;i++)for(let j=0;j<W;j++)o[i*W+j]=d[j*H+i];
 return{st,seg,W,H,v:o,la:G.la-y0/f,lo:G.lo+x0/f,p:seg/3600}}
/* o nome vai no arquivo: sem acento, espaço nem vírgula, que o DJI Terra não lê bem */
const limpo=s=>s.normalize('NFD').replace(/[^\w. -]+/g,'').trim().replace(/\s+/g,'_').replace(/^[._]+|[._]+$/g,'')||'projeto';
const fator=(m,la,lo)=>{const y=(m.la-la)/m.p,x=(lo-m.lo)/m.p,i=Math.floor(y),j=Math.floor(x);if(i<0||j<0||i>m.H-2||j>m.W-2)return NaN;const u=y-i,t=x-j,k=i*m.W+j;return(m.v[k]*(1-t)+m.v[k+1]*t)*(1-u)+(m.v[k+m.W]*(1-t)+m.v[k+m.W+1]*t)*u};

/* GeoTIFF GTG: Float32, blocos de 256, Deflate com preditor de ponto flutuante, como as malhas oficiais do PROJ */
const comprime=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
async function tiff(m){
 const T=256,tx=Math.ceil(m.W/T),ty=Math.ceil(m.H/T),B=[];
 for(let q=0;q<ty;q++)for(let p=0;p<tx;p++){const u=new Uint8Array(T*T*4),f=new DataView(new ArrayBuffer(4));
  for(let i=0;i<T;i++){const y=Math.min(m.H-1,q*T+i),o=i*T*4;for(let j=0;j<T;j++){f.setFloat32(0,m.v[y*m.W+Math.min(m.W-1,p*T+j)]);for(let k=0;k<4;k++)u[o+k*T+j]=f.getUint8(k)}
   for(let k=T*4-1;k>0;k--)u[o+k]-=u[o+k-1]}
  B.push(comprime(u))}
 const D=await Promise.all(B),dt=m.st?'SANTANA':'IMBITUBA',dn=`Datum Vertical Brasileiro de ${m.st?'Santana (DVB-S)':'Imbituba (DVB-I)'}`,q2=v=>String(v).padStart(2,'0'),ag=new Date(),asc=s=>new TextEncoder().encode(s+'\0'),it=(n,v,e='')=>`<Item name="${n}"${e}>${v}</Item>`;
 const meta='<GDALMetadata>'+it('TYPE','VERTICAL_OFFSET_GEOGRAPHIC_TO_VERTICAL')+it('target_crs_wkt',`VERTCRS["Altitude normal REALT2018 - ${dt} (hgeoHNOR2025)",VDATUM["${dn} - REALT2018"],CS[vertical,1],AXIS["gravity-related height (H)",up,LENGTHUNIT["metre",1]]]`)+it('area_of_use','Brasil - '+m.nome)+it('recommended_interpolation_method','bilinear')+it('DESCRIPTION','geoid_undulation',' sample="0" role="description"')+it('UNITTYPE','metre',' sample="0" role="unittype"')+'</GDALMetadata>';
 const S=a=>new Uint8Array(new Uint16Array(a).buffer),L=a=>new Uint8Array(new Uint32Array(a).buffer),F=a=>new Uint8Array(new Float64Array(a).buffer);
 const E=[[256,4,1,L([m.W])],[257,4,1,L([m.H])],[258,3,1,S([32])],[259,3,1,S([8])],[262,3,1,S([1])],[270,2,0,asc(`4D Agrimensura - ${m.nome}. IBGE hgeoHNOR2025, fatores de conversao, ${dn}. HN(REALT2018) = h(SIRGAS2000) - fator. Um valor a cada ${m.seg} segundos.`)],[277,3,1,S([1])],[284,3,1,S([1])],[305,2,0,asc('4D Malha de altitude (4dagrimensura.com.br)')],[306,2,20,asc(`${ag.getFullYear()}:${q2(ag.getMonth()+1)}:${q2(ag.getDate())} ${q2(ag.getHours())}:${q2(ag.getMinutes())}:${q2(ag.getSeconds())}`)],[317,3,1,S([3])],[322,3,1,S([T])],[323,3,1,S([T])],
  [324,4,D.length,L(D.map(()=>0))],[325,4,D.length,L(D.map(d=>d.length))],[339,3,1,S([3])],[33432,2,0,asc('Derivado do modelo hgeoHNOR2025 do IBGE (dados publicos)')],[33550,12,3,F([m.p,m.p,0])],[33922,12,6,F([0,0,0,m.lo,m.la,0])],
  [34735,3,16,S([1,1,1,3,1024,0,1,2,1025,0,1,2,2048,0,1,4674])],[42112,2,0,asc(meta)]];
 let p=8+2+E.length*12+4;E.forEach(e=>{e[2]=e[2]||e[3].length;if(e[3].length>4){p+=p%2;e[4]=p;p+=e[3].length}});p+=p%2;
 const of=D.map(d=>{const o=p;p+=d.length+d.length%2;return o});E.find(e=>e[0]===324)[3]=L(of);
 const u=new Uint8Array(p),w=new DataView(u.buffer);u.set([73,73,42,0,8,0,0,0]);w.setUint16(8,E.length,true);
 E.forEach(([t,y,n,b,o],i)=>{const a=10+i*12;w.setUint16(a,t,true);w.setUint16(a+2,y,true);w.setUint32(a+4,n,true);if(o){w.setUint32(a+8,o,true);u.set(b,o)}else u.set(b,a+8)});
 D.forEach((d,i)=>u.set(d,of[i]));return u}

/* ---------- KML e KMZ: só interessa por onde a área passa ---------- */
async function abreKmz(b){
 const u=new Uint8Array(b),v=new DataView(b),td=new TextDecoder(),L=[];let i=u.length-22;while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw Error('kml');
 let p=v.getUint32(i+16,true);for(let k=v.getUint16(i+10,true);k>0;k--){const n=v.getUint16(p+28,true);L.push({nome:td.decode(u.subarray(p+46,p+46+n)),mt:v.getUint16(p+10,true),tam:v.getUint32(p+20,true),em:v.getUint32(p+42,true)});p+=46+n+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 const f=L.find(x=>/^doc\.kml$/i.test(x.nome))||L.find(x=>/\.kml$/i.test(x.nome));if(!f)throw Error('kml');
 const o=f.em+30+v.getUint16(f.em+26,true)+v.getUint16(f.em+28,true),d=u.subarray(o,o+f.tam);
 if(f.mt===0)return td.decode(d);
 /* abre aos poucos e para no limite: um KMZ pequeno pode esconder um arquivo gigante */
 const r=new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),Q=[];let t=0;for(;;){const {done,value}=await r.read();if(done)break;if((t+=value.length)>30e6){r.cancel().catch(()=>{});throw Error('grande')}Q.push(value)}
 return new Blob(Q).text()}
async function leKml(f){
 if(f.size>30e6)throw Error('grande');const b=await f.arrayBuffer(),h=new Uint8Array(b,0,Math.min(2,b.byteLength)),x=h[0]===0x50&&h[1]===0x4b?await abreKmz(b):new TextDecoder().decode(b),L=[];let tot=0;
 for(const m of x.matchAll(/<(?:\w+:)?coordinates[^>]*>([^<]*)</g)){const c=m[1].trim().split(/\s+/).map(q=>q.split(',').map(parseFloat).slice(0,2)).filter(q=>Math.abs(q[0])<=180&&Math.abs(q[1])<=90);if((tot+=c.length)>2e5)throw Error('grande');if(c.length)L.push(c)}
 if(!L.length)throw Error('kml');return L}

/* ---------- tela ---------- */
const uf=$('#uf'),bt=$('#baixa'),av=$('#aviso'),cv=$('#mapa'),lei=$('#leitura'),FOLGA=.02;   // folga de cerca de 2 km em volta da área
let modo='area',at=null,vez=0,pt=null,P=[],K=null,api=null,abrindo=null;
const diz=(a='',b='',c='')=>{lei.innerHTML=a;$('#faixa').textContent=b;$('#passo').textContent=c},km=v=>nf(v,v<10?1:0);
const caixa=L=>L.reduce((c,[x,y])=>[Math.min(c[0],x),Math.max(c[1],y),Math.max(c[2],x),Math.min(c[3],y)],[1/0,-1/0,-1/0,1/0]);

/* área do projeto */
function risca(){
 if(!api)return;const d=[];
 if(at&&modo==='area'){const m=at.m,x=m.lo+(m.W-1)*m.p,y=m.la-(m.H-1)*m.p;d.push({t:'v',g:[[m.lo,m.la],[x,m.la],[x,y],[m.lo,y],[m.lo,m.la]]})}
 if(K)K.forEach(l=>d.push(l.length>1?{t:'l',g:l}:{t:'p',g:l[0]}));
 else{if(P.length>1)d.push({t:'l',g:P.length>2?[...P,P[0]]:P});P.forEach(g=>d.push({t:'p',g}))}
 api.des(d);api.dados({pontos:[],trecho:[],voo:K||P.length<3?[]:[{c:'area',g:P}]})}
async function area(){
 const q=++vez,L=K?K.flat():P;at=null;av.textContent='';bt.disabled=true;$('#volta').hidden=!!K||!P.length;$('#limpa').hidden=!L.length;
 $('#dica').textContent=K?'Área aberta do KML. A linha tracejada mostra até onde a malha vai.':P.length?'Marque outros cantos ou baixe a malha. A linha tracejada mostra até onde ela vai.':'Clique no mapa nos cantos da área.';
 if(!L.length){diz('<b>Marque a área</b><span>Abra o KML ou clique no mapa</span>');return risca()}
 try{const c=caixa(L),[w,n,e,s]=[c[0]-FOLGA,c[1]+FOLGA,c[2]+FOLGA,c[3]-FOLGA],V=[];
  for(const l of K||[P.length>2?[...P,P[0]]:P])l.forEach((p,i)=>{V.push(p);const a=l[i-1];if(a)for(let t=1;t<20;t++)V.push([a[0]+(p[0]-a[0])*t/20,a[1]+(p[1]-a[1])*t/20])});
  const D=V.filter(p=>dentro(p[0],p[1],SANT)).length;if(D&&D<V.length)throw Error('misto');
  const seg=[3,5,6,10,15].find(z=>(e-w)*(n-s)*(3600/z)**2<=4e6);if(!seg)throw Error('area');
  const m=await recorte([w,n,e,s],!!D,seg);if(q!==vez||modo!=='area')return;
  let a=1/0,b=-1/0;for(let i=0;i<m.H;i++){const y=m.la-i*m.p;if(y>c[1]+m.p||y<c[3]-m.p)continue;for(let j=0;j<m.W;j++){const x=m.lo+j*m.p;if(x<c[0]-m.p||x>c[2]+m.p)continue;const v=m.v[i*m.W+j];if(v<a)a=v;if(v>b)b=v}}
  at={m};const cs=Math.cos((n+s)/2*Math.PI/180),A=nf(a,3),Z=nf(b,3);
  diz(`<b>${A===Z?A:A+' a '+Z} m</b><span>Fator na área</span>`,`Malha de ${km((m.W-1)*m.p*111.32*cs)} × ${km((m.H-1)*m.p*110.57)} km`,`Um valor a cada ${nf(seg*30.9,0)} m`);
  $('#datum').textContent=D?'Santana':'Imbituba';bt.disabled=false}
 catch(e){if(q!==vez)return;diz('<b>Sem malha</b><span>Veja o aviso ao lado do botão</span>');
  av.textContent=e.message==='misto'?'A área cruza o limite entre os datums de Imbituba e Santana, no Amapá. Faça uma malha para cada lado.':e.message==='area'?'A área é grande demais. Use a opção Por estado ou divida em partes.':e.message==='fora'?'A área está fora do modelo do IBGE, que cobre o Brasil.':'Não consegui carregar a malha. Confira a internet e tente de novo.'}
 risca()}
const abreMapa=()=>abrindo||(abrindo=MAPA.cria($('#rua'),{sol:true,dados:{pontos:[],trecho:[]},toque(){}}).then(x=>{api=x;api.m.on('click',e=>{if(K)return;P.push([+e.lngLat.lng.toFixed(7),+e.lngLat.lat.toFixed(7)]);area()});api.m.on('load',risca);
 $('#mais').onclick=()=>api.m.zoomIn();$('#menos').onclick=()=>api.m.zoomOut();risca();if(K)enquadra()}).catch(()=>{abrindo=null;$('#dica').textContent='O mapa não abriu. Você ainda pode usar o KML ou a opção Por estado.'}));
const enquadra=()=>{const c=caixa(K.flat());api?.m.fitBounds([[c[0]-FOLGA,c[3]-FOLGA],[c[2]+FOLGA,c[1]+FOLGA]],{padding:26,maxZoom:15,duration:0})};
$('#kml').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{K=await leKml(f);P=[];if(!$('#nome').value.trim())$('#nome').value=f.name.replace(/\.\w+$/,'').slice(0,40);await area();enquadra()}
 catch(x){av.textContent=x.message==='grande'?'O arquivo passa de 30 MB. Salve um KML só com a área.':'Não achei nenhuma área nesse arquivo. Salve o perímetro ou o eixo em KML ou KMZ.'}};
$('#volta').onclick=()=>{P.pop();area()};$('#limpa').onclick=()=>{P=[];K=null;area()};

/* estado inteiro: mapa do fator */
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
 const q=++vez,k=uf.value;at=null;av.textContent='';bt.disabled=true;$('#quadro').classList.add('lendo');
 try{const[no,[w,n,e,s],cap,O]=ESTADOS[k],cx=[w-.1,n+.1,e+.1,s-.1],m=await recorte(cx,k==='AP',30);if(q!==vez||modo!=='uf')return;let a=1/0,b=-1/0;
  const L=O.map(P=>P.split(' ').map(x=>x.split(',').map(Number)));
  for(let i=0;i<m.H;i+=6)for(let j=0;j<m.W;j+=6){const x=m.lo+j*m.p,y=m.la-i*m.p;if(L.reduce((t,P)=>t!==dentro(x,y,P),false)){const v=m.v[i*m.W+j];if(v<a)a=v;if(v>b)b=v}}
  at={uf:k,cx,m,min:a,max:b}; /* 30" só para desenhar; o arquivo sai em 15" */ pt={nome:cap[0],la:cap[1],lo:cap[2]};desenha();$('#faixa').textContent=`No estado, de ${nf(a,2)} m a ${nf(b,2)} m`;
  $('#datum').textContent=k==='AP'?'Santana':k==='PA'?'Imbituba (no norte do Pará, perto do Amapá, vale Santana: use Desenhar área)':'Imbituba';bt.disabled=false;try{localStorage.setItem('malha4d-uf',k)}catch{}
 }catch(e){if(q===vez)av.textContent='Não consegui carregar a malha. Confira a internet e escolha o estado de novo.'}
 finally{if(q===vez)$('#quadro').classList.remove('lendo')}}
uf.innerHTML=Object.keys(ESTADOS).sort((a,b)=>ESTADOS[a][0].localeCompare(ESTADOS[b][0],'pt-BR')).map(k=>`<option value="${k}">${ESTADOS[k][0]}</option>`).join('');
let uf0='MS';try{uf0=localStorage.getItem('malha4d-uf')||uf0}catch{}uf.value=ESTADOS[uf0]?uf0:'MS';uf.onchange=escolhe;
cv.addEventListener('click',e=>{if(!at)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*at.z,y=(e.clientY-r.top)*at.z,lo=at.w+(x-at.x)/at.e/at.k,la=at.n-(y-at.y)/at.e;if(!isFinite(fator(at.m,la,lo)))return;const c=(v,p,n)=>nf(Math.abs(v),3)+'° '+(v<0?n:p);pt={nome:`${c(la,'N','S')}, ${c(lo,'L','O')}`,la,lo};desenha()});
let tm=0;new ResizeObserver(()=>{clearTimeout(tm);tm=setTimeout(desenha,80)}).observe(cv);
bt.onclick=async()=>{bt.disabled=true;const t=bt.textContent;bt.textContent='Montando o arquivo';
 try{const m=modo==='uf'?await recorte(at.cx,at.m.st,15):at.m;m.nome=modo==='uf'?at.uf:limpo($('#nome').value);const u=await tiff(m),a=document.createElement('a'),nome=`Malha_4D-${m.nome}_${m.seg}s.tif`;a.href=URL.createObjectURL(new Blob([u],{type:'image/tiff'}));a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);av.textContent=`Arquivo ${nome} baixado. Agora importe no DJI Terra.`}
 catch(e){av.textContent='Não consegui montar o arquivo. Atualize o navegador ou use o Chrome ou o Edge no computador.'}
 bt.textContent=t;bt.disabled=false};
const troca=m=>{modo=m;document.querySelectorAll('[data-modo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===m));document.querySelectorAll('[data-so]').forEach(e=>e.hidden=e.dataset.so!==m);$('#quadro').classList.remove('lendo');if(m==='uf')escolhe();else{abreMapa().then(()=>api?.m.resize());area()}};
document.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>troca(b.dataset.modo));
window.__malha={recorte,tiff,fator,leKml,dentro,SANT,mapa:()=>api};troca('area');
}