/* O que o escritório manda para a equipe e os três lugares precisam ler igual: trabalhos do serviço, batimetrias, caderneta da base e voo com drone.
   Voo com drone: o que o escritório manda para a equipe (autorização, área ou eixo, pontos de controle e recado), a previsão do dia e os arquivos.
   O mesmo arquivo serve ao Gerenciador, ao app de campo (app/voo.js) e à função "nuvem": altere em assets/ e copie.
   As contas de plano de voo e de espaço aéreo estão guardadas em ferramentas/voo-calculos.js, para os próximos aplicativos. */
(()=>{
const nf=(v,d=0)=>Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}),pad=n=>String(n).padStart(2,'0');
const X=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ALV='alv-ctl'; // desenho do ponto de controle no mapa

/* v = mods.voo: {desc, area, mais (outras áreas), tra (linhas), aut:{p: páginas}}; eixo é a linha única dos serviços antigos */
const areas=v=>v?.area?.length>2?[v.area,...(v.mais||[])]:[];
const linhas=v=>v?.tra?.length?v.tra:v?.eixo?.length>1?[v.eixo]:[];
/* ---------- voos: cada linha (ou número) que a equipe marca ----------
   v.vs = [{i: código, b: base ou '', n: 'Voo 1', g: linha [[lo,la],…], o: [lo,la] da base, t: trecho, r: quantas vezes o escritório pediu para refazer, re: quando, nt: anotação para a equipe, ne: quando}]
   O campo registra {id: código, cat:'voo', tp:'vl', st, rv, fim}: vale se rv alcança r, sem depender do relógio de ninguém. */
const voos=v=>Array.isArray(v?.vs)?v.vs:[];
const nomeV=f=>[f.b,f.n].filter(Boolean).join(' · ');
const grupos=v=>{const G=[];for(const f of voos(v)){const b=f.b||'';let g=G.find(g=>g.b===b);if(!g)G.push(g={b,L:[]});g.L.push(f)}return G};
/* R: registros do campo para este voo, [{st,rv,fim,quem,eu}] */
const sit=(f,R)=>{const x=(R||[]).filter(x=>x&&x.st==='ok'&&(x.rv||0)>=(f.r||0)).sort((a,b)=>(b.fim||0)-(a.fim||0))[0];return x?{st:'ok',fim:x.fim||0,quem:x.quem||'',eu:!!x.eu,bs:x.bs||'',op:x.op||''}:{st:f.r?'re':'',fim:0,quem:'',eu:false}};
const bases=v=>voos(v).filter(f=>f.b&&f.o).map(f=>({n:f.b,lo:f.o[0],la:f.o[1]}));
/* linhas para o mapa: azul a fazer (dois tons, para separar os vizinhos), verde concluído, vermelho refazer; o que falta fica por cima */
const desenho=(v,st)=>voos(v).map((f,i)=>({f,i,s:st(f)})).filter(x=>x.f.g?.length>1).sort((a,b)=>['ok','','re'].indexOf(a.s)-['ok','','re'].indexOf(b.s)).map(({f,i,s})=>({c:s==='ok'?'vo':s==='re'?'vr':i%2?'vb':'va',g:f.g}));
const novoId=()=>'v'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* metros por grau em uma latitude, no elipsoide GRS80: [leste, norte] */
const grau=la=>{const e2=.00669438002290,r=Math.PI/180,s=1-e2*Math.sin(la*r)**2;return[6378137/Math.sqrt(s)*Math.cos(la*r)*r,6378137*(1-e2)/s**1.5*r]};
const kmL=(p,q)=>{const k=grau((p[1]+q[1])/2);return Math.hypot((q[0]-p[0])*k[0],(q[1]-p[1])*k[1])/1000};
/* emenda pedaços do eixo que se encostam (até 50 m) */
function emenda(T){const L=T.filter(l=>l.length>1).map(l=>[...l]);for(let k=0;k<L.length;k++)for(let j=k+1;j<L.length;j++){const a=L[k],b=L[j],p=q=>q[q.length-1];let n=null;
    if(kmL(p(a),b[0])<.05)n=[...a,...b];else if(kmL(p(b),a[0])<.05)n=[...b,...a];else if(kmL(p(a),p(b))<.05)n=[...a,...b.reverse()];else if(kmL(a[0],b[0])<.05)n=[...b.reverse(),...a];
    if(n){L[k]=n;L.splice(j,1);j=k}}return L}
