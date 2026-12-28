/* Gerador da Planilha de Marcos Geodésicos
   Tudo roda no navegador de quem usa: os arquivos não são enviados nem guardados.
   Entrada: ZIP do IBGE-PPP (fechado) e/ou CSV do programa de processamento. Saída: Excel. */
{
const {esc}=window.__4d,$=s=>document.querySelector(s);
const br=(v,d=3)=>v==null||!isFinite(v)?'–':v.toFixed(d).replace('.',',');
const RAD=Math.PI/180;

/* ---------- 1. UTM em SIRGAS 2000 (GRS80, série de Krüger) ---------- */
const F=1/298.257222101,K0=.9996,n_=F/(2-F),RA=6378137/(1+n_)*(1+n_**2/4+n_**4/64);
const AL=[n_/2-2*n_**2/3+5*n_**3/16,13*n_**2/48-3*n_**3/5,61*n_**3/240];
const BE=[n_/2-2*n_**2/3+37*n_**3/96,n_**2/48+n_**3/15,17*n_**3/480];
const DE=[2*n_-2*n_**2/3-2*n_**3,7*n_**2/3-8*n_**3/5,56*n_**3/15];
const mcDe=lon=>Math.floor((lon+180)/6)*6-177;
const fusoDe=(mc,lat)=>`${(mc+183)/6}${lat<0?'S':'N'}`;
function utm(lat,lon,mc){
 const p=lat*RAD,l=(lon-mc)*RAD,e=2*Math.sqrt(n_)/(1+n_),t=Math.sinh(Math.atanh(Math.sin(p))-e*Math.atanh(e*Math.sin(p)));
 const x=Math.atan2(t,Math.cos(l)),y=Math.atanh(Math.sin(l)/Math.sqrt(1+t*t));let N=x,E=y;
 AL.forEach((a,i)=>{const j=2*(i+1);N+=a*Math.sin(j*x)*Math.cosh(j*y);E+=a*Math.cos(j*x)*Math.sinh(j*y)});
 return{N:K0*RA*N+(lat<0?1e7:0),E:5e5+K0*RA*E}}
function geo(N,E,mc){
 const sul=N>1e6,x=(N-(sul?1e7:0))/(K0*RA),y=(E-5e5)/(K0*RA);let a=x,b=y;
 BE.forEach((c,i)=>{const j=2*(i+1);a-=c*Math.sin(j*x)*Math.cosh(j*y);b-=c*Math.cos(j*x)*Math.sinh(j*y)});
 const q=Math.asin(Math.sin(a)/Math.cosh(b));let f=q;DE.forEach((d,i)=>f+=d*Math.sin(2*(i+1)*q));
 return{lat:f/RAD,lon:mc+Math.atan2(Math.sinh(b),Math.cos(a))/RAD}}

/* ---------- 2. Malha hgeoHNOR2025 do IBGE (Imbituba e Santana) ---------- */
const GR=[{r:492,c:516,la:5+57.5/60,lo:285+2.5/60-360},{r:96,c:96,la:5+27.5/60,lo:303+2.5/60-360}];
const SANT=[[-49.76,4.74],[-49.76,1],[-50.5,-.48],[-52,-1.49],[-52.99,-1.7],[-56.2,1],[-56.2,4.74]];
let malha=null;
const infla=async(u8,tipo)=>{if(!window.DecompressionStream)throw Error('Este navegador é antigo e não abre ZIP. Atualize o navegador ou use o Chrome ou o Edge.');
 /* abre aos poucos e para no limite: um ZIP pequeno pode esconder um arquivo gigante */
 const r=new Blob([u8]).stream().pipeThrough(new DecompressionStream(tipo)).getReader(),Q=[];let t=0;for(;;){const {done,value}=await r.read();if(done)break;if((t+=value.length)>60e6||(aberto+=value.length)>400e6){r.cancel().catch(()=>{});throw Error('o conteúdo do ZIP é grande demais. Envie menos arquivos por vez.')}Q.push(value)}
 return new Uint8Array(await new Blob(Q).arrayBuffer())};
let aberto=0; // quanto já foi descompactado nesta leitura
const carregaMalha=()=>malha||(malha=(async()=>{
 const r=await fetch('assets/hgeohnor2025.bin?v=1');if(!r.ok)throw Error('Não consegui carregar a malha do geoide. Confira a internet e tente de novo.');
 const b=await infla(new Uint8Array(await r.arrayBuffer()),'gzip'),n0=GR[0].r*GR[0].c,n1=GR[1].r*GR[1].c,d=new Int16Array(b.buffer,0,n0+n1),u=new Int8Array(b.buffer,2*(n0+n1),n0+n1);
 const soma=(a,i,n,c)=>{const o=new Float64Array(n);for(let k=0;k<n;k++)o[k]=a[i+k]+(k%c?o[k-1]:k?o[k-c]:0);return o.map(v=>v/1000)};
 return[{...GR[0],f:soma(d,0,n0,GR[0].c),i:soma(u,0,n0,GR[0].c)},{...GR[1],f:soma(d,n0,n1,GR[1].c),i:soma(u,n0,n1,GR[1].c)}]})().catch(e=>{malha=null;throw e}));
function spline(y,t){ // spline cúbica natural: a mesma interpolação que repete os valores do IBGE-PPP
 const m=y.length,M=new Float64Array(m),c=new Float64Array(m),d=new Float64Array(m);
 for(let k=1;k<m-1;k++){const w=4-c[k-1];c[k]=1/w;d[k]=(6*(y[k-1]-2*y[k]+y[k+1])-d[k-1])/w}
 for(let k=m-2;k>0;k--)M[k]=d[k]-c[k]*M[k+1];
 const k=Math.min(m-2,Math.floor(t)),u=t-k;
 return M[k]*(1-u)**3/6+M[k+1]*u**3/6+(y[k]-M[k]/6)*(1-u)+(y[k+1]-M[k+1]/6)*u}
const dentro=(x,y,P)=>{let s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)s=!s}return s};
function geoide(G,lat,lon){
 const st=dentro(lon,lat,SANT),g=G[st?1:0],r=(g.la-lat)*12,c=(lon-g.lo)*12;
 if(!(r>=0&&c>=0&&r<=g.r-1&&c<=g.c-1))return null;
 const W=14,lim=(v,n)=>Math.max(0,Math.min(n-W,Math.floor(v)-6)),j=lim(r,g.r),i=lim(c,g.c);
 const calc=a=>spline(Array.from({length:W},(_,m)=>spline(a.subarray((j+m)*g.c+i,(j+m)*g.c+i+W),c-i)),r-j);
 return{g:calc(g.f),inc:calc(g.i),mod:'hgeoHNOR2025_'+(st?'SANTANA':'IMBITUBA')}}

