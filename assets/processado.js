/* Leitura do pós-processamento: IBGE-PPP (ZIP, resumo ou relatório) e CSV do programa da empresa.
   Uma regra só para a página Planilha de marcos e para o Gerenciador. Tudo roda no navegador de quem usa. */
{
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
function leCSV(t,arq,soNome){ // soNome: linha do modelo que ficou só com o nome não é erro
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
 dados.forEach(l=>{const id=(l[C.id]||'').trim(),h=num(l[C.h]);if(!id&&!isFinite(h)||soNome&&!l.some((x,i)=>i!==C.id&&x.trim()))return;
  const e={id:id||'?',src:'CSV',arq,h,sN:num(l[C.sN]),sE:num(l[C.sE]),sZ:num(l[C.sZ]),av:[],alturaCerta:certa};
  const la='lat' in C&&angulo(l[C.lat]),lo='lon' in C&&angulo(l[C.lon],true);
  if(la&&lo){e.lat=la.v;e.lon=lo.v;e.casas=Math.min(la.casas,lo.casas)}
  if('N' in C&&'E' in C){e.N=num(l[C.N]);e.E=num(l[C.E]);if(!(e.N>=0&&e.N<=1e7&&e.E>1e5&&e.E<9e5)){delete e.N;delete e.E}}
  if(!isFinite(h)||(e.lat==null&&e.N==null)){ruins.push(id||'sem nome');return}
  out.push(e)});
 if(!out.length)throw Error(`${arq}: não consegui ler nenhum ponto. Use o modelo de CSV como referência.`);
 return{out,ruins}}

/* ---------- 4. Vários arquivos de uma vez: põe em itens o que entendeu e devolve os avisos ---------- */
function junta(itens,novos){ // mesmo rastreio enviado duas vezes: fica o processamento mais novo
 let rep=0;novos.forEach(e=>{const i=itens.findIndex(x=>x.src===e.src&&x.arq===e.arq&&x.id0===e.id&&(e.src!=='CSV'||(x.h===e.h&&x.lat===e.lat&&x.N===e.N)));e.id0=e.id;
  if(i<0)itens.push(e);else{rep++;if((e.proc||'')>=(itens[i].proc||''))itens[i]=e}});return rep}
async function leArquivos(files,itens,soNome){
 const erros=[];aberto=0;if(files.length>300){files=[...files].slice(0,300);erros.push('Li só os 300 primeiros arquivos. Envie o restante depois.')}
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
  if(/^HGEO\s+-?\d/m.test(a.t)&&/^LAT\s/m.test(a.t))rep+=junta(itens,[leIBGE(a.t,txt.find(b=>b.x==='sum'&&b.k===a.k)?.t,limpo(a.f))]);
  else{const r=leCSV(a.t,limpo(a.f),soNome);rep+=junta(itens,r.out);if(r.ruins.length)erros.push(`${limpo(a.f)}: ${r.ruins.length===1?'1 linha ficou de fora':r.ruins.length+' linhas ficaram de fora'} por falta de coordenada ou altitude (${r.ruins.slice(0,4).join(', ')}${r.ruins.length>4?'…':''}).`)}
 }catch(e){erros.push(e.message)}}
 if(itens.length>2000){itens.length=2000;erros.push('Cabem até 2.000 marcos por vez. Os demais ficaram de fora.')}
 if(rep)erros.push(`${rep===1?'1 ponto já estava':rep+' pontos já estavam'} na lista e não ${rep===1?'foi repetido':'foram repetidos'}.`);
 return erros}

/* ---------- 5. Um marco completo: latitude, longitude, UTM, ondulação e altitude normal ---------- */
function resolve(e,{G=null,mc:mcP=null,escolhido=false,fator=1}={}){
 const r={e,id:e.id,av:[],h:e.h,sN:e.sN,sE:e.sE,sZ:e.sZ};
  if(e.src==='CSV'&&fator!==1)['sN','sE','sZ'].forEach(k=>r[k]*=fator);
  if(e.lat==null){r.semFuso=!escolhido;if(mcP==null){r.falta=true;return r}r.mc=mcP;Object.assign(r,geo(e.N,e.E,mcP));r.N=e.N;r.E=e.E}
  else{r.lat=e.lat;r.lon=e.lon;r.mc=isFinite(e.mc)?e.mc:mcDe(e.lon);const u=utm(r.lat,r.lon,r.mc);
   if(e.N!=null&&isFinite(e.N)){const d=Math.hypot(u.N-e.N,u.E-e.E);
    if(d<=.01){r.N=e.N;r.E=e.E}
    else if(e.casas<8&&d<120*10**(3-Math.max(3,e.casas))){Object.assign(r,geo(e.N,e.E,r.mc));r.N=e.N;r.E=e.E} // latitude com poucas casas: vale o UTM
    else{r.N=u.N;r.E=u.E;r.av.push('Norte/Este do arquivo não batem com a latitude e a longitude; usei a latitude e a longitude.')}}
   else{r.N=u.N;r.E=u.E;if(e.casas<8)r.av.push('Latitude e longitude com poucas casas decimais.')}}
  if(e.g!=null){r.g=e.g;r.inc=e.inc;r.mod=e.mod}
  else{const k=geoide(G,r.lat,r.lon);if(!k){r.av.push('Fora da área da malha do IBGE.');r.g=null}else{r.g=+k.g.toFixed(3);r.inc=k.inc;r.mod=k.mod;if(e.velho)r.av.push(`O IBGE usou ${e.velho}; refiz com a malha de 2025.`)}}
  r.H=r.g==null?null:e.hn!=null&&!e.fino?e.hn:+(r.h-r.g).toFixed(3);r.fixo=e.hn!=null&&!e.fino;
  return r}
const gms=(v,ps,ng,k=4)=>{const d=10**k,t=Math.round(Math.abs(v)*(3600*d)),s=t%(60*d),m=Math.floor(t/(60*d));return`${v<0?ng:ps}${String(Math.floor(m/60)).padStart(2,'0')}° ${String(m%60).padStart(2,'0')}' ${(s/d).toFixed(k).padStart(k+3,'0').replace('.',',')}"`};
const ms=s=>Date.parse(String(s||'').replace(/^(\d{4})\/(\d\d)\/(\d\d) (\d\d:\d\d:\d\d).*/,'$1-$2-$3T$4Z'));
window.PROC4D={utm,geo,mcDe,fusoDe,geoide,carregaMalha,leCSV,leIBGE,junta,leArquivos,resolve,gms,ms};
}