/* estrada: cada base voa até f km para cada lado; a base seguinte encosta com s km de sobreposição; nb = voos por base (metade para cada lado) */
function dividir(T,f,s,nb){const O=[];let nbase=0;
  for(const l of emenda(T)){const D=[0];for(let i=1;i<l.length;i++)D.push(D[i-1]+kmL(l[i-1],l[i]));const F=D[D.length-1],r6=p=>[+p[0].toFixed(6),+p[1].toFixed(6)];
    const em=d=>{let i=1;while(i<D.length-1&&D[i]<d)i++;const k=(d-D[i-1])/(D[i]-D[i-1]||1);return r6([l[i-1][0]+(l[i][0]-l[i-1][0])*k,l[i-1][1]+(l[i][1]-l[i-1][1])*k])},corta=(a,b)=>[em(a),...l.filter((_,i)=>D[i]>a+1e-6&&D[i]<b-1e-6).map(r6),em(b)];
    for(let a=0;F>0;a+=2*f-s){const falta=F-a,fim=falta>2*f+.02?a+2*f:F,um=fim-a<=f,m=um?a:falta>2*f+.02?a+f:(a+fim)/2,b=`Base ${++nbase}`;let n=0;
      for(let k=0;k<nb/2;k++)for(const [x,y] of um?[[m,fim]]:[[a,m],[m,fim]]){const g=corta(x,y);if(x<m)g.reverse();O.push({i:novoId(),b,n:`Voo ${++n}`,g,t:`${nf(x,1)} a ${nf(y,1)} km`,...(n===1?{o:em(m)}:{})})}
      if(fim===F||O.length>600)break}}
  return O}

/* o que há para a equipe, em palavras; vazio = serviço sem voo */
const resumo=s=>{const v=s?.mods?.voo||{},n=(s?.mar||[]).filter(m=>m.v).length;return[(v.aut?.p?.length||v.aut?.gd)&&'Autorização',areas(v).length&&'Área',linhas(v).length&&'Eixo',voos(v).length&&`${voos(v).length} ${voos(v).length===1?'voo':'voos'}`,n&&`${n} ${n===1?'ponto':'pontos'} de controle`,v.desc&&'Recado'].filter(Boolean)};
const tem=s=>resumo(s).length>0;
/* caixa em volta de tudo: [lon mín, lat mín, lon máx, lat máx] */
function caixa(v,pts=[]){const L=[...areas(v).flat(),...linhas(v).flat(),...voos(v).flatMap(f=>f.g||[])],P=L.length?L:pts.filter(p=>p.lo!=null).map(p=>[p.lo,p.la]);if(!P.length)return null;let a=1/0,b=1/0,c=-1/0,d=-1/0;for(const [x,y] of P){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]}
const onde=(v,pts)=>{const c=caixa(v,pts);return c&&{lo:(c[0]+c[2])/2,la:(c[1]+c[3])/2}};
const ha=A=>A.reduce((t,a)=>{const k=111320*Math.cos(a[0][1]*Math.PI/180)*110574;let s=0;for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];s+=(p[0]-a[0][0])*(q[1]-a[0][1])-(q[0]-a[0][0])*(p[1]-a[0][1])}return t+Math.abs(s/2)*k/1e4},0);