/* ---------- 3. Leitura dos arquivos ---------- */
const texto=u8=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(u8)}catch{return new TextDecoder('windows-1252').decode(u8)}};
async function abreZip(buf){
 const d=new DataView(buf),fim=buf.byteLength;let e=fim-22;
 while(e>=0&&e>fim-65600&&d.getUint32(e,true)!==0x06054b50)e--;
 if(e<0||d.getUint32(e,true)!==0x06054b50)throw Error('O ZIP está incompleto ou com defeito. Baixe de novo no IBGE.');
 const l=[];let p=d.getUint32(e+16,true);
 if(d.getUint16(e+10,true)>5000)throw Error('o ZIP tem arquivos demais (máximo 5.000).');
 for(let q=d.getUint16(e+10,true);q--&&d.getUint32(p,true)===0x02014b50;){
  const met=d.getUint16(p+10,true),tam=d.getUint32(p+20,true),a=d.getUint16(p+28,true),b=d.getUint16(p+30,true),c=d.getUint16(p+32,true),L=d.getUint32(p+42,true);
  const nome=texto(new Uint8Array(buf,p+46,a));
  l.push({nome,async ler(){const u=new Uint8Array(buf,L+30+d.getUint16(L+26,true)+d.getUint16(L+28,true),tam);return met===8?infla(u,'deflate-raw'):u.slice()}});
  p+=46+a+b+c}
 return l}
const num=s=>{s=String(s??'').trim().replace(/\s|m$/g,'');if(!s)return NaN;const v=s.lastIndexOf(','),p=s.lastIndexOf('.');
 if(v>=0&&p>=0)s=v>p?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');else if(v>=0)s=s.replace(',','.');else if(s.split('.').length>2)s=s.replace(/\./g,'');
 return/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(s)?+s:NaN};
function angulo(s,ehLon){
 s=String(s??'').trim();const p=s.replace(/,/g,'.').match(/\d+(\.\d+)?/g);if(!p||p.length>3)return null;
 const casas=p.length===1?(p[0].split('.')[1]||'').length:99,neg=/^\s*-/.test(s)||/[SOW]/i.test(s),pos=/[NLE]/i.test(s);
 let v=+p[0]+(+p[1]||0)/60+(+p[2]||0)/3600;
 if(neg||(!pos&&(ehLon||v>5.5)))v=-v;          // no Brasil, longitude é sempre oeste
 return Math.abs(v)<=180?{v,casas}:null}
const limpo=n=>n.split('/').pop().replace(/^[^@/]+@[^_]+_/,'');   // tira o e-mail do nome do arquivo do IBGE

function leIBGE(t,sum,arq){
 const c={};t.split(/\r?\n/).forEach(l=>{const m=l.match(/^([A-Z]{2,8})\s+(\S.*?)\s*$/);if(m&&!(m[1] in c))c[m[1]]=m[2]});
 const la=angulo(c.LAT),lo=angulo(c.LON,true),h=num(c.HGEO);
 if(/CINEM/i.test(c.MODO||''))throw Error(`${arq}: foi processado como cinemático. Para marco, processe como estático no IBGE-PPP.`);
 if(!la||!lo||!isFinite(h))throw Error(`${arq}: não encontrei as coordenadas no resultado do IBGE.`);
 const e={id:(c.MARCO||c.RINEX||arq).trim(),src:'IBGE-PPP',arq:c.RINEX||arq,lat:la.v,lon:lo.v,N:num(c.UTMN),E:num(c.UTME),mc:num(c.MC),h,sN:num(c.SLAT),sE:num(c.SLON),sZ:num(c.SHGEO),
  proc:c.PROCES||'',ini:c.INICIO||'',fim:c.FIM||'',ant:(c.ANTENA||'').replace(/\s+/g,' '),alt:num(c.ALTANT),orb:c.ORBITA||'',av:[]};
 // o relatório .sum traz a altitude com 4 casas; só vale se for a mesma do resumo
 const m=sum&&sum.match(/Alt\.\s*Geo\.\s*\(m\)\s+(-?\d+\.\d+)/);if(m&&Math.abs(+m[1]-h)<=.0061){e.h=+(+m[1]).toFixed(3);e.fino=true}
 if(/hgeoHNOR2025/i.test(c.MODELO||'')&&isFinite(num(c.FATCOR))){e.g=num(c.FATCOR);e.inc=num(c.INCERT);e.mod=c.MODELO;e.hn=num(c.HNOR)}
 else e.velho=c.MODELO||'outro modelo';
 return e}

function linhasCSV(t){
 t=t.replace(/^\uFEFF/,'');const a=(t.split(/\r?\n/).find(l=>l.trim())||'').replace(/"[^"]*"/g,'');
 const cont=x=>a.split(x).length-1,sep=cont(';')?';':cont('\t')?'\t':cont(',')>1?',':' ';
 if(sep===' ')return t.split(/\r?\n/).map(l=>l.trim().split(/\s+/)).filter(l=>l.length>1);
 const L=[];let l=[],s='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){s+='"';i++}else q=false}else s+=c}
  else if(c==='"'&&!s.trim())q=true;else if(c===sep){l.push(s);s=''}else if(c==='\n'){l.push(s);L.push(l);l=[];s=''}else if(c!=='\r')s+=c}
 l.push(s);L.push(l);return L.filter(x=>x.some(y=>y.trim()))}
function leCSV(t,arq){
 const L=linhasCSV(t);if(!L.length)throw Error(`${arq}: o arquivo está vazio.`);
 const C={},cab=L[0].map(s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim());let dados=L,certa=false;
 const temCab=!L[0].slice(1).some(s=>isFinite(num(s)));
 if(temCab){
  dados=L.slice(1);const p=(k,i,forte)=>{if(!(k in C)||forte&&!C['_'+k]){C[k]=i;C['_'+k]=forte}};
  cab.forEach((s,i)=>{const loc=/local/.test(s);
   const er=/erro|sigma|σ|desv|precis|std|rms|^s(n|e|z|h|lat|lon|hgeo)$|^dp/.test(s),x=er?s.replace(/erro|sigma|σ|desvio|padrao|precisao|^s(?=(n|e|z|h|lat|lon|hgeo)$)|^dp/g,' ').trim():s;
   const N=/norte|north|^n\b|^y\b|utm ?n/.test(x),E=/leste|este|east|^e\b|^x\b|utm ?e/.test(x),la=/\blat/.test(x),lo=/\blon/.test(x);
   if(er){if(N||la)p('sN',i);else if(E||lo)p('sE',i);else if(/alt|elev|vert|cota|^z|^h/.test(x))p('sZ',i);return}
   if(la)p('lat',i,loc);else if(lo)p('lon',i,loc);else if(N)p('N',i);else if(E)p('E',i);
   else if(/orto|normal|ondul|geoid|fator|codigo/.test(x)){if(/orto|normal/.test(x))C.orto=1}
   else if(/elips|ellips|geom|alt.*geo|hgeo|^h$/.test(x))p('h',i,true);else if(/altura.*ant|ant.*alt/.test(x));else if(/^alt|elev|cota|^z\b|height/.test(x))p('h',i);
   else if(/^id|ponto|nome|marco|point|name|vertice/.test(x))p('id',i)});
  certa=!!C._h;if(!('id' in C))C.id=0;
  if(!('h' in C))throw Error(C.orto?`${arq}: só tem altitude já corrigida. Exporte também a altitude geométrica (elipsoidal).`:`${arq}: não encontrei a coluna da altitude geométrica (elipsoidal).`);
  if(!('lat' in C&&'lon' in C)&&!('N' in C&&'E' in C))throw Error(`${arq}: não encontrei latitude e longitude, nem Norte e Este.`);
 }else{ // sem cabeçalho: nome, Norte, Este, altitude (ou nome, latitude, longitude, altitude)
  const b=Math.abs(num(L[0][1])),c=Math.abs(num(L[0][2]));C.id=0;C.h=3;
  if(b<=90&&c<=180){C.lat=1;C.lon=2}else if(b<1e6&&c>1e6){C.E=1;C.N=2}else{C.N=1;C.E=2}}
 const out=[],ruins=[];
 dados.forEach(l=>{const id=(l[C.id]||'').trim(),h=num(l[C.h]);if(!id&&!isFinite(h))return;
  const e={id:id||'?',src:'CSV',arq,h,sN:num(l[C.sN]),sE:num(l[C.sE]),sZ:num(l[C.sZ]),av:[],alturaCerta:certa};
  const la='lat' in C&&angulo(l[C.lat]),lo='lon' in C&&angulo(l[C.lon],true);
  if(la&&lo){e.lat=la.v;e.lon=lo.v;e.casas=Math.min(la.casas,lo.casas)}
  if('N' in C&&'E' in C){e.N=num(l[C.N]);e.E=num(l[C.E]);if(!(e.N>=0&&e.N<=1e7&&e.E>1e5&&e.E<9e5)){delete e.N;delete e.E}}
  if(!isFinite(h)||(e.lat==null&&e.N==null)){ruins.push(id||'sem nome');return}
  out.push(e)});
 if(!out.length)throw Error(`${arq}: não consegui ler nenhum ponto. Use o modelo de CSV como referência.`);
 return{out,ruins}}

/* ---------- 4. Estado da tela ---------- */
let itens=[],erros=[],exemplo=false,ocupado=false;
const nat=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});
const EX='ID;Latitude;Longitude;Altitude geométrica;Erro norte;Erro este;Erro altura\r\nM-01;"-15°30\'12,48150""";"-55°18\'40,20630""";412,356;0,002;0,003;0,006\r\nM-02;"-15°30\'25,90210""";"-55°18\'22,75480""";415,873;0,006;0,006;0,011\r\nM-03;"-15°31\'02,33720""";"-55°17\'51,06940""";428,104;0,002;0,002;0,005\r\nM-04;"-15°31\'20,71850""";"-55°17\'30,55210""";431,662;0,007;0,006;0,012\r\n';

function junta(novos){ // mesmo rastreio enviado duas vezes: fica o processamento mais novo
 let rep=0;novos.forEach(e=>{const i=itens.findIndex(x=>x.src===e.src&&x.arq===e.arq&&x.id0===e.id&&(e.src!=='CSV'||(x.h===e.h&&x.lat===e.lat&&x.N===e.N)));e.id0=e.id;
  if(i<0)itens.push(e);else{rep++;if((e.proc||'')>=(itens[i].proc||''))itens[i]=e}});return rep}