/* ---------- trabalhos do serviço, batimetrias e caderneta da base ---------- */
/* mods.tb = trabalhos que o escritório marcou, na ordem; mods.levs = o que será levantado item por item */
const TB={mar:'Implantação de marcos',pc:'Pontos de controle',voo:'Levantamento com drone',bu:'Bueiros',po:'Pontes',bat:'Batimetria',ce:'Cercas e divisas',ps:'Postes e redes',ou:'Outros pontos e detalhes',loc:'Locação'};
const levs=m=>m?.levs?.length?m.levs:m?.lev?[m.lev]:[];
/* registros do campo que não são itens levantados */
const FORA=['voo','bat','cad'];
/* mods.bat = [{i, n, p:[lo,la]} ponte marcada por um ponto, ou {i, n, g:[[lo,la],…]} seção]; o campo marca como nos voos: {id:i, tp:'vl', cat:'bat', st, fim} */
const bats=m=>Array.isArray(m?.bat)?m.bat:[];
const batP=b=>{if(b.p)return{lo:b.p[0],la:b.p[1]};const a=b.g[0],z=b.g[b.g.length-1];return{lo:(a[0]+z[0])/2,la:(a[1]+z[1])/2}};
const batM=b=>b.g?b.g.reduce((t,p,i)=>i?t+kmL(b.g[i-1],p)*1000:0,0):0;
const batL=(m,st)=>[...(eixoS(m)?[{c:'ex',g:m.bex.g}]:[]),...bats(m).filter(b=>b.g).map(b=>({c:st(b)==='ok'?'vo':'bt',g:b.g}))];
/* mods.bex = eixo do rio, para criar as seções: {g: linha, d: uma seção a cada d metros, e e r: metros para a esquerda e para a direita, k: do que as seções atuais foram feitas}. Seção criada assim leva x:1 */
const eixoS=m=>m?.bex?.g?.length>1?m.bex:null,medida=g=>batM({g});
/* seções atravessadas no eixo: no começo, a cada d metros e no fim, se a sobra for de meia distância para cima. Saem da esquerda para a direita de quem segue o eixo.
   A direção é a do trecho em volta do ponto, e não a do vértice, para as seções não se cruzarem à toa nas curvas. */
function secoes(g,d,e,r){
  if(!(d>0)||!(e>=0)||!(r>=0)||!(e+r>0)||!(g?.length>1))return[];const k=grau(g[0][1]),X=g.map(p=>[(p[0]-g[0][0])*k[0],(p[1]-g[0][1])*k[1]]),D=[0];for(let i=1;i<X.length;i++)D.push(D[i-1]+Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1]));
  const F=D[D.length-1],em=s=>{let i=1;while(i<D.length-1&&D[i]<s)i++;const f=(s-D[i-1])/(D[i]-D[i-1]||1);return[X[i-1][0]+(X[i][0]-X[i-1][0])*f,X[i-1][1]+(X[i][1]-X[i-1][1])*f]},P=[],O=[];if(!(F>0))return O;
  for(let i=0;i*d<=F+.005&&P.length<=600;i++)P.push(Math.min(F,i*d));if(F-P[P.length-1]>=d/2)P.push(F);
  const h=Math.min(d,e+r)/2,volta=q=>[+(g[0][0]+q[0]/k[0]).toFixed(8),+(g[0][1]+q[1]/k[1]).toFixed(8)];
  for(const s of P){const a=em(Math.max(0,s-h)),b=em(Math.min(F,s+h)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],c=em(s),m=w=>volta([c[0]+n[0]*w,c[1]+n[1]*w]);O.push({s,g:[...(e?[m(e)]:[]),volta(c),...(r?[m(-r)]:[])]})}
  return O}
/* quantas seções cruzam alguma outra */
function cruzadas(L){const l=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),x=(a,b,c,d)=>l(a,b,c)*l(a,b,d)<0&&l(c,d,a)*l(c,d,b)<0,S=new Set(),p=g=>[g[0],g[g.length-1]];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(x(...p(L[i].g),...p(L[j].g))){S.add(i);S.add(j)}return S.size}
/* pontos das batimetrias para a coletora: os vértices e, se mods.bpt disser, mais um a cada tantos metros */
function ptsBat(m,fuso){
  const U=(q,n,d)=>({n,d,la:q[1],lo:q[0],...utm(q[1],q[0],fuso),z:null}),p=+m?.bpt>=.5?+m.bpt:0;
  return bats(m).flatMap(b=>{if(b.p)return[U(b.p,b.n,'PONTE')];const Q=[];let s=0;
    b.g.forEach((q,i)=>{if(i){const a=b.g[i-1],c=kmL(a,q)*1000;if(p)for(let t=(Math.floor(s/p)+1)*p;t<s+c;t+=p)if(t-s>.25&&s+c-t>.25){const f=(t-s)/c;Q.push([a[0]+(q[0]-a[0])*f,a[1]+(q[1]-a[1])*f])}s+=c}Q.push(q)});
    return Q.map((q,i)=>U(q,`${b.n}-${pad(i+1)}`,'SECAO'))})}