async function recebe(files){
 if(ocupado||!files.length)return;ocupado=true;aberto=0;erros=[];if(files.length>300){files=[...files].slice(0,300);erros.push('Li só os 300 primeiros arquivos. Envie o restante depois.')}if(exemplo){itens=[];exemplo=false}
 $('#g-status').textContent=`Lendo ${files.length===1?'o arquivo':files.length+' arquivos'}…`;$('#g-solta').classList.add('lendo');
 const txt=[];
 const olha=async(nome,ler,pai,nivel)=>{
  const f=nome.split('/').pop();if(!f||/_LEIAME\.txt$/i.test(f)||/^\._|^\.DS_Store|^Thumbs|^desktop\.ini/i.test(f))return;
  if(/\.zip$/i.test(f)&&nivel<2){const u=await ler(),z=await abreZip(u.buffer),antes=txt.length,er=erros.length;for(const x of z)await olha(x.nome,x.ler,pai+'/'+nome,nivel+1);
   if(txt.length===antes&&erros.length===er)erros.push(`${limpo(f)}: não tem resultado do IBGE-PPP dentro. ${z.some(x=>/\.(\d\d[a-z]|rnx|crx)$/i.test(x.nome))?'É um rastreio (RINEX): processe antes no IBGE-PPP.':''}`);return}
  if(/\.(txt|csv|sum)$/i.test(f)){txt.push({f,k:pai+'/'+nome.replace(/\.\w+$/,''),x:f.match(/\w+$/)[0].toLowerCase(),t:texto(await ler())});return}
  if(nivel)return;
  if(/\.(\d\d[a-z]|rnx|crx|gz|t0\d|hcn|dat)$/i.test(f)){if(!erros.some(e=>e.startsWith('Rastreio')))erros.push('Rastreio bruto ou RINEX ainda não tem coordenada pronta. Envie ao IBGE-PPP e coloque aqui o ZIP que ele devolve.')}
  else if(!/\.(pdf|kml|kmz|pos)$/i.test(f)||files.length===1)erros.push(`${limpo(f)}: este tipo de arquivo não serve. Use o ZIP do IBGE-PPP ou um CSV.`)};
 for(const f of files){if(f.size>100e6){erros.push(`${limpo(f.name)}: arquivo grande demais (máximo 100 MB).`);continue}try{await olha(f.name,async()=>new Uint8Array(await f.arrayBuffer()),'',0)}catch(e){erros.push(e.message.includes(':')?e.message:`${limpo(f.name)}: ${e.message}`)}}
 let rep=0;
 for(const a of txt){if(a.x==='sum')continue;try{
  if(/^HGEO\s+-?\d/m.test(a.t)&&/^LAT\s/m.test(a.t))rep+=junta([leIBGE(a.t,txt.find(b=>b.x==='sum'&&b.k===a.k)?.t,limpo(a.f))]);
  else{const r=leCSV(a.t,limpo(a.f));rep+=junta(r.out);if(r.ruins.length)erros.push(`${limpo(a.f)}: ${r.ruins.length===1?'1 linha ficou de fora':r.ruins.length+' linhas ficaram de fora'} por falta de coordenada ou altitude (${r.ruins.slice(0,4).join(', ')}${r.ruins.length>4?'…':''}).`)}
 }catch(e){erros.push(e.message)}}
 if(itens.length>2000){itens.length=2000;erros.push('Cabem até 2.000 marcos por vez. Os demais ficaram de fora.')}
 if(rep)erros.push(`${rep===1?'1 ponto já estava':rep+' pontos já estavam'} na lista e não ${rep===1?'foi repetido':'foram repetidos'}.`);
 ocupado=false;$('#g-solta').classList.remove('lendo');$('#g-arq').value='';await mostra(true)}

/* ---------- 5. Cálculo de cada linha ---------- */
let linhas=[];
async function calcula(){
 let G=null;if(itens.some(e=>e.g==null))G=await carregaMalha();
 const mcs=itens.filter(e=>e.lat!=null).map(e=>isFinite(e.mc)?e.mc:mcDe(e.lon)),fx=$('#g-fuso').value;
 const mcP=fx?+fx:mcs.length&&mcs.every(m=>m===mcs[0])?mcs[0]:null,fator=$('#g-prec').value==='68'?1.96:1;
 linhas=itens.map(e=>{const r={e,id:e.id,av:[],h:e.h,sN:e.sN,sE:e.sE,sZ:e.sZ};
  if(e.src==='CSV'&&fator!==1)['sN','sE','sZ'].forEach(k=>r[k]*=fator);
  if(e.lat==null){r.semFuso=!fx;if(mcP==null){r.falta=true;return r}r.mc=mcP;Object.assign(r,geo(e.N,e.E,mcP));r.N=e.N;r.E=e.E}
  else{r.lat=e.lat;r.lon=e.lon;r.mc=isFinite(e.mc)?e.mc:mcDe(e.lon);const u=utm(r.lat,r.lon,r.mc);
   if(e.N!=null&&isFinite(e.N)){const d=Math.hypot(u.N-e.N,u.E-e.E);
    if(d<=.01){r.N=e.N;r.E=e.E}
    else if(e.casas<8&&d<120*10**(3-Math.max(3,e.casas))){Object.assign(r,geo(e.N,e.E,r.mc));r.N=e.N;r.E=e.E} // latitude com poucas casas: vale o UTM
    else{r.N=u.N;r.E=u.E;r.av.push('Norte/Este do arquivo não batem com a latitude e a longitude; usei a latitude e a longitude.')}}
   else{r.N=u.N;r.E=u.E;if(e.casas<8)r.av.push('Latitude e longitude com poucas casas decimais.')}}
  if(e.g!=null){r.g=e.g;r.inc=e.inc;r.mod=e.mod}
  else{const k=geoide(G,r.lat,r.lon);if(!k){r.av.push('Fora da área da malha do IBGE.');r.g=null}else{r.g=+k.g.toFixed(3);r.inc=k.inc;r.mod=k.mod;if(e.velho)r.av.push(`O IBGE usou ${e.velho}; refiz com a malha de 2025.`)}}
  r.H=r.g==null?null:e.hn!=null&&!e.fino?e.hn:+(r.h-r.g).toFixed(3);r.fixo=e.hn!=null&&!e.fino;
  return r});
 linhas.sort((a,b)=>nat.compare(a.id,b.id)||nat.compare(b.e.src,a.e.src));
 linhas.forEach((r,i)=>{r.dup=linhas.some((x,j)=>j!==i&&nat.compare(x.id,r.id)===0)})}
const gms=(v,ps,ng)=>{const t=Math.round(Math.abs(v)*36e6),s=t%6e5,m=Math.floor(t/6e5);return`${v<0?ng:ps}${String(Math.floor(m/60)).padStart(2,'0')}° ${String(m%60).padStart(2,'0')}' ${(s/1e4).toFixed(4).padStart(7,'0').replace('.',',')}"`};
const COL=['ID','Latitude','Longitude','Norte','σN','Este','σE','Alt.Geo','σZ','Geoide 2025','Alt.Normal'];

async function mostra(rola){
 const tem=itens.length>0;
 try{if(tem)await calcula();else linhas=[]}catch(e){erros.push(e.message);linhas=[]}
 const csv=itens.some(e=>e.src==='CSV'),pend=linhas.some(r=>r.falta),semF=itens.some(e=>e.lat==null),av=[];
 $('#g-res').hidden=!tem;$('#g-inicio').hidden=tem;$('#g-caixa').classList.toggle('cheia',tem);
 $('#g-fusobox').hidden=!semF;$('#g-precbox').hidden=!csv||exemplo;
 if(exemplo)av.push(['','Estes são dados de exemplo, com coordenadas fictícias. Coloque os seus arquivos para gerar a sua planilha.']);
 if(pend)av.push(['mal','O CSV tem só Norte e Este. Escolha o fuso acima para calcular a latitude, a longitude e o geoide.']);
 else if(semF&&!$('#g-fuso').value&&linhas.length)av.push(['',`O CSV não informa o fuso. Usei o mesmo dos outros marcos (${fusoDe(linhas[0].mc,linhas[0].lat)}). Se estiver errado, troque acima.`]);
 if(csv&&!exemplo&&itens.some(e=>e.src==='CSV'&&!e.alturaCerta))av.push(['','Confira se a altitude do CSV é a geométrica (elipsoidal), direto do GNSS. Se ela já estiver corrigida, o geoide será descontado duas vezes.']);
 const d=[...new Set(linhas.filter(r=>r.dup).map(r=>r.id))];const dois=d.length&&d.every(n=>['CSV','IBGE-PPP'].every(s=>linhas.some(r=>r.dup&&r.e.src===s&&nat.compare(r.id,n)===0)));
 if(d.length)av.push(['mal',`Nome repetido: ${d.join(', ')}. Tire a linha que não vai usar ou troque o nome.`,dois]);
 const mc=[...new Set(linhas.filter(r=>!r.falta).map(r=>r.mc))];if(mc.length>1)av.push(['','Há marcos em fusos diferentes. A planilha sai com uma coluna a mais, com o fuso de cada um.']);
 linhas.forEach(r=>r.av.forEach(t=>av.push(['',`${r.id}: ${t}`])));
 $('#g-avisos').innerHTML=[...erros.map(t=>['mal',t]),...av].map(([k,t,b])=>`<li class="${k}">${esc(t)}${b?'<span class="g-fica"><button class="btn" type="button" data-fica="IBGE-PPP">Ficar com o IBGE-PPP</button><button class="btn" type="button" data-fica="CSV">Ficar com o CSV</button></span>':''}</li>`).join('');
 const foco=document.activeElement?.dataset?.i;
 $('#g-tab').innerHTML=`<thead><tr>${COL.map(c=>`<th scope="col">${c}</th>`).join('')}<th scope="col" class="so">Origem</th><th class="so"><span class="oc">Tirar</span></th></tr></thead><tbody>${linhas.map((r,i)=>{const x=(v,k=3)=>r.falta?'–':br(v,k);
  return`<tr${r.dup?' class="dup"':''}><th scope="row"><input value="${esc(r.id)}" data-i="${i}" maxlength="40" aria-label="Nome do marco" spellcheck="false"></th><td>${r.falta?'–':gms(r.lat,'N','S')}</td><td>${r.falta?'–':gms(r.lon,'L','O')}</td><td>${br(r.falta?r.e.N:r.N)}</td><td>${br(r.sN)}</td><td>${br(r.falta?r.e.E:r.E)}</td><td>${br(r.sE)}</td><td>${br(r.h,r.fixo?2:3)}</td><td>${br(r.sZ)}</td><td>${x(r.g)}</td><td><b>${x(r.H,r.fixo?2:3)}</b></td><td class="so">${r.e.src}</td><td class="so"><button type="button" data-tira="${i}" aria-label="Tirar ${esc(r.id)} da planilha">×</button></td></tr>`}).join('')}</tbody>`;
 if(foco!=null)$(`#g-tab [data-i="${foco}"]`)?.focus();
 const n=linhas.length;$('#g-status').textContent=tem?`${n} ${n===1?'marco':'marcos'} na planilha${mc.length===1&&!pend?` · fuso ${fusoDe(mc[0],linhas[0].lat)}`:''}`:erros.length?'Nenhum marco lido.':'';
 $('#g-baixa').disabled=$('#g-kml').disabled=!n||pend;
 escreve(!n||pend);
 if(rola&&tem)$('#g-status').scrollIntoView({block:'start'})}