const txtBat=(m,fuso)=>col(ptsBat(m,fuso),m?.col==='en');
function utm(lat,lon,zone){
  const a=6378137,f=1/298.257222101,e2=f*(2-f),ep=e2/(1-e2),k0=.9996,r=Math.PI/180,p=lat*r,s=Math.sin(p),c=Math.cos(p),t=Math.tan(p);
  const N=a/Math.sqrt(1-e2*s*s),T=t*t,C=ep*c*c,A=c*(lon*r-(zone*6-183)*r),M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*Math.sin(4*p)-(35*e2**3/3072)*Math.sin(6*p));
  return{E:k0*N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*ep)*A**5/120)+5e5,N:k0*(M+N*t*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*ep)*A**6/720))+(lat<0?1e7:0)}}
/* st(b): situação {st,fim,quem}; h: {dh, cn} */
const kmlBat=(nome,m,st=()=>({st:''}))=>`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>${X(nome)} - batimetrias</name>\n<Style id="s"><LineStyle><color>ffea862f</color><width>5</width></LineStyle></Style>\n${eixoS(m)?`  <Placemark><name>Eixo</name><Style><LineStyle><color>ffffffff</color><width>2</width></LineStyle></Style><LineString><tessellate>1</tessellate><coordinates>${m.bex.g.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`:''}${bats(m).map(b=>`  <Placemark><name>${X(b.n)}</name><description>${st(b).st==='ok'?'Concluída':'A fazer'}</description>${b.g?`<styleUrl>#s</styleUrl><LineString><tessellate>1</tessellate><coordinates>${b.g.map(pos).join(' ')}</coordinates></LineString>`:`<Point><coordinates>${pos(b.p)}</coordinates></Point>`}</Placemark>`).join('\n')}\n</Document>\n</kml>`;
/* base de cada item levantado: x.bs = código da base na caderneta de quem levantou ('BS-01') ou 'foto', só vistoria fotográfica. C = cadernetas [{id,op,mar,h0}] */
const CI=['base','marco_da_base','altura_antena'],acBase=(x,C)=>x.bs&&x.bs!=='foto'?(C||[]).find(c=>c.id===x.bs&&(!x.op||!c.op||c.op===x.op)):null;
const baseI=(x,C)=>{const c=acBase(x,C);return x.bs==='foto'?['Só vistoria fotográfica','','']:c?[c.id,c.mar,c.h0]:['não informada','','']};
/* nomes em ordem, com as sequências juntas: BU-001 a BU-012, PO-001 */
function resN(L){const P=[...new Set(L)].map(n=>{const m=/^(.*?)(\d+)$/.exec(n);return{n,p:m?m[1]:n,k:m?+m[2]:NaN}}).sort((a,b)=>a.n.localeCompare(b.n,'pt-BR',{numeric:true})),G=[];
  for(const x of P){const g=G[G.length-1],u=g&&g[g.length-1];if(u&&u.p===x.p&&x.k===u.k+1)g.push(x);else G.push([x])}
  return G.map(g=>g.length>2?`${g[0].n} a ${g[g.length-1].n}`:g.map(x=>x.n).join(', ')).join(', ')}
const CBT=['batimetria','marcacao','comprimento_m','e_inicio','n_inicio','e_fim','n_fim','situacao','concluida_em','operador',...CI];
const lBt=(b,x,fuso,h,C)=>{const U=q=>{const u=utm(q[1],q[0],fuso);return[h.cn(u.E,3),h.cn(u.N,3)]};return[b.n,b.g?'Seção':'Ponte',b.g?h.cn(batM(b),1):'',...U(b.g?b.g[0]:b.p),...(b.g?U(b.g[b.g.length-1]):['','']),x.st==='ok'?'Concluída':'A fazer',x.st==='ok'?h.dh(x.fim):'',x.quem||'',...(x.st==='ok'?baseI(x,C):['','',''])]};
/* caderneta: {id, cat:'cad', tp:'cb', mar: marco da base, us: trabalhos, tipo, h0, cd: quando a altura foi conferida, h1, mot, ini, fim, st:'ab'|'ok', cf:[{n, q:'c' campo | 'p' processamento}], obs}
   Base de voo, marcada na aba Drone: mais vb: nome da base ('Base 1'), vi: códigos dos voos dela, fx: 1 = altura fixa do escritório; já entra como 'ok' e sem h1 */
const num=t=>parseFloat(String(t??'').replace(',','.')),difC=x=>x.h1&&isFinite(num(x.h0)-num(x.h1))?Math.round(Math.abs(num(x.h0)-num(x.h1))*1000):'';
const confC=x=>(x.cf||[]).filter(c=>c.n).map(c=>`${c.n} (${c.q==='p'?'no processamento':'em campo'})`),usoC=x=>(x.us||[]).map(k=>TB[k]&&TB[k]+(k==='voo'&&x.vb?` (${x.vb})`:'')).filter(Boolean);
const CB=['base','marco_da_base','base_usada_para','inicio','fim','tipo_medida','altura_antena','altura_conferida_em','altura_no_fim','diferenca_mm','motivo','conferencia_dos_dados','observacao','operador','itens_com_esta_base'];
const lB=(x,h)=>[x.id,x.mar,usoC(x).join(' | ')||'não informado',h.dh(x.ini),x.st==='ok'?h.dh(x.fim):'',x.tipo,x.h0,h.dh(x.cd),x.h1||'',difC(x),x.mot||'',confC(x).join(' | '),x.obs||'',x.quem||'',resN(x.its||[])];

/* ---------- arquivo pronto para a coletora ---------- */
/* nome,N,E,cota,código (en: Leste antes), vírgula entre colunas, ponto decimal, sem cabeçalho e sem acento: é o que as coletoras leem direto */
const limpo=t=>String(t??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w.\-+]+/g,'_').replace(/^_+|_+$/g,''),noUtm=p=>p.E>1e5&&p.E<9e5&&p.N>1e6&&p.N<1e7;
const col=(L,en)=>L.filter(noUtm).map(p=>{const e=p.E.toFixed(3),n=p.N.toFixed(3),z=+p.z||0;return[limpo(p.n),...(en?[e,n]:[n,e]),z.toFixed(3),limpo(p.d)+(z?'':'_SEM_COTA')].join(',')+'\r\n'}).join('');
/* marco processado: q = coordenada definitiva. Vale enquanto o rastreio não for refeito */
const comQ=m=>!!m.q&&!m.v&&(m.rv||0)+1<=(m.q.rt||1),orto=q=>q.g==null?null:+(q.h-q.g).toFixed(3);
/* a mesma coordenada de três jeitos: a coletora sem geoide usa a altura ortométrica; com geoide ligado, a geométrica; para montar a base, latitude e longitude */
const QF={o:['UTM_ortometrica','ORTOMETRICA'],g:['UTM_geometrica','GEOMETRICA'],l:['lat_long_geometrica','GEOMETRICA']};
const colQ=(L,k,en)=>k==='l'?L.map(m=>[limpo(m.n),m.q.la.toFixed(9),m.q.lo.toFixed(9),(+m.q.h).toFixed(3),'MARCO_'+QF.l[1]].join(',')+'\r\n').join(''):col(L.map(m=>({n:m.n,E:m.E,N:m.N,z:k==='o'?orto(m.q):m.q.h,d:'MARCO_'+QF[k][1]})),en);
const coleta=(mar,pts,en)=>[...Object.keys(QF).map(k=>[`coletora_marcos_corrigidos_${QF[k][0]}.csv`,colQ(mar.filter(comQ),k,en)]),...[['coletora_marcos_implantados.csv',mar.filter(m=>m.g&&!m.v).map(m=>({...m,d:'MARCO'}))],['coletora_marcos_a_implantar.csv',mar.filter(m=>!m.g&&!m.v&&!m.q).map(m=>({...m,z:0,d:'IMPLANTAR'}))],['coletora_pontos_para_locar.csv',pts.map(p=>({...p,d:'LOCAR'}))]].map(([n,L])=>[n,col(L,en)])];