/* ---------- 5b. Texto do relatório, montado com os dados dos marcos ---------- */
const dt=s=>s.replace(/^(\d{4})\/(\d\d)\/(\d\d) (\d\d:\d\d).*/,'$3/$2/$1 $4'),ms=s=>Date.parse(s.replace(/^(\d{4})\/(\d\d)\/(\d\d) (\d\d:\d\d:\d\d).*/,'$1-$2-$3T$4Z'));
const minutos=e=>{const m=Math.round((ms(e.fim||'')-ms(e.ini||''))/6e4);return m>0?m:0},hm=m=>`${Math.floor(m/60)}h${String(m%60).padStart(2,'0')}`,dur=e=>minutos(e)?hm(minutos(e)):'–';
const unicos=l=>[...new Set(l.filter(Boolean))],eE=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1);
const nomeMod=m=>m.replace(/^(hgeoHNOR\d+)_(\w)(\w*)$/,(_,a,b,c)=>`${a} (${b}${c.toLowerCase()})`);
function relatorio(){
 const L=linhas,I=L.filter(r=>r.e.src!=='CSV'),C=L.filter(r=>r.e.src==='CSV'),p=[],um=L.length===1;
 const quais=l=>l.length===L.length?(um?`do marco ${l[0].id}`:`dos ${l.length} marcos`):l.length===1?`do marco ${l[0].id}`:l.length<=12?`dos marcos ${eE(l.map(r=>r.id))}`:`de ${l.length} marcos`;
 const fx=unicos(L.map(r=>`fuso ${fusoDe(r.mc,r.lat)} (meridiano central ${Math.abs(r.mc)}° O)`));
 p.push(`As coordenadas ${quais(L)} estão referenciadas ao SIRGAS 2000${C.length?'':', época 2000,4'}, com projeção UTM, ${eE(fx)}.`);
 if(I.length){const d=unicos(I.map(r=>dt(r.e.ini).slice(0,10)).sort((a,b)=>a.split('/').reverse().join().localeCompare(b.split('/').reverse().join()))),t=I.map(r=>minutos(r.e)).filter(Boolean),t0=Math.min(...t),t1=Math.max(...t);
  const an=unicos(I.map(r=>r.e.ant.replace(/ NONE$/,''))),ob=unicos(I.map(r=>r.e.orb.toLowerCase()));
  p.push(`Os rastreios ${quais(I)} foram feitos com GNSS no modo estático${d.length?d.length===1?`, em ${d[0]}`:`, entre ${d[0]} e ${d.at(-1)}`:''}${t.length?t0===t1?`, com ${hm(t0)} de duração`:`, com duração de ${hm(t0)} a ${hm(t1)}`:''}${an.length?` e antena ${eE(an)}`:''}. O processamento foi feito pelo serviço IBGE-PPP${ob.length?`, com órbita ${eE(ob)}`:''}${C.length?', e o resultado está na época 2000,4':''}.`)}
 if(C.length)p.push(`As coordenadas ${quais(C)} foram obtidas por [informe o método, o programa e as estações de referência].`);
 const md=unicos(L.map(r=>r.mod)),ic=L.map(r=>r.inc).filter(v=>v!=null&&isFinite(v)),i0=br(Math.min(...ic)),i1=br(Math.max(...ic));
 if(md.length)p.push(`${um?'A altitude normal foi obtida':'As altitudes normais foram obtidas'} pela diferença entre a altitude geométrica e o fator de conversão do modelo ${eE(md.map(nomeMod))}, do IBGE.${ic.length?` A incerteza do modelo ${um?'neste marco':'nestes marcos'} ${i0===i1?`é de ${i0} m`:`vai de ${i0} m a ${i1} m`}.`:''}`);
 const pr=$('#g-prec').value,temS=C.some(r=>[r.sN,r.sE,r.sZ].some(isFinite)),q=[];
 if(I.length)q.push(`As precisões (σ) ${quais(I)} são as do relatório do IBGE-PPP, com nível de confiança de 95%.`);
 if(temS)q.push(`As precisões (σ) ${quais(C)} são as informadas pelo programa de processamento${pr==='68'?', convertidas para o nível de confiança de 95%':pr==='95'?', com nível de confiança de 95%':''}.`);
 if(q.length)p.push(q.join(' '));
 return p.join('\n\n')}
let base='';
const cresce=()=>{const t=$('#g-texto');t.style.height='auto';if(t.scrollHeight)t.style.height=t.scrollHeight+4+'px'};
function avisaTexto(){const t=$('#g-texto').value,velho=t!==base&&t!==base0;
 $('#g-refaz').hidden=t===base;$('#g-taviso').textContent=velho&&mudou?'Você ajustou o texto e depois os dados mudaram. Confira o texto ou refaça.':/\[[^\]]+\]/.test(t)?'Complete os trechos entre colchetes: o arquivo não traz essa informação.':''}
let base0='',mudou=false;
function escreve(vazio){ // o ajuste feito pela pessoa não é apagado quando os dados mudam
 const t=$('#g-texto'),n=vazio?'':relatorio();
 if(t.value===base||!itens.length){t.value=n;mudou=false}else if(n!==base)mudou=true;
 base0=base;base=n;$('.g-rel').hidden=vazio;avisaTexto();cresce()}

/* ---------- 5c. KML para o Google Earth ---------- */
function kml(){
 const serv=$('#g-serv').value.trim(),t='Marcos'+(serv?' - '+serv:exemplo?' - exemplo':'');
 const lin=(a,b)=>`<tr><td><b>${a}</b></td><td>${X(b)}</td></tr>`;
 const doc=`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${X(t)}</name><Style id="marco"><IconStyle><color>ff2a7af0</color><scale>1.1</scale><Icon><href>http://maps.google.com/mapfiles/kml/shapes/triangle.png</href></Icon></IconStyle><LabelStyle><scale>1</scale></LabelStyle></Style>\n${linhas.map(r=>`<Placemark><name>${X(r.id)}</name><styleUrl>#marco</styleUrl><description><![CDATA[<table>${lin('Latitude',gms(r.lat,'N','S'))}${lin('Longitude',gms(r.lon,'L','O'))}${lin('Norte',br(r.N)+' m')}${lin('Este',br(r.E)+' m')}${lin('Fuso',fusoDe(r.mc,r.lat))}${lin('Alt.Geo',br(r.h,r.fixo?2:3)+' m')}${lin('Geoide 2025',r.g==null?'–':br(r.g)+' m')}${lin('Alt.Normal',r.H==null?'–':br(r.H,r.fixo?2:3)+' m')}${lin('Origem',r.e.src)}</table><p>SIRGAS 2000. 4D Agrimensura</p>]]></description><Point><altitudeMode>clampToGround</altitudeMode><coordinates>${r.lon.toFixed(9)},${r.lat.toFixed(9)},${(r.H??r.h).toFixed(3)}</coordinates></Point></Placemark>`).join('\n')}\n</Document></kml>`;
 return{nome:arquivo(t)+'.kml',blob:new Blob([doc],{type:'application/vnd.google-earth.kml+xml'})}}