/* ---------- datas e clima ---------- */
const dia=(s,h='12:00')=>{const [a,m,d]=String(s).split('-').map(Number),[x,y]=h.split(':').map(Number);return new Date(a,m-1,d,x,y||0)},iso=t=>`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`,dm=s=>s?s.split('-').reverse().join('/'):'';
const guardados=()=>{try{return JSON.parse(localStorage.getItem('voo-clima')||'{}')}catch{return{}}};
/* previsão do Instituto Meteorológico da Noruega (MET Norway), com o lugar arredondado para cerca de 1 km; sem internet, vale a última lida */
async function previsao(la,lo){
  const k=`${la.toFixed(2)},${lo.toFixed(2)}`,G=guardados(),v=G[k];if(v&&v.exp>Date.now())return v;
  try{const r=await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${la.toFixed(2)}&lon=${lo.toFixed(2)}`);if(!r.ok)throw new Error('clima '+r.status);
    const j=await r.json(),S=j.properties.timeseries.map(x=>{const i=x.data.instant.details,p=x.data.next_1_hours||x.data.next_6_hours;return p?[Date.parse(x.time),Math.round(i.wind_speed*3.6),Math.round(i.wind_from_direction),p.details?.precipitation_amount??0,x.data.next_1_hours?1:6,Math.round(i.cloud_area_fraction??0),Math.round(i.air_temperature)]:null}).filter(Boolean),n={t:Date.now(),exp:Math.max(Date.now()+18e5,Date.parse(r.headers.get('expires'))||0),S};
    for(const q in G)if(Date.now()-G[q].t>9*864e5)delete G[q];G[k]=n;try{localStorage.setItem('voo-clima',JSON.stringify(G))}catch{}return n}
  catch(e){if(v)return v;throw e}}
/* o dia de trabalho em uma linha; depois das 17 h, já é o de amanhã */
function clima(P,agora=Date.now()){
  const n=new Date(agora),am=n.getHours()>=17,d=new Date(n.getFullYear(),n.getMonth(),n.getDate()+(am?1:0),6).getTime(),a=Math.max(agora,d),b=d+12*36e5,H=(P?.S||[]).filter(s=>s[0]<b&&s[0]+s[4]*36e5>a);if(!H.length)return'';
  const T=H.map(s=>s[6]),ch=H.reduce((t,s)=>t+s[3],0),l=new Date(P.t);
  return`${am?'Amanhã':'Hoje'}: ${Math.min(...T)} a ${Math.max(...T)} °C · vento até ${Math.max(...H.map(s=>s[1]))} km/h · ${ch>=.1?`chuva ${nf(ch,1)} mm`:'sem chuva'}${agora-P.t>6*36e5?` · lida em ${pad(l.getDate())}/${pad(l.getMonth()+1)} às ${pad(l.getHours())}h`:''}`}

/* ---------- arquivos ---------- */
const pos=p=>`${p[0].toFixed(7)},${p[1].toFixed(7)},0`;
/* pts: [{n,nm,la,lo}]; st(f): situação de cada voo */
function kml(nome,v,pts,st=()=>({st:''})){const G=grupos(v).map(g=>({b:g.b,L:g.L.filter(f=>f.g?.length>1)})).filter(g=>g.L.length),B=bases(v),sv=f=>({ok:'Concluído',re:'Refazer'}[st(f).st]||'A fazer');
  const A=areas(v),L=linhas(v),P=(pts||[]).filter(p=>p.lo!=null),q=(t,i,n)=>n>1?`${t} ${i+1}`:t;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>${X(nome)} - voo</name>\n<Style id="a"><LineStyle><color>ff2a7af0</color><width>3</width></LineStyle><PolyStyle><color>332a7af0</color></PolyStyle></Style>\n<Style id="e"><LineStyle><color>ff00ffff</color><width>3</width></LineStyle></Style>\n${G.length?[['v','ffea862f'],['vok','ff66a82f'],['vre','ff4d48e5']].map(([i,c])=>`<Style id="${i}"><LineStyle><color>${c}</color><width>5</width></LineStyle></Style>\n`).join(''):''}${A.map((a,i)=>`  <Placemark><name>${q('Área do voo',i,A.length)}</name><styleUrl>#a</styleUrl><Polygon><tessellate>1</tessellate><outerBoundaryIs><LinearRing><coordinates>${[...a,a[0]].map(pos).join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>\n`).join('')}${L.map((l,i)=>`  <Placemark><name>${q('Eixo',i,L.length)}</name><styleUrl>#e</styleUrl><LineString><tessellate>1</tessellate><coordinates>${l.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`).join('')}${G.length?`  <Folder><name>Voos</name>\n${G.map(g=>g.L.map(f=>`    <Placemark><name>${X(nomeV(f))}</name><description>${X([sv(f),f.t,f.nt].filter(Boolean).join(' · '))}</description><styleUrl>#v${st(f).st}</styleUrl><LineString><tessellate>1</tessellate><coordinates>${f.g.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`).join('')).join('')}${B.map(p=>`    <Placemark><name>${X(p.n)}</name><Point><coordinates>${pos([p.lo,p.la])}</coordinates></Point></Placemark>\n`).join('')}  </Folder>\n`:''}${P.length?`  <Folder><name>Pontos de controle</name>\n${P.map(p=>`    <Placemark><name>${X(p.n)}</name>${p.nm?`<description>${X(p.nm)}</description>`:''}<Point><coordinates>${pos([p.lo,p.la])}</coordinates></Point></Placemark>`).join('\n')}\n  </Folder>\n`:''}</Document>\n</kml>`}
/* uma cor para cada voo. Verde e vermelho ficam de fora: no mapa, são concluído e refazer */
function cor(i){const h=(i*.61803399+.78)%1*220,H=h<45?15+h:h+125,s=.82,l=[.5,.62,.42][i%3],a=s*Math.min(l,1-l),f=n=>{const k=(n+H/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
const corV=(f,i)=>cor(/^V-\d+$/.test(f.n)?+f.n.slice(2)-1:i);
/* ---------- KML: a cor vai como transparência, azul, verde e vermelho ---------- */
const linha=(n,d,g,c,w)=>`<Placemark><name>${X(n)}</name>${d?`<description>${X(d)}</description>`:''}<Style><LineStyle><color>ff${c.slice(5,7)}${c.slice(3,5)}${c.slice(1,3)}</color><width>${w}</width></LineStyle></Style><LineString><tessellate>1</tessellate><coordinates>${g.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`;
const doc=(n,x)=>`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>${X(n)}</name>\n${x}</Document>\n</kml>`;
/* L: [{n, d: descrição, g, c: cor, b: base}]; eixo: as linhas desenhadas; B: [{n,p}] as bases */
const kmlTudo=(n,L,eixo,B)=>doc(n,(eixo||[]).map((g,i,E)=>linha(E.length>1?`Traçado ${i+1}`:'Traçado','',g,'#ffffff',2)).join('')+[...new Set(L.map(f=>f.b||''))].map(b=>{const p=(B||[]).find(x=>x.n===b);return`<Folder><name>${X(b||'Voos')}</name>\n${p?`<Placemark><name>${X(b)}</name><Point><coordinates>${pos(p.p)}</coordinates></Point></Placemark>\n`:''}${L.filter(f=>(f.b||'')===b).map(f=>linha(f.n,f.d,f.g,f.c,5)).join('')}</Folder>\n`}).join(''));
const kmlUm=f=>doc(f.n,linha(f.n,f.d,f.g,f.c,5));
/* ---------- voos salvos no Drive: um KML com o trecho inteiro e um por voo ----------
   v.sv = {k: marca dos voos que o escritório salvou, em: quando}. Se os voos mudarem depois, a marca não bate, e os arquivos do Drive ficam como estão até salvar de novo. */
const marcaV=v=>{let h=2166136261;const t=JSON.stringify([voos(v).map(f=>[f.n,f.b||'',f.t||'',f.k?1:0,f.o||0,f.g||0]),linhas(v),(v?.vi||[]).map(w=>w.g),v?.tl?.k||0]);for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)+t.length.toString(36)};
const salvo=v=>!!v?.sv&&v.sv.k===marcaV(v);
function arqVoos(pasta,v){const N=new Set(['trecho_completo']),k=v?.tl?.k,un=n=>{n=n.replace(/[\/\\:*?"<>|\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,60)||'voo';let x=n,i=2;while(N.has(x.toLowerCase()))x=`${n} (${i++})`;N.add(x.toLowerCase());return x};
  const L=voos(v).map((f,i)=>({n:f.k?f.n:nomeV(f),a:f.k&&!/km$/.test(f.t)?`${f.n} ${String(f.t).replace(',','')}`:f.k?f.n:nomeV(f),b:f.b||'',d:[f.t,f.k&&k&&`Raio de alcance: ${nf(k,k===Math.round(k)?0:2)} km a partir da ${f.b}`].filter(Boolean).join('. '),g:f.g,c:corV(f,i)})).filter(f=>f.g?.length>1);if(!L.length)return[];
  return[['trecho_completo.kml',kmlTudo(`${pasta} - trecho completo`,L,[...linhas(v),...(v.vi||[]).map(w=>w.g)],bases(v).map(b=>({n:b.n,p:[b.lo,b.la]})))],...L.map(f=>[`${un(f.a)}.kml`,kmlUm(f)])]}
/* planilha dos pontos; h: {dh: data e hora, cn: número} */
const CP=['ponto','nome','e','n','situacao','concluido_em','operador'],lP=(m,h)=>[m.n,m.nm||'',h.cn(m.E,3),h.cn(m.N,3),m.st==='ok'?'Concluído':'',m.st==='ok'?h.dh(m.tf):'',m.st==='ok'?m.quem||'':''];
/* planilha dos voos; x = situação do voo */
const CF=['base','voo','trecho_do_eixo','situacao','concluido_em','operador','vezes_refeito','nota_do_escritorio'],lF=(f,x,h)=>[f.b||'',f.n,f.t||'',{ok:'Concluído',re:'Refazer'}[x.st]||'A fazer',x.st==='ok'?h.dh(x.fim):'',x.quem,f.r||'',f.nt||''];
/* registros da versão anterior, que marcava decolagem e conferência */
const soma=x=>x.tp==='cb'&&x.vb?`${x.vb}: marco ${x.mar}, altura ${x.h0} m${x.fx?' (base fixa)':''}`:x.tp==='cb'?`Base ${x.st==='ok'?'encerrada':'montada'} em ${x.mar}, antena ${x.h0} m`:x.tp==='vl'?`${x.n}${x.cat==='bat'?':':''} ${x.st==='ok'?x.rv?'refeito':x.cat==='bat'?'batimetria concluída':'concluído':'desmarcado'}`:x.tp==='chk'?'Conferência antes do voo':'Voo registrado';
globalThis.VOO={ALV,nf,areas,linhas,resumo,tem,caixa,onde,ha,dia,iso,dm,previsao,clima,kml,CP,lP,soma,voos,nomeV,grupos,sit,bases,desenho,novoId,dividir,CF,lF,TB,levs,FORA,bats,batP,batM,batL,eixoS,medida,secoes,cruzadas,ptsBat,txtBat,cor,corV,marcaV,salvo,arqVoos,kmlBat,CBT,lBt,CI,acBase,baseI,resN,utm,difC,confC,usoC,CB,lB,col,coleta,comQ,orto,colQ,QF};
})();