const arquivo=s=>s.replace(/[\\/:*?"<>|]+/g,'-').slice(0,80).trim();

/* ---------- 6. Excel (.xlsx montado aqui mesmo, sem programa de fora) ---------- */
const CRC=Uint32Array.from({length:256},(_,i)=>{for(let k=8;k--;)i=i&1?i>>>1^0xEDB88320:i>>>1;return i>>>0});
const crc=u=>{let c=~0;for(const b of u)c=CRC[(c^b)&255]^c>>>8;return~c>>>0};
function zip(arqs){
 const E=new TextEncoder(),P=[],D=[];let pos=0,tam=0;const H=(n,f)=>{const d=new DataView(new ArrayBuffer(n));let p=0;f((v,b)=>{b===2?d.setUint16(p,v,true):d.setUint32(p,v,true);p+=b});return new Uint8Array(d.buffer)};
 const h=new Date(),dt=(h.getFullYear()-1980)<<9|h.getMonth()+1<<5|h.getDate(),hr=h.getHours()<<11|h.getMinutes()<<5;
 for(const[n,t]of arqs){const N=E.encode(n),B=E.encode(t),c=crc(B),meio=w=>{w(20,2);w(0x800,2);w(0,2);w(hr,2);w(dt,2);w(c,4);w(B.length,4);w(B.length,4);w(N.length,2);w(0,2)};
  P.push(H(30,w=>{w(0x04034b50,4);meio(w)}),N,B);const p=pos;D.push(H(46,w=>{w(0x02014b50,4);w(20,2);meio(w);w(0,2);w(0,2);w(0,2);w(0,4);w(p,4)}),N);pos+=30+N.length+B.length;tam+=46+N.length}
 return new Blob([...P,...D,H(22,w=>{w(0x06054b50,4);w(0,2);w(0,2);w(arqs.length,2);w(arqs.length,2);w(tam,4);w(pos,4);w(0,2)})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const L_=i=>String.fromCharCode(65+i);
const T=(c,r,v,s)=>`<c r="${L_(c)}${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
const V=(c,r,v,s,f)=>v==null||!isFinite(v)?`<c r="${L_(c)}${r}" s="${s}"/>`:`<c r="${L_(c)}${r}" s="${s}">${f?`<f>${f}</f>`:''}<v>${+v.toFixed(4)}</v></c>`;
const NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const folha=(larg,corpo,extra='',vista='')=>`${CAB}<worksheet ${NS}><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"${vista}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/><cols>${larg.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${corpo}</sheetData>${extra}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`;
function excel(){
 const mc=[...new Set(linhas.map(r=>r.mc))],varios=mc.length>1,cab=varios?[...COL,'Fuso']:COL,serv=$('#g-serv').value.trim();
 const s1=folha([12,20,20,15,10,14,10,12,10,14,14,8].slice(0,cab.length),`<row r="1" ht="21" customHeight="1">${cab.map((c,i)=>T(i,1,c,1)).join('')}</row>`+linhas.map((r,i)=>{const n=i+2,z=i%2,t=2+z,m=4+z;
  return`<row r="${n}">${T(0,n,r.id,t)}${T(1,n,gms(r.lat,'N','S'),t)}${T(2,n,gms(r.lon,'L','O'),t)}${V(3,n,r.N,m)}${V(4,n,r.sN,m)}${V(5,n,r.E,m)}${V(6,n,r.sE,m)}${V(7,n,r.h,m)}${V(8,n,r.sZ,m)}${V(9,n,r.g,m)}${V(10,n,r.H,6+z,r.fixo||r.g==null?'':`H${n}-J${n}`)}${varios?T(11,n,fusoDe(r.mc,r.lat),t):''}</row>`}).join(''),'','><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>');
 // segunda aba: de onde veio cada número
 const temCSV=linhas.some(r=>r.e.src==='CSV'),temP=linhas.some(r=>r.e.src!=='CSV'),pr=$('#g-prec').value;
 const notas=[['Serviço',serv||'–'],['Referencial','SIRGAS 2000'+(temP?', época 2000,4 (marcos do IBGE-PPP)':'')],['Projeção','UTM, '+mc.map(m=>`fuso ${fusoDe(m,linhas.find(r=>r.mc===m).lat)}, meridiano central ${Math.abs(m)}° O`).join('; ')],
  ['Modelo de altitude',[...new Set(linhas.map(r=>r.mod).filter(Boolean))].join(', ')+', do IBGE'],['Alt.Normal','Altitude geométrica (Alt.Geo) menos o fator de conversão (Geoide 2025)'],
  ['Precisões (σ)',[temP?'IBGE-PPP: 95% de confiança':'',temCSV?'CSV: '+(pr==='95'?'95% de confiança':pr==='68'?'convertidas de 68% para 95% (× 1,96)':'como informadas no arquivo'):''].filter(Boolean).join('; ')],
  ['Gerada em',new Date().toLocaleDateString('pt-BR')+' por 4D Agrimensura'+(exemplo?' (DADOS DE EXEMPLO)':'')]];
 const c2=['ID','Origem','Arquivo','Início','Fim','Tempo','Antena','Alt. antena','Órbita','Incerteza geoide'],b=notas.length+2;
 const par=$('#g-texto').value.split(/\n+/).map(s=>s.trim()).filter(Boolean),pt=b+linhas.length+2;
 const s2=folha([20,12,24,18,18,10,24,12,14,17],notas.map(([k,v],i)=>`<row r="${i+1}">${T(0,i+1,k,8)}${T(1,i+1,v,9)}</row>`).join('')+`<row r="${b}" ht="21" customHeight="1">${c2.map((c,i)=>T(i,b,c,1)).join('')}</row>`+linhas.map((r,i)=>{const n=b+1+i,z=i%2,t=2+z,e=r.e,p=e.src!=='CSV';
  return`<row r="${n}">${T(0,n,r.id,t)}${T(1,n,e.src,t)}${T(2,n,e.arq,t)}${T(3,n,p?dt(e.ini):'–',t)}${T(4,n,p?dt(e.fim):'–',t)}${T(5,n,p?dur(e):'–',t)}${T(6,n,p&&e.ant||'–',t)}${p&&isFinite(e.alt)?V(7,n,e.alt,4+z):T(7,n,'–',t)}${T(8,n,p&&e.orb?e.orb.charAt(0)+e.orb.slice(1).toLowerCase():'–',t)}${V(9,n,r.inc,4+z)}</row>`}).join('')+(par.length?`<row r="${pt}">${T(0,pt,'Texto para o relatório',8)}</row>`+par.map((s,i)=>`<row r="${pt+1+i}" ht="${Math.min(400,Math.ceil(s.length/150)*16+6)}" customHeight="1">${T(0,pt+1+i,s,10)}</row>`).join(''):''),par.length?`<mergeCells count="${par.length}">${par.map((_,i)=>`<mergeCell ref="A${pt+1+i}:J${pt+1+i}"/>`).join('')}</mergeCells>`:'','>');
 const ft=(b,c)=>`<font>${b?'<b/>':''}<sz val="11"/><color rgb="FF${c}"/><name val="Aptos Narrow"/><family val="2"/></font>`,fl=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
 const xf=(n,f,p,al='center')=>`<xf numFmtId="${n}" fontId="${f}" fillId="${p}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="${al}" vertical="center"/></xf>`;
 const est=`${CAB}<styleSheet ${NS}><numFmts count="1"><numFmt numFmtId="164" formatCode="0.000"/></numFmts><fonts count="3">${ft(0,'000000')}${ft(1,'FFFFFF')}${ft(1,'000000')}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fl('156082')}${fl('C0E6F5')}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0,1,2)}${xf(49,0,3)}${xf(49,0,0)}${xf(164,0,3)}${xf(164,0,0)}${xf(164,2,3)}${xf(164,2,0)}${xf(0,2,0,'left')}${xf(0,0,0,'left')}<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='http://schemas.openxmlformats.org/package/2006/relationships',CT='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 return{nome:arquivo(`Planilha de marcos${serv?' - '+serv:exemplo?' - exemplo':''}`)+'.xlsx',blob:zip([
  ['[Content_Types].xml',`${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${CT}worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${CT}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/></Types>`],
  ['_rels/.rels',`${CAB}<Relationships xmlns="${PR}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${CAB}<workbook ${NS} xmlns:r="${R}"><sheets><sheet name="Marcos" sheetId="1" r:id="rId1"/><sheet name="Processamento" sheetId="2" r:id="rId2"/></sheets><definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">Marcos!$1:$1</definedName></definedNames></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${CAB}<Relationships xmlns="${PR}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',est],['xl/worksheets/sheet1.xml',s1],['xl/worksheets/sheet2.xml',s2]])}}
const salva=(blob,nome)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};

/* ---------- 7. Botões ---------- */
const cx=$('#g-solta');
$('#g-arq').addEventListener('change',e=>recebe([...e.target.files]));
const pasta=async en=>{if(en.isFile)return[await new Promise((s,n)=>en.file(s,n))];const r=en.createReader(),o=[];for(;;){const l=await new Promise((s,n)=>r.readEntries(s,n));if(!l.length)break;for(const x of l)o.push(...await pasta(x))}return o};
let dentroN=0;const soArq=e=>e.dataTransfer?.types?.includes('Files');
addEventListener('dragenter',e=>{if(soArq(e)){dentroN++;cx.classList.add('em')}});
addEventListener('dragleave',e=>{if(soArq(e)&&--dentroN<=0){dentroN=0;cx.classList.remove('em')}});
addEventListener('dragover',e=>{if(soArq(e))e.preventDefault()});
addEventListener('drop',async e=>{if(!soArq(e))return;e.preventDefault();dentroN=0;cx.classList.remove('em');
 const en=[...e.dataTransfer.items].map(i=>i.webkitGetAsEntry?.()).filter(Boolean),fs=[...e.dataTransfer.files];
 let l=fs;if(en.some(x=>x.isDirectory)){try{l=(await Promise.all(en.map(pasta))).flat()}catch{}}recebe(l)});
$('#g-tab').addEventListener('change',e=>{const i=e.target.dataset.i;if(i==null)return;const v=e.target.value.trim();if(v)linhas[i].e.id=v;mostra()});
$('#g-tab').addEventListener('click',e=>{const b=e.target.closest('[data-tira]');if(!b)return;const x=linhas[b.dataset.tira].e;itens=itens.filter(y=>y!==x);erros=[];mostra()});
$('#g-avisos').addEventListener('click',e=>{const b=e.target.closest('[data-fica]');if(!b)return;const x=new Set(linhas.filter(r=>r.dup&&r.e.src!==b.dataset.fica).map(r=>r.e));itens=itens.filter(y=>!x.has(y));erros=[];mostra()});
$('#g-fuso').addEventListener('change',()=>mostra());$('#g-prec').addEventListener('change',()=>mostra());
$('#g-baixa').addEventListener('click',()=>{const x=excel();salva(x.blob,x.nome);$('#g-status').textContent='Planilha pronta. Procure na pasta de downloads.'});
$('#g-kml').addEventListener('click',()=>{const x=kml();salva(x.blob,x.nome);$('#g-status').textContent='KML pronto. Abra no Google Earth.'});
$('#g-texto').addEventListener('input',()=>{avisaTexto();cresce()});addEventListener('resize',cresce);
$('#g-refaz').addEventListener('click',()=>{$('#g-texto').value=base;mudou=false;avisaTexto();cresce()});
$('#g-copia').addEventListener('click',async()=>{const t=$('#g-texto');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch{t.select();try{ok=document.execCommand('copy')}catch{}}
 $('#g-copia').textContent=ok?'Texto copiado':'Selecione e copie';setTimeout(()=>$('#g-copia').textContent='Copiar texto',2500)});
$('#g-limpa').addEventListener('click',()=>{itens=[];erros=[];exemplo=false;$('#g-serv').value='';$('#g-fuso').value='';$('#g-prec').value='';mostra();$('#g-caixa').scrollIntoView({block:'center'})});
$('#g-exemplo').addEventListener('click',()=>{itens=[];erros=[];exemplo=true;junta(leCSV(EX,'modelo.csv').out.map((e,i)=>({...e,src:'IBGE-PPP',arq:e.id+'.26o',ini:`2026/05/1${i} 08:0${i}:00`,fim:`2026/05/1${i} 14:1${i*2}:00`,proc:'2026/05/20',ant:'CHCIBASE NONE',alt:1.5+i/10,orb:'FINAL'})));mostra(true)});
$('#g-modelo').addEventListener('click',()=>salva(new Blob(['\uFEFF'+EX],{type:'text/csv'}),'modelo-marcos.csv'));
$('#g-fuso').insertAdjacentHTML('beforeend',[18,19,20,21,22,23,24,25].map(z=>`<option value="${z*6-183}">Fuso ${z} (meridiano ${183-z*6}° O)</option>`).join(''));
window.__plan={utm,geo,geoide,carregaMalha,leCSV,leIBGE,recebe,excel,kml,dados:()=>linhas};
}
