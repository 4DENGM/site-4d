/* Relatório de marcos geodésicos (monografias): lado da pista, frase do itinerário e planilha Excel.
   Só o Gerenciador usa. A planilha segue o modelo da 4D: uma ficha por marco, Implantado, Processado, Campo, Cabecalho, FOTOS e CROQUI. */
(()=>{
const LADO={D:'Direito',E:'Esquerdo'},PERTO={cc:'Canteiro central',ce:'Cerca',mu:'Muro',ou:'Outro'};
const AP='A processar',RP='Reprocessar',CF='Conferir',PADRAO={emp:'4D Agrimensura',des:'Marco de concreto com altura de 0,20 m',ref:'IBGE'};
const limpo=t=>String(t??'').replace(/\s+/g,' ').trim().replace(/[.;,]+$/,'');
/* o mesmo texto que a fórmula da aba Campo monta */
const frase=({lado,px,pt})=>px==='cc'?'Marco cravado no canteiro central da pista':`Marco cravado ${LADO[lado]?`no lado ${LADO[lado].toLowerCase()} da pista`:'na lateral da pista'}${px==='ce'?', próximo à cerca de divisa':px==='mu'?', próximo ao muro':px==='ou'&&limpo(pt)?`, ${limpo(pt)}`:''}`;

/* ---------- lado da pista: direito ou esquerdo de quem sai do primeiro marco e segue a estrada ---------- */
const LONGE=200,HOST='https://tiles.openfreemap.org';
const grau=la=>{const e2=.00669438002290,r=Math.PI/180,s=1-e2*Math.sin(la*r)**2;return[6378137/Math.sqrt(s)*Math.cos(la*r)*r,6378137*(1-e2)/s**1.5*r]};
const vet=(p,q)=>{const k=grau((p[1]+q[1])/2);return[(q[0]-p[0])*k[0],(q[1]-p[1])*k[1]]},dist=(p,q)=>Math.hypot(...vet(p,q)),pos=m=>[m.lo,m.la];
/* o celular erra alguns metros: marco quase em cima do eixo não decide o lado */
const certo=(d,m)=>d>=Math.max(3,Math.min(m.acc||0,10));
const doLado=(t,v)=>t[0]*v[1]-t[1]*v[0]>0?'E':'D';
/* M: marcos em ordem [{n,lo,la,acc}]; T: linhas da pista do projeto [[lo,la],…] */
function ladosPista(M,T){
  const TR=window.TRACADO,E=TR.emenda(T).map(TR.regua),R=new Map(),C=M.filter(m=>m.la!=null),pri=C[0];
  const L=C.map(m=>{let r={d:1/0};E.forEach((x,e)=>{const y=x.perto(pos(m));if(y.d<r.d)r={...y,e}});return{...r,m}}).filter(p=>p.d<=LONGE);
  E.forEach((x,e)=>{const P=L.filter(p=>p.e===e);if(!P.length)return;const a=P[0].m===pri?P[0]:null;
    let r=a?P.reduce((t,p)=>t+Math.sign(p.s-a.s),0):P.slice(1).reduce((t,p,i)=>t+Math.sign(p.s-P[i].s),0);
    if(!r)r=dist(x.l[0],pos(pri))<=dist(x.l[x.l.length-1],pos(pri))?1:-1;
    P.forEach(({m,s,d,q})=>{const t=vet(x.onde(Math.max(0,s-20)),x.onde(Math.min(x.f,s+20))),v=vet(q,pos(m));R.set(m.n,certo(d,m)?doLado(r>0?t:[-t[0],-t[1]],v):'')})});
  return R}
/* estradas de um quadro do mapa (formato vetorial): [{c: classe, l: [[lo,la],…]}] */
function estradas(buf,z,x,y){
  const u=new Uint8Array(buf),td=new TextDecoder(),O=[];let p=0;
  const vi=()=>{let r=0,s=1,b;do{b=u[p++];r+=(b&127)*s;s*=128}while(b&128);return r},str=e=>td.decode(u.subarray(p,e));
  const campos=(fim,f)=>{while(p<fim){const t=vi(),n=Math.floor(t/8),w=t%8;if(w===0)f(n,vi());else if(w===2){const e=vi()+p;if(e>u.length)throw new Error('quadro');f(n,0,e);p=e}else if(w===5)p+=4;else if(w===1)p+=8;else throw new Error('quadro')}};
  campos(u.length,(n,_,e)=>{if(n!==3)return;const F=[],K=[],V=[];let nome='',ext=4096;
    campos(e,(n,v,e)=>{if(n===1)nome=str(e);else if(n===2)F.push([p,e]);else if(n===3)K.push(str(e));else if(n===4){let t='';campos(e,(n,v,e)=>{if(n===1)t=str(e)});V.push(t)}else if(n===5)ext=v});
    if(nome!=='transportation')return;
    for(const[a,b]of F){p=a;const G=[],A=[];let tipo=0;campos(b,(n,v,e)=>{if(n===2)while(p<e)A.push(vi());else if(n===3)tipo=v;else if(n===4)while(p<e)G.push(vi())});if(tipo!==2)continue;
      let c='';for(let i=0;i<A.length;i+=2)if(K[A[i]]==='class')c=V[A[i+1]];
      let px=0,py=0,l=null;const zz=v=>v%2?-(v+1)/2:v/2;
      for(let i=0;i<G.length;){const k=G[i]%8,q=Math.floor(G[i++]/8);if(k>2)continue;for(let j=0;j<q;j++){px+=zz(G[i++]);py+=zz(G[i++]);if(k===1){l=[];O.push({c,l})}
        const Y=Math.PI*(1-2*(y+py/ext)/2**z);l?.push([(x+px/ext)/2**z*360-180,Math.atan(Math.sinh(Y))*180/Math.PI])}}}});
  return O.filter(o=>o.l.length>1)}
const CLASSES=['motorway','trunk','primary','secondary','tertiary','minor','service','track'];
/* sem a pista do projeto, vale a estrada do mapa; o sentido vem da ordem dos marcos */
async function ladosMapa(M){
  const R=new Map(),C=M.filter(m=>m.la!=null);if(C.length<2)return R;
  const u=(await (await fetch(HOST+'/planet')).json()).tiles[0],Q=new Map(),z=14,qx=lo=>Math.floor((lo+180)/360*2**z),qy=la=>Math.floor((1-Math.asinh(Math.tan(la*Math.PI/180))/Math.PI)/2*2**z);if(!u.startsWith(HOST+'/'))throw new Error('mapa');
  const perto=m=>{const k=grau(m.la),S=new Set();for(const a of[-150,150])for(const b of[-150,150])S.add(`${qx(m.lo+a/k[0])}/${qy(m.la+b/k[1])}`);return[...S]};
  C.forEach(m=>perto(m).forEach(q=>Q.set(q,[])));const F=[...Q.keys()];if(F.length>600)throw new Error('mapa');
  let i=0;await Promise.all([0,1,2,3].map(async()=>{while(i<F.length){const q=F[i++],[x,y]=q.split('/').map(Number),r=await fetch(u.replace('{z}',z).replace('{x}',x).replace('{y}',y));if(r.status===204||r.status===404)continue;if(!r.ok)throw new Error('mapa '+r.status);Q.set(q,estradas(await r.arrayBuffer(),z,x,y))}}));
  /* de cada classe de estrada, o pedaço mais perto do marco: d = metros, t = rumo, v = da pista até o marco */
  const A=C.map(m=>{const k=grau(m.la),B={},J={};perto(m).forEach(q=>Q.get(q).forEach(({c,l})=>{for(let j=1;j<l.length;j++){const a=[(l[j-1][0]-m.lo)*k[0],(l[j-1][1]-m.la)*k[1]],t=[(l[j][0]-l[j-1][0])*k[0],(l[j][1]-l[j-1][1])*k[1]],n=t[0]*t[0]+t[1]*t[1];if(!n)continue;const f=Math.max(0,Math.min(1,-(a[0]*t[0]+a[1]*t[1])/n)),v=[-(a[0]+f*t[0]),-(a[1]+f*t[1])],d=Math.hypot(...v);if(d<=60)(J[c]||(J[c]=[])).push({t,v});if(d<150&&(!B[c]||d<B[c].d))B[c]={d,t,v}}}));for(const c in B)B[c].J=J[c]||[];return B});
  const conta=c=>A.filter(b=>b[c]&&b[c].d<=60).length,pri=CLASSES.reduce((a,c)=>conta(c)>conta(a)?c:a,CLASSES[0]);
  /* pista duplicada: com pista dos dois lados, o marco está no meio, e quem decide é a pessoa */
  const meio=b=>{const h=Math.hypot(...b.t),L=b.J.map(({t,v})=>{const c=(t[0]*b.t[0]+t[1]*b.t[1])/(h*Math.hypot(...t));return Math.abs(c)<.9?'':doLado(c>0?t:[-t[0],-t[1]],v)});return L.includes('D')&&L.includes('E')};
  C.forEach((m,i)=>{const b=A[i][pri]||CLASSES.map(c=>A[i][c]).filter(x=>x&&x.d<=60).sort((a,b)=>a.d-b.d)[0];if(!b)return;
    const viz=v=>{for(let j=i+v;j>=0&&j<C.length;j+=v)if(dist(pos(C[j]),pos(m))>=150)return C[j];return m},a=viz(-1),f=viz(1);if(a===f)return;
    const w=vet(pos(a),pos(f)),cos=(w[0]*b.t[0]+w[1]*b.t[1])/(Math.hypot(...w)*Math.hypot(...b.t));
    R.set(m.n,Math.abs(cos)<.3||!certo(b.d,m)||meio(b)?'':doLado(cos>0?b.t:[-b.t[0],-b.t[1]],b.v))});
  return R}

/* ---------- pacote do Excel ---------- */
const CRC=Uint32Array.from({length:256},(_,i)=>{for(let k=8;k--;)i=i&1?i>>>1^0xEDB88320:i>>>1;return i>>>0}),crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^c>>>8;return~c>>>0};
const TE=new TextEncoder(),flui=async(b,f)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
/* texto entra comprimido; foto já é comprimida */
async function entra(n,t){const u=typeof t==='string'?TE.encode(t):t;if(typeof t!=='string'||typeof CompressionStream==='undefined')return{n,mt:0,c:crc(u),td:u.length,b:u};return{n,mt:8,c:crc(u),td:u.length,b:await flui(u,new CompressionStream('deflate-raw'))}}
function fecha(L){
  const P=[],D=[];let em=0,tam=0;const H=(n,f)=>{const d=new DataView(new ArrayBuffer(n));let p=0;f((v,b)=>{b===2?d.setUint16(p,v,true):d.setUint32(p,v,true);p+=b});return new Uint8Array(d.buffer)};
  const h=new Date(),dt=(h.getFullYear()-1980)<<9|h.getMonth()+1<<5|h.getDate(),hr=h.getHours()<<11|h.getMinutes()<<5;
  for(const x of L){const N=TE.encode(x.n),meio=w=>{w(20,2);w(0x800,2);w(x.mt,2);w(hr,2);w(dt,2);w(x.c,4);w(x.b.length,4);w(x.td,4);w(N.length,2);w(0,2)},p=em;
    P.push(H(30,w=>{w(0x04034b50,4);meio(w)}),N,x.b);D.push(H(46,w=>{w(0x02014b50,4);w(20,2);meio(w);w(0,2);w(0,2);w(0,2);w(0,4);w(p,4)}),N);em+=30+N.length+x.b.length;tam+=46+N.length}
  return new Blob([...P,...D,H(22,w=>{w(0x06054b50,4);w(0,2);w(0,2);w(L.length,2);w(L.length,2);w(tam,4);w(em,4);w(0,2)})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>{let s='';for(i++;i;i=(i-1)/26|0)s=String.fromCharCode(65+(i-1)%26)+s;return s};
const CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',RL='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='http://schemas.openxmlformats.org/package/2006/relationships',MSR='http://schemas.microsoft.com/office/2017/06/relationships/',RD='http://schemas.microsoft.com/office/spreadsheetml/2017/richdata';
const EST={[AP]:['FFF4E5','B45309'],[RP]:['FBE0DD','A61B12'],[CF]:['FFE9C7','9A5B00'],Pronto:['DDEFE1','1E5B2A']};
function estilos(){
  const F=['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'],P=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],B=['<border><left/><right/><top/><bottom/><diagonal/></border>'],NF=[],XF=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'],id=(L,x)=>{let i=L.indexOf(x);if(i<0)i=L.push(x)-1;return i};
  /* e: lados com linha (l r t b); n: formato do número */
  const st=({b=0,z=10,c='000000',f='',n='',h='center',v='center',w=0,k=0,e='lrtb'}={})=>id(XF,`<xf numFmtId="${n?164+id(NF,n):0}" fontId="${id(F,`<font>${b?'<b/>':''}<sz val="${z}"/><color rgb="FF${c}"/><name val="Calibri"/><family val="2"/></font>`)}" fillId="${f?id(P,`<fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor indexed="64"/></patternFill></fill>`):0}" borderId="${e?id(B,`<border>${[['left','l'],['right','r'],['top','t'],['bottom','b']].map(([n,k])=>e.includes(k)?`<${n} style="thin"><color auto="1"/></${n}>`:`<${n}/>`).join('')}<diagonal/></border>`):0}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="${v}"${w?' wrapText="1"':''}${k?' shrinkToFit="1"':''}/></xf>`);
  const dx=([f,c],b=1)=>`<dxf><font>${b?'<b/>':''}<color rgb="FF${c}"/></font><fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor rgb="FF${f}"/></patternFill></fill></dxf>`;
  const xml=()=>`${CAB}<styleSheet xmlns="${NS}">${NF.length?`<numFmts count="${NF.length}">${NF.map((x,i)=>`<numFmt numFmtId="${164+i}" formatCode="${X(x)}"/>`).join('')}</numFmts>`:''}<fonts count="${F.length}">${F.join('')}</fonts><fills count="${P.length}">${P.join('')}</fills><borders count="${B.length}">${B.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${XF.length}">${XF.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="${Object.keys(EST).length+1}">${Object.values(EST).map(x=>dx(x)).join('')}<dxf><fill><patternFill patternType="solid"><fgColor rgb="FFFFFF99"/><bgColor rgb="FFFFFF99"/></patternFill></fill></dxf></dxfs></styleSheet>`;
  return{st,xml}}
/* célula: v = valor (ou o que a fórmula fx deve dar), vm = foto dentro da célula */
const cel=(ref,s,v,fx,vm)=>{const f=fx?`<f>${X(fx)}</f>`:'',a=`r="${ref}" s="${s}"`;if(vm)return`<c ${a} t="e" vm="${vm}">${f}<v>#VALUE!</v></c>`;if(typeof v==='number'&&isFinite(v))return`<c ${a}>${f}<v>${v}</v></c>`;if(fx)return`<c ${a} t="str">${f}<v>${X(v??'')}</v></c>`;return v==null||v===''?`<c ${a}/>`:`<c ${a} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`};
function folha(larg){
  const R=[],H={},M=[],CN=[],DV=[],esc=[],V={};
  return{H,V,poe(r,c,s,v,fx,vm){if(fx)V[col(c)+r]=v;(R[r]||(R[r]=[]))[c]=cel(col(c)+r,s,v,fx,vm)},une:r=>M.push(r),esc,
    cond(ref,L){CN.push(`<conditionalFormatting sqref="${ref}">${L.map(([n,fx])=>{const i=n==null?Object.keys(EST).length:Object.keys(EST).indexOf(n);return`<cfRule type="${fx?'expression':'cellIs'}" dxfId="${i}" priority="${CN.length*10+i+1}"${fx?'':' operator="equal"'}><formula>${X(fx||`"${n}"`)}</formula></cfRule>`}).join('')}</conditionalFormatting>`)},
    lista(ref,L,livre){DV.push(`<dataValidation type="list" allowBlank="1" ${livre?'':'showErrorMessage="1" errorTitle="Opção fora da lista" error="Escolha uma das opções da lista." '}sqref="${ref}"><formula1>"${X(L.join(','))}"</formula1></dataValidation>`)},
    xml:({cor='',vista='',impr='',margem='',grade=1,ativa=0}={})=>`${CAB}<worksheet xmlns="${NS}" xmlns:r="${RL}"><sheetPr>${cor?`<tabColor rgb="FF${cor}"/>`:''}<pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView${grade?'':' showGridLines="0"'}${ativa?' tabSelected="1"':''} workbookViewId="0">${vista}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${larg.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"${esc.includes(i)?' hidden="1"':''}/>`).join('')}</cols><sheetData>${R.map((L,r)=>`<row r="${r}"${H[r]?` ht="${H[r]}" customHeight="1"`:''}${H[r]===0?' hidden="1"':''}>${L.filter(Boolean).join('')}</row>`).filter(Boolean).join('')}</sheetData>${M.length?`<mergeCells count="${M.length}">${M.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${CN.join('')}${DV.length?`<dataValidations count="${DV.length}">${DV.join('')}</dataValidations>`:''}<printOptions horizontalCentered="1"/>${margem||'<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>'}<pageSetup paperSize="9" ${impr||'orientation="landscape" fitToHeight="0"'}/></worksheet>`}}
/* foto do tamanho certo para a ficha: a original tem muito mais do que a impressão usa */
async function reduz(b){
  const m=await createImageBitmap(b),k=Math.min(1,1200/Math.max(m.width,m.height)),w=Math.round(m.width*k),h=Math.round(m.height*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(m,0,0,w,h);m.close();
  const j=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82));return new Uint8Array(await j.arrayBuffer())}
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null},hoje=()=>new Date().toLocaleDateString('pt-BR');
/* coordenada processada de um marco: {la,lo,h,N,E,mc,g,sn,se,sh,t: tipo,rt: rastreio nº,o: origem}. Rastreio refeito depois dela: reprocessar */
const sitQ=m=>!m.q?AP:(m.rv||0)+1>m.q.rt?RP:'Pronto',gr5=(v,p,n)=>{const t=Math.round(Math.abs(v)*36e7),s=t%6e6,k=Math.floor(t/6e6);return`${Math.floor(k/60)}° ${String(k%60).padStart(2,'0')}' ${(s/1e5).toFixed(5).padStart(8,'0').replace('.',',')}" ${v<0?n:p}`};
const PQ=m=>{const q=m.q,n=v=>typeof v==='number'&&isFinite(v)?v:null;return q?{B:gr5(q.la,'N','S'),C:gr5(q.lo,'L','W'),D:n(q.h),E:n(q.N),F:n(q.E),G:`${Math.abs(q.mc)} ${q.mc<0?'W':'E'}`,H:`${(q.mc+183)/6} ${q.la<0?'S':'N'}`,I:n(q.g),J:n(q.sn),K:n(q.se),L:n(q.sh),M:q.t||'',N:q.rt||1,O:q.o||''}:{}};
/* o que o sistema escreveu na aba Processado na última vez */
const selo=q=>q?[q.N,q.E,q.h].map(v=>(+v).toFixed(3)).join('|')+'|'+(q.rt||1):'';
const serial=t=>t?+(Date.parse(new Date(t).toLocaleString('sv-SE').replace(' ','T')+'Z')/864e5+25569).toFixed(6):null;

/* ---------- colunas: [título, largura, estilo, valor, fórmula] ---------- */
const FAIXA=(a,c)=>`${a}!$${c}$4:$${c}$1003`,busca=(a,c,k)=>`INDEX(${FAIXA(a,c)},MATCH(${k},${FAIXA(a,'A')},0))`;
const CAMPO=[
  ['MARCO',11,'nm',m=>m.n],['MUNICÍPIO',22,'tx',m=>m.mun],['DATA',12,'dt',m=>m.ini?Math.floor(serial(m.ini)):null],['INÍCIO',9,'hr',m=>m.ini?+(serial(m.ini)%1).toFixed(6):null],['FIM',9,'hr',m=>m.fim?+(serial(m.fim)%1).toFixed(6):null],
  ['TEMPO DE RASTREIO',12,'du',m=>m.ini&&m.fim>m.ini?+((m.fim-m.ini)/864e5).toFixed(6):null],['RECEPTOR',20,'tx',m=>m.eqn],['Nº DE SÉRIE',14,'tx',m=>m.ser],['TIPO DE MEDIDA DA ALTURA',18,'tx',m=>m.tk],
  ['ALTURA NO INÍCIO (m)',12,'n3',m=>num(m.h0)],['ALTURA NO FIM (m)',12,'n3',m=>num(m.h1)],['DIFERENÇA (mm)',12,'n0',m=>num(m.h0)==null||num(m.h1)==null?'':Math.round(Math.abs(num(m.h0)-num(m.h1))*1000),r=>`IF(OR(J${r}="",K${r}=""),"",ROUND(ABS(J${r}-K${r})*1000,0))`],
  ['LADO DA PISTA',12,'tx',m=>m.px==='cc'?'':LADO[m.lado]||CF],['PERTO DE',16,'tx',m=>PERTO[m.px]||''],['COMPLEMENTO',24,'tx',m=>m.px==='ou'?limpo(m.pt):''],
  ['ITINERÁRIO',46,'tx',m=>frase(m),r=>`IF(N${r}="Canteiro central","Marco cravado no canteiro central da pista","Marco cravado "&IF(OR(M${r}="Direito",M${r}="Esquerdo"),"no lado "&LOWER(M${r})&" da pista","na lateral da pista")&IF(N${r}="Cerca",", próximo à cerca de divisa",IF(N${r}="Muro",", próximo ao muro",IF(O${r}<>"",", "&O${r},""))))`],
  ['OBSERVAÇÃO DA EQUIPE',34,'tx',m=>m.obs],['EQUIPE',18,'tx',m=>m.quem],['RASTREIO Nº',10,'n0',m=>(m.rv||0)+1],['ÚLTIMA MUDANÇA',26,'tx',()=>''],['CONTROLE',10,'tx',m=>JSON.stringify({...marca(m),...(m.cc?{c:m.cc}:{})})]];
/* o que veio do campo na última vez: só o que mudar aqui muda na planilha */
const marca=m=>({mun:m.mun||'',ini:m.ini||0,fim:m.fim||0,eqn:m.eqn||'',ser:m.ser||'',tk:m.tk||'',h0:m.h0||'',h1:m.h1||'',lado:m.lado||'',px:m.px||'',pt:m.pt||'',obs:m.obs||'',quem:m.quem||'',rv:m.rv||0,a:m.fa?.id||'',b:m.fb?.id||'',p:selo(m.q),k:m.ck&&!m.cf?m.ck.id:''});
const MUDA={mun:'B',ini:'CDF',fim:'EF',eqn:'G',ser:'H',tk:'I',h0:'J',h1:'K',lado:'M',px:'MNO',pt:'O',obs:'Q',quem:'R',rv:'S'};
const PROC=[['MARCO',11,'nm',m=>m.n],['LATITUDE',22,'ed',m=>PQ(m).B],['LONGITUDE',22,'ed',m=>PQ(m).C],['ALTITUDE GEOMÉTRICA (m)',15,'e3',m=>PQ(m).D],['UTM (N)',18,'e3',m=>PQ(m).E],['UTM (E)',16,'e3',m=>PQ(m).F],['MC',9,'ed',m=>PQ(m).G],['FUSO',9,'ed',m=>PQ(m).H],['ONDULAÇÃO GEOIDAL MapGEO 2025 (m)',18,'e3',m=>PQ(m).I],['ERRO N (m)',11,'e3',m=>PQ(m).J],['ERRO E (m)',11,'e3',m=>PQ(m).K],['ERRO ALTITUDE (m)',12,'e3',m=>PQ(m).L],['TIPO DE PROCESSAMENTO',30,'ed',m=>PQ(m).M],['RASTREIO Nº',11,'ed',m=>PQ(m).N],['ORIGEM',26,'ed',m=>PQ(m).O]];
/* Implantado: as mesmas colunas do modelo. c = coluna do Campo, p = coluna do Processado */
const c_=(c,vz)=>[r=>`IFERROR(IF(${busca('Campo',c,'$A'+r)}="","${vz}",${busca('Campo',c,'$A'+r)}),"${vz}")`],p_=(p,vz)=>[r=>`IF($Y${r}="Pronto",${vz?`IF(${busca('Processado',p,'$A'+r)}="","${vz}",${busca('Processado',p,'$A'+r)})`:busca('Processado',p,'$A'+r)},$Y${r})`];
/* vz: o que aparece quando a célula está vazia */
const vP=(k,vz)=>m=>{const s=sitQ(m);if(s!=='Pronto')return s;const v=PQ(m)[k];return v==null||v===''?vz??'':v};
const vC=t=>m=>{const v=CAMPO.find(c=>c[0]===t)[3](m);return v==null||v===''?'Não informado':v},NI='Não informado';
const IMPL=[['MARCO',11.1,'nm',m=>m.n],['Latitude',20.7,'i',vP('B'),...p_('B')],['Longitude',20.7,'i',vP('C'),...p_('C')],['Altura Geométrica (m)',14.4,'i3',vP('D'),...p_('D')],['Datum',14.4,'i',()=>'SIRGAS2000'],['UTM (N)',19.4,'i3',vP('E'),...p_('E')],['UTM (E)',19.4,'i3',vP('F'),...p_('F')],['MC',12,'i',vP('G'),...p_('G')],['Fuso',12,'i',vP('H'),...p_('H')],['Altura MAPGEO (m)',14.4,'i3',vP('I',NI),...p_('I',NI)],['Altura Normal (m)',14.4,'i3',m=>{const s=sitQ(m),q=PQ(m);return s!=='Pronto'?s:q.D==null||q.I==null?NI:+(q.D-q.I).toFixed(3)},r=>`IF(AND(ISNUMBER(D${r}),ISNUMBER(J${r})),ROUND(D${r}-J${r},3),IF($Y${r}="Pronto","${NI}",$Y${r}))`],
  ['Latitude (N)',14.3,'i3',vP('J',NI),...p_('J',NI)],['Longitude (E)',14.3,'i3',vP('K',NI),...p_('K',NI)],['Altitude',14.3,'i3',vP('L',NI),...p_('L',NI)],['RECEPTOR',18,'i',vC('RECEPTOR'),...c_('G',NI)],['ANTENA',22,'i',m=>vC('RECEPTOR')(m)===NI?NI:`${m.eqn} Interno`,r=>`IF(O${r}="${NI}",O${r},O${r}&" Interno")`],['ALTURA DA ANTENA',13.9,'i3',vC('ALTURA NO INÍCIO (m)'),...c_('J',NI)],['REFERÊNCIA',13.9,'i',(m,h)=>h.ref,()=>'Cabecalho!$B$9&""'],['MUNICÍPIO',20.9,'i',vC('MUNICÍPIO'),...c_('B',NI)],['DATA',13.9,'id',vC('DATA'),...c_('C',NI)],['TEMPO DE RASTREIO',13.9,'iu',vC('TEMPO DE RASTREIO'),...c_('F',NI)],['TIPO DE PROCESSAMENTO',21.1,'i',vP('M',NI),...p_('M',NI)],['ITINERÁRIO',47.7,'i',m=>frase(m),r=>`IFERROR(${busca('Campo','P','$A'+r)},"")`],['DESCRIÇÃO',26.1,'i',(m,h)=>h.des,()=>'Cabecalho!$B$8&""'],
  ['SITUAÇÃO',16,'ib',sitQ,r=>`IFERROR(IF(N(${busca('Processado','E','$A'+r)})=0,"${AP}",IF(AND(${busca('Processado','N','$A'+r)}<>"",${busca('Processado','N','$A'+r)}<>${busca('Campo','S','$A'+r)}),"${RP}","Pronto")),"${AP}")`]];
const CABE=[['emp','Empresa','4D Agrimensura'],['rod','Rodovia','MS-000'],['ext','Extensão (km)','12,40'],['mun','Municípios','Município A / Município B - UF'],['uf','Estado','Nome do estado'],['des','Descrição do marco',PADRAO.des],['ref','Referência',PADRAO.ref]];
const cabe=h=>Object.fromEntries(CABE.map(([k])=>[k,limpo(h?.[k])||PADRAO[k]||'']));

/* ---------- ficha: A4, 28 linhas, na mesma posição do modelo ---------- */
const FICHA=[17.1,18,17.9,17.7,20.1,16.6],CINZA='3A3838',LARANJA='C55A11';
function ficha(S,h,m,vA,vB,vC){
  const F=folha(FICHA),n=m?m.n:'MODELO',v=Object.fromEntries(IMPL.map((c,i)=>[col(i),m?c[3](m,h):'']));
  const tr=(c)=>`IFERROR(${busca('Implantado',c,'$A$4')},"")`,p=(r,c,s,x,fx,vm)=>F.poe(r,c,S[s],x,fx,vm),larga=(r,s,x,fx,a=0,b=5,vm)=>{const T={A:'l',F:'r'};for(let c=a;c<=b;c++)F.poe(r,c,S[s+(c===a?'l':c===b?'r':'m')]??S[s],c===a?x:null,c===a?fx:'',c===a?vm:0);F.une(`${col(a)}${r}:${col(b)}${r}`)};
  const H=[15,15,45,20.1,3,15,15,15,25.5,15,15,2.25,20.1,27.6,20.1,38.25,0,20.1,20.1,20.1,39,20.1,210,20.1,210,2.25,20.1,39];H.forEach((x,i)=>F.H[i+1]=x);
  const topo=(r,a,fa,b,fb)=>{larga(r,'tp',a,fa,0,2);p(r,3,'tpm');p(r,4,'tpm');p(r,5,'tpr',b,fb)},junto=(...L)=>L.filter(Boolean).join('');
  topo(1,h.emp,'Cabecalho!$B$3&""',junto('Extensão: ',h.ext,h.ext&&' km'),'"Extensão: "&Cabecalho!$B$5&IF(Cabecalho!$B$5="",""," km")');
  topo(2,`Rodovia: ${h.rod}`,'"Rodovia: "&Cabecalho!$B$4',h.mun,'Cabecalho!$B$6&""');
  larga(3,'ti','MONOGRAFIA DE MARCO GEODÉSICO');
  larga(4,'no',n,!m||m.ab===n?`IFERROR(MID(CELL("filename",$A$1),FIND("]",CELL("filename",$A$1))+1,31),${lit(n)})`:lit(n));
  larga(5,'ff');larga(6,'se','DADOS DE REFERÊNCIA');
  const par=(r,c,t,s,x,fx,cs='')=>{p(r,c,'ro'+cs,t);p(r,c+1,s+cs,x,fx)};
  par(7,0,'Nome:','va',n,'$A$4','t');par(7,2,'Referência:','va',v.R,tr('R'),'t');par(7,4,'Data rastreio:','vd',v.T,tr('T'),'t');
  par(8,0,'Estado:','va',h.uf,'Cabecalho!$B$7&""');par(8,2,'Município:','va',v.S,tr('S'));par(8,4,'Tempo de Rastreio:','vu',v.U,tr('U'));
  par(9,0,'Receptor:','vw',v.O,tr('O'));par(9,2,'Elipsoide:','va','GRS80');par(9,4,'Tipo de Processamento:','vw',v.V,tr('V'));
  par(10,0,'Antena:','va',v.P,tr('P'),'b');par(10,2,'Altura da Antena (m):','v3',v.Q,tr('Q'),'b');par(10,4,'Meridiano Central:','va',v.H,tr('H'),'b');
  larga(11,'se','DATUM: SIRGAS 2000 (ÉPOCA 2000)');larga(12,'ff');larga(13,'se','COORDENADAS GEODÉSICAS');
  const cx=(r,c,t,s,x,fx)=>{p(r,c,'rc',t);p(r,c+1,s,x,fx)};
  cx(14,0,'Latitude:','vc',v.B,tr('B'));cx(14,2,'Longitude:','vc',v.C,tr('C'));cx(14,4,'Altitude Geométrica (m):','c3',v.D,tr('D'));
  cx(15,0,'UTM (N):','cm',v.F,tr('F'));cx(15,2,'UTM (E):','cm',v.G,tr('G'));cx(15,4,'Fuso:','vc',v.I,tr('I'));
  cx(16,0,'Correção Ondulação Geoidal MapGEO 2025:','c3',v.J,tr('J'));cx(16,2,'Modelo:','vc','hgeoHNOR_IMBITUBA');cx(16,4,'Altitude Ortométrica (m):','c3',v.K,tr('K'));
  larga(17,'ff');larga(18,'se','DESVIO PADRÃO MÉDIO APÓS AJUSTAMENTO');
  cx(19,0,'σ Latitude (m)','c3',v.L,tr('L'));cx(19,2,'σ Longitude (m)','c3',v.M,tr('M'));cx(19,4,'σ Altitude (m)','c3',v.N,tr('N'));['A19','C19','E19'].forEach((_,i)=>p(19,i*2,'rb',['σ Latitude (m)','σ Longitude (m)','σ Altitude (m)'][i]));
  larga(20,'se','DESCRIÇÃO');larga(21,'cx',v.X,tr('X')+'&""');larga(22,'se','FOTOGRAFIAS');
  const ft=k=>`IFERROR(INDEX(FOTOS!$B$1:$B$10000,MATCH($A$4&"_${k}*",FOTOS!$A$1:$A$10000,0)),IFERROR(INDEX(FOTOS!$B$1:$B$10000,MATCH($A$4&"${k}*",FOTOS!$A$1:$A$10000,0)),"Sem foto"))`;
  larga(23,'cx',m?'Sem foto':'',ft('A'),0,2,vA);larga(23,'cx',m?'Sem foto':'',ft('B'),3,5,vB);
  larga(24,'se','CROQUI');larga(25,'cx',txC(m),`IFERROR(INDEX(CROQUI!$B$1:$B$10000,MATCH($A$4,CROQUI!$A$1:$A$10000,0)),"Sem croqui")`,0,5,vC);
  larga(26,'ff');larga(27,'se','ITINERÁRIO');larga(28,'cx',v.W,tr('W')+'&""');
  F.cond('B7:F19',[[AP],[RP]]);if(m?.soV)return F.V;
  return F.xml({cor:m?'':'7F7F7F',margem:'<pageMargins left="0.19685039370078741" right="0.11811023622047244" top="0.19685039370078741" bottom="0.19685039370078741" header="0" footer="0"/>',impr:'orientation="portrait"',ativa:m?.i===0})}
/* ck = quadro do croqui (só existe com a coordenada processada); cf = a imagem não chegou */
const CROQ='Croqui: entra depois do processamento',CROF='Croqui: a imagem não chegou. Atualize a planilha.',txC=m=>m?.ck?CROF:CROQ;
function fichario(E){const st=E.st,S={},m3='#,##0.000',s=(k,o)=>S[k]=st(o);
  const tres=(k,o,e='tb')=>{s(k+'l',{...o,e:'l'+e});s(k+'m',{...o,e});s(k+'r',{...o,e:'r'+e})};
  tres('tp',{b:1,h:'left'});S.tpr=st({b:1,h:'right',e:'rtb'});tres('ti',{b:1,z:12},'t');tres('no',{b:1,z:12,f:LARANJA});tres('ff',{},'');tres('se',{b:1,c:'FFFFFF',f:CINZA},'');tres('cx',{w:1});
  for(const[k,e]of[['',''],['t','t'],['b','b']]){s('ro'+k,{h:'left',e:'l'+e});s('va'+k,{k:1,e:'r'+e});s('vw'+k,{w:1,e:'r'+e});s('v3'+k,{n:'0.000',e:'r'+e});s('vd'+k,{n:'dd/mm/yyyy',e:'r'+e});s('vu'+k,{n:'[h]:mm',e:'r'+e})}
  s('rc',{h:'left',w:1,e:'ltb'});s('rb',{b:1,h:'left',e:'ltb'});s('vc',{k:1,e:'rtb'});s('c3',{n:m3,e:'rtb'});s('cm',{n:m3+'" m"',e:'rtb'});
  /* tabelas */
  s('av',{h:'left',w:1,e:'',c:'404040'});s('gr',{b:1,c:'FFFFFF',f:CINZA,w:1});s('hd',{b:1,f:'E7E6E6',w:1});s('nm',{b:1});s('tx',{w:1});s('dt',{n:'dd/mm/yyyy'});s('hr',{n:'hh:mm'});s('du',{n:'[h]:mm'});s('n3',{n:'0.000'});s('n0',{n:'0'});
  s('ed',{f:'FFF8E1',w:1});s('e3',{f:'FFF8E1',n:m3});s('i',{w:1});s('i3',{n:m3});s('id',{n:'dd/mm/yyyy'});s('iu',{n:'[h]:mm'});s('ib',{b:1});s('ct',{b:1,z:12,h:'left',e:''});s('cr',{h:'left',f:'E7E6E6',b:1});s('cv',{h:'left',f:'FFF8E1',w:1});s('ce',{h:'left',c:'7F7F7F',e:''});
  return S}
function tabela(S,C,L,h,aviso,grupos,alt,cor){
  const F=folha(C.map(c=>c[1]));F.H[1]=32;F.poe(1,0,S.av,aviso);F.une(`A1:${col(Math.min(C.length-1,9))}1`);F.H[2]=16;F.H[3]=46;
  C.forEach((c,i)=>F.poe(3,i,S.hd,c[0]));grupos.forEach(([a,b,t])=>{for(let i=a;i<=b;i++)F.poe(2,i,S.gr,i===a?t:null);if(b>a)F.une(`${col(a)}2:${col(b)}2`)});
  L.forEach((m,i)=>{const r=4+i;F.H[r]=alt;C.forEach((c,j)=>F.poe(r,j,S[c[2]],c[3]?.(m,h),c[4]?.(r)))});
  return F}

/* ---------- fotos dentro da célula: precisam destes arquivos no pacote ---------- */
const META=n=>`${CAB}<metadata xmlns="${NS}" xmlns:xlrd="${RD}"><metadataTypes count="1"><metadataType name="XLRICHVALUE" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1"/></metadataTypes><futureMetadata name="XLRICHVALUE" count="${n}">${Array.from({length:n},(_,i)=>`<bk><extLst><ext uri="{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}"><xlrd:rvb i="${i}"/></ext></extLst></bk>`).join('')}</futureMetadata><valueMetadata count="${n}">${Array.from({length:n},(_,i)=>`<bk><rc t="1" v="${i}"/></bk>`).join('')}</valueMetadata></metadata>`;
const RVS=`${CAB}<rvStructures xmlns="${RD}" count="1"><s t="_localImage"><k n="_rvRel:LocalImageIdentifier" t="i"/><k n="CalcOrigin" t="i"/></s></rvStructures>`,RVT=`${CAB}<rvTypesInfo xmlns="${RD}2"><global><keyFlags>${['_Self','_DisplayString','_Flags','_Format','_SubLabel','_Attribution','_Icon','_Display','_CanonicalPropertyNames','_ClassificationId'].map((k,i)=>`<key name="${k}">${i?'':'<flag name="ExcludeFromFile" value="1"/>'}<flag name="ExcludeFromCalcComparison" value="1"/></key>`).join('')}</keyFlags></global></rvTypesInfo>`;
const PARTES=[['xl/metadata.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml',RL+'/sheetMetadata'],['xl/richData/richValueRel.xml','application/vnd.ms-excel.richvaluerel+xml','http://schemas.microsoft.com/office/2022/10/relationships/richValueRel'],['xl/richData/rdrichvalue.xml','application/vnd.ms-excel.rdrichvalue+xml',MSR+'rdRichValue'],['xl/richData/rdrichvaluestructure.xml','application/vnd.ms-excel.rdrichvaluestructure+xml',MSR+'rdRichValueStructure'],['xl/richData/rdRichValueTypes.xml','application/vnd.ms-excel.rdrichvaluetypes+xml',MSR+'rdRichValueTypes']];

const AV={i:'Esta aba alimenta as fichas. O que você digitar por cima de uma fórmula fica amarelo, vale mais e não é apagado quando a planilha é atualizada.',p:'Coordenadas do pós-processamento, uma linha por marco. Entram sozinhas quando o arquivo é colocado no Gerenciador, ou podem ser digitadas aqui. Linha vazia: a ficha mostra "A processar".',c:'Veio do app de campo. Se a equipe trocar uma foto ou refizer um rastreio, só a linha daquele marco muda. Lado "Conferir": escolha Direito ou Esquerdo.'};
const lit=n=>`"${String(n).replace(/"/g,'""')}"`;
const nomeAba=n=>{const a=String(n).replace(/[:\\/?*\[\]]/g,'-').replace(/^'+|'+$/g,'').slice(0,31).trim()||'Marco';return/^(modelo|implantado|processado|campo|cabecalho|fotos|croqui|history|hist[oó]rico)$/i.test(a)?a+'_':a};
const erro=c=>Object.assign(new Error(c),{cod:c});
const nomeArq=s=>`Monografia de marcos - ${String(s||'').replace(/[\/\\:*?"<>|]/g,'').trim()||'marcos'}.xlsx`;
/* todas as fotos, quatro por vez. Devolve Map do id da foto → bytes; o que não chegou fica de fora */
async function fotos(L,o){const T=L.flatMap(m=>[m.fa,m.fb].filter(Boolean).map(f=>[m,f])),R=new Map();let i=0,n=0;
  await Promise.all([0,1,2,3].map(async()=>{while(i<T.length){const[m,f]=T[i++];try{const b=await o.foto(m,f);if(b)R.set(f.id,await reduz(b))}catch(e){console.warn('foto',e)}o.anda?.(++n,T.length)}}));return R}

/* croqui de cada marco, dentro do mesmo Map das fotos. Dois marcos no mesmo quadro usam a mesma imagem */
async function croquis(L,o,FT){const T=L.filter(m=>m.ck),U=[...new Map(T.map(m=>['croqui:'+m.ck.id,m])).entries()];let i=0,n=0,ruim=0; // três falhas seguidas: o serviço de imagem está fora, não adianta esperar por todos
  await Promise.all([0,1,2].map(async()=>{while(i<U.length){const[k,m]=U[i++];if(ruim<3)try{const b=await o.croqui(m);if(b){FT.set(k,new Uint8Array(await b.arrayBuffer()));ruim=0}else ruim++}catch(e){ruim++;console.warn('croqui',e)}o.anda?.(++n,U.length,'Croqui')}}));
  T.forEach(m=>{const b=FT.get('croqui:'+m.ck.id);if(b)m.cc=crc(b);else m.cf=1});return T.filter(m=>m.cf).map(m=>m.n)}

/* o = {id do serviço, marcos: [{n,mun,ini,fim,eqn,ser,tk,h0,h1,px,pt,lado,obs,quem,rv,fa,fb}], cab: {emp,rod,ext,mun,uf,des,ref}, serv, foto(m,f) → Blob, croqui(m) → Blob, anda(feitas,total,o quê)}. Marco com ck ganha croqui */
async function planilha(o){
  const L=o.marcos.map(m=>({...m})),h=cabe(o.cab),n=L.length,E=estilos(),S=fichario(E),FT=await fotos(L,o),semCro=await croquis(L,o,FT),arqs=[],midia=[],RV=[],vm=(id,k)=>{let i=midia.indexOf(id);if(i<0)i=midia.push(id)-1;return RV.push(`<rv s="0"><v>${i}</v><v>${k}</v></rv>`)};let faltou=0;
  /* as fichas primeiro, depois a aba FOTOS: é a ordem que o Excel grava */
  const US=new Set(),unica=a=>{let b=a,i=2;while(US.has(b.toLowerCase()))b=a.slice(0,28)+'~'+i++;US.add(b.toLowerCase());return b};
  const FX=L.map((m,i)=>{const q=f=>f&&FT.has(f.id)?vm(f.id,4):0;const ab=unica(nomeAba(m.n));return[ab,ficha(S,h,{...m,i,ab},q(m.fa),q(m.fb),m.cc?vm('croqui:'+m.ck.id,4):0)]});
  const I=tabela(S,IMPL,L,h,AV.i,[[0,0,''],[1,10,'VÉRTICE IMPLANTADO'],[11,13,'ERRO'],[14,21,'DESCRIÇÃO'],[22,23,'TEXTOS DA FICHA'],[24,24,'']],45),P=tabela(S,PROC,L,h,AV.p,[[0,0,''],[1,8,'COORDENADAS PROCESSADAS'],[9,11,'ERRO'],[12,14,'PROCESSAMENTO']],20),C=tabela(S,CAMPO,L,h,AV.c,[[0,1,''],[2,5,'RASTREIO'],[6,11,'EQUIPAMENTO E ANTENA'],[12,15,'POSIÇÃO DO MARCO'],[16,19,'EQUIPE DE CAMPO'],[20,20,o.id||'']],32);
  C.esc.push(20);I.cond('B4:X1003',[[AP],[RP],[null,'AND($A4<>"",NOT(_xlfn.ISFORMULA(B4)),COLUMN(B4)<>5)']]);I.cond('Y4:Y1003',[[AP],[RP],['Pronto']]);C.cond('M4:M1003',[[CF]]);C.lista('M4:M1003',['Direito','Esquerdo',CF]);C.lista('N4:N1003',Object.values(PERTO));P.lista('M4:M1003',['Posicionamento por Ponto Preciso','Posicionamento por RTK','Ajustamento de rede'],1);
  const K=folha([24,46,44]);K.H[1]=22;K.poe(1,0,S.ct,'CABEÇALHO: o que você mudar aqui muda em todas as fichas');K.poe(2,2,S.ce,'Exemplo');CABE.forEach(([k,t,x],i)=>{K.H[3+i]=20;K.poe(3+i,0,S.cr,t);K.poe(3+i,1,S.cv,h[k]);K.poe(3+i,2,S.ce,x)});
  const FO=folha([24,16]),CR=folha([24,40]);let r=1;L.forEach((m,i)=>{for(const[k,f]of[['A',m.fa],['B',m.fb]]){const tem=f&&FT.has(f.id);if(f&&!tem)faltou++;FO.H[r]=48;FO.poe(r,0,S.nm,`${m.n}_${k}`);FO.poe(r++,1,S.tx,tem?null:f?'Foto ainda não chegou':'Sem foto','',tem?vm(f.id,5):0)}CR.H[i+1]=m.cc?78:30;CR.poe(i+1,0,S.nm,m.n)});
  L.forEach((m,i)=>CR.poe(i+1,1,S.tx,m.cc?null:txC(m),'',m.cc?vm('croqui:'+m.ck.id,5):0));
  const fixa='<pane xSplit="1" ySplit="3" topLeftCell="B4" activePane="bottomRight" state="frozen"/>';
  const FS=[...FX,['MODELO',ficha(S,h,null,0,0)],['Implantado',I.xml({cor:'00B050',vista:fixa})],['Processado',P.xml({cor:'2E75B6',vista:fixa})],['Campo',C.xml({cor:'C55A11',vista:fixa})],['Cabecalho',K.xml({cor:'FFFF00',grade:0})],['FOTOS',FO.xml({cor:'C00000',impr:'orientation="portrait" fitToHeight="0"'})],['CROQUI',CR.xml({cor:'92D050',impr:'orientation="portrait" fitToHeight="0"'})]];
  const rel=L=>`${CAB}<Relationships xmlns="${PR}">${L.map(([i,t,a])=>`<Relationship Id="${i}" Type="${t}" Target="${a}"/>`).join('')}</Relationships>`,CT='application/vnd.openxmlformats-officedocument.spreadsheetml.',q=t=>`'${t.replace(/'/g,"''")}'`,rico=RV.length?PARTES:[];
  arqs.push(['[Content_Types].xml',`${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/>${FS.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${CT}worksheet+xml"/>`).join('')}${rico.map(([p,t])=>`<Override PartName="/${p}" ContentType="${t}"/>`).join('')}</Types>`],
    ['_rels/.rels',rel([['rId1',RL+'/officeDocument','xl/workbook.xml']])],
    ['xl/workbook.xml',`${CAB}<workbook xmlns="${NS}" xmlns:r="${RL}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000" tabRatio="800"/></bookViews><sheets>${FS.map(([t],i)=>`<sheet name="${X(t)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${FS.slice(0,n+1).map(([t],i)=>`<definedName name="_xlnm.Print_Area" localSheetId="${i}">${X(q(t))}!$A$1:$F$28</definedName>`).join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels',rel([...FS.map((_,i)=>[`rId${i+1}`,RL+'/worksheet',`worksheets/sheet${i+1}.xml`]),[`rId${FS.length+1}`,RL+'/styles','styles.xml'],...rico.map(([p,,t],i)=>[`rId${FS.length+2+i}`,t,p.slice(3)])])],
    ['xl/styles.xml',E.xml()],...FS.map(([,x],i)=>[`xl/worksheets/sheet${i+1}.xml`,x]));
  if(rico.length)arqs.push([PARTES[0][0],META(RV.length)],[PARTES[1][0],`${CAB}<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="${RL}">${midia.map((_,i)=>`<rel r:id="rId${i+1}"/>`).join('')}</richValueRels>`],['xl/richData/_rels/richValueRel.xml.rels',rel(midia.map((_,i)=>[`rId${i+1}`,RL+'/image',`../media/image${i+1}.jpg`]))],[PARTES[2][0],`${CAB}<rvData xmlns="${RD}" count="${RV.length}">${RV.join('')}</rvData>`],[PARTES[3][0],RVS],[PARTES[4][0],RVT],...midia.map((id,i)=>[`xl/media/image${i+1}.jpg`,FT.get(id)]));
  return{nome:nomeArq(o.serv),blob:fecha(await Promise.all(arqs.map(([n,t])=>entra(n,t)))),faltou,semCro,n}}
/* ---------- atualizar a planilha que o escritório já ajustou: muda só o marco em que a equipe mexeu ---------- */
const LIM={arq:400e6,parte:120e6,n:9000};
async function abreZip(f){
  if(f.size>LIM.arq)throw erro('grande');const u=new Uint8Array(await f.arrayBuffer()),v=new DataView(u.buffer);if(v.byteLength<30)throw erro('tipo');if(v.getUint32(0)===0xD0CF11E0)throw erro('senha');if(v.getUint32(0)!==0x504B0304)throw erro('tipo');
  let i=u.length-22;while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw erro('tipo');const n=v.getUint16(i+10,true),Z=new Map(),td=new TextDecoder();if(n>LIM.n)throw erro('grande');
  for(let p=v.getUint32(i+16,true),k=0;k<n;k++){if(v.getUint32(p,true)!==0x02014b50)throw erro('tipo');const a=v.getUint16(p+28,true),em=v.getUint32(p+42,true),tam=v.getUint32(p+20,true),nome=td.decode(u.subarray(p+46,p+46+a)),o=em+30+v.getUint16(em+26,true)+v.getUint16(em+28,true);
    Z.set(nome,{n:nome,mt:v.getUint16(p+10,true),c:v.getUint32(p+16,true),td:v.getUint32(p+24,true),b:u.subarray(o,o+tam)});p+=46+a+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  return Z}
/* abre aos poucos e para no limite: um arquivo pequeno pode esconder um gigante */
async function abreTxt(x){if(!x)throw erro('modelo');if(x.mt===0)return new TextDecoder().decode(x.b);const r=new Blob([x.b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),Q=[];let t=0;for(;;){const{done,value}=await r.read();if(done)break;if((t+=value.length)>LIM.parte){r.cancel().catch(()=>{});throw erro('grande')}Q.push(value)}return new Blob(Q).text()}
const irmao=(de,a)=>{if(a[0]==='/')return a.slice(1);const P=de.split('/').slice(0,-1);a.split('/').forEach(x=>x==='..'?P.pop():x!=='.'&&P.push(x));return P.join('/')},relDe=p=>p.replace(/([^/]+)$/,'_rels/$1.rels');
const iCol=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1,refDe=c=>{const[,a,b]=/^([A-Z]+)(\d+)$/.exec(c.getAttribute('r'));return[iCol(a),+b]};
async function atualiza(o){
  const Z=await abreZip(o.arquivo),D=new Map(),xs=new XMLSerializer(),mudou=new Set();
  const doc=async n=>{if(!D.has(n)){const d=new DOMParser().parseFromString(await abreTxt(Z.get(n)),'application/xml');if(d.querySelector('parsererror'))throw erro('modelo');D.set(n,d)}return D.get(n)},toca=n=>(mudou.add(n),D.get(n));
  const T=(e,n)=>[...e.getElementsByTagNameNS('*',n)],novo=(pai,n,A={},ant=null)=>{const e=pai.ownerDocument.createElementNS(pai.namespaceURI,n);for(const k in A)k==='r:id'?e.setAttributeNS(RL,k,A[k]):e.setAttribute(k,A[k]);pai.insertBefore(e,ant);return e};
  const WB='xl/workbook.xml',WR=relDe(WB),CTS='[Content_Types].xml',wb=await doc(WB),wr=await doc(WR),ct=await doc(CTS),rels=T(wr,'Relationship'),alvo=r=>irmao(WB,r.getAttribute('Target')),porTipo=s=>rels.find(r=>r.getAttribute('Type').endsWith('/'+s));
  const abas=()=>T(wb,'sheet'),caminho=s=>alvo(rels.find(r=>r.getAttribute('Id')===(s.getAttributeNS(RL,'id')||s.getAttribute('r:id')))),aba=n=>{const s=abas().find(s=>s.getAttribute('name')===n);return s?caminho(s):null};
  const sst=porTipo('sharedStrings')?T(await doc(alvo(porTipo('sharedStrings'))),'si').map(s=>T(s,'t').filter(x=>x.parentNode.localName!=='rPh').map(x=>x.textContent).join('')):[];
  /* uma aba: ler e escrever células sem tocar no resto */
  const folhaX=async n=>{const p=aba(n);if(!p)return null;const d=await doc(p),sd=T(d,'sheetData')[0],L=new Map(T(sd,'row').map(r=>[+r.getAttribute('r'),r])),C=r=>L.has(r)?T(L.get(r),'c'):[];
    const acha=(r,c)=>C(r).find(x=>refDe(x)[0]===c),ler=x=>{if(!x)return'';const v=T(x,'v')[0]?.textContent??'';return x.getAttribute('t')==='s'?sst[+v]??'':x.getAttribute('t')==='inlineStr'?T(x,'t').map(e=>e.textContent).join(''):v};
    const linha=r=>{if(L.has(r))return L.get(r);const dep=[...L.keys()].filter(k=>k>r).sort((a,b)=>a-b)[0],e=novo(sd,'row',{r},dep?L.get(dep):null);L.set(r,e);return e};
    const cx=(r,c,s)=>{let x=acha(r,c);if(!x){const l=linha(r);x=novo(l,'c',{r:col(c)+r},T(l,'c').find(y=>refDe(y)[0]>c)||null);if(s!=null)x.setAttribute('s',s)}return x};
    const poe=(r,c,v,{fx,vm,s}={})=>{const x=cx(r,c,s);toca(p);[...x.childNodes].forEach(e=>x.removeChild(e));['t','vm','cm','ph'].forEach(a=>x.removeAttribute(a));if(s!=null)x.setAttribute('s',s);if(fx)novo(x,'f').textContent=fx;
      if(vm){x.setAttribute('t','e');x.setAttribute('vm',vm);novo(x,'v').textContent='#VALUE!'}else if(typeof v==='number'&&isFinite(v))novo(x,'v').textContent=v;else if(fx){x.setAttribute('t','str');novo(x,'v').textContent=v??''}else if(v!=null&&v!==''){x.setAttribute('t','inlineStr');const e=novo(novo(x,'is'),'t');e.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');e.textContent=v}};
    return{p,d,L,C,acha,ler,poe,txt:(r,c)=>ler(acha(r,c)).trim(),ult:()=>Math.max(3,...[...L.keys()].filter(r=>ler(acha(r,0)).trim())),estilo:(r,c)=>acha(r,c)?.getAttribute('s')}};
  const certa=(F,C)=>F&&C.every((c,i)=>F.txt(3,i)===c[0]),CA=await folhaX('Campo'),FO=await folhaX('FOTOS'),IM=await folhaX('Implantado'),PO=await folhaX('Processado'),CR=await folhaX('CROQUI');
  if(!CA||!FO)throw erro('modelo');if(!certa(CA,CAMPO))throw erro(CA.txt(3,20)==='CONTROLE'||CA.txt(3,0)==='MARCO'?'colunas':'modelo');const id=CA.txt(2,20);if(o.id&&id&&id!==o.id)throw erro('servico');
  const linhas=F=>{const R=new Map();[...F.L.keys()].forEach(r=>{const n=F.txt(r,0);if(r>3&&n)R.set(n,r)});return R},LC=linhas(CA),LP=PO&&certa(PO,PROC)?linhas(PO):null;

  /* ---- fotos dentro da célula ---- */
  let rico=null;const conta=(e,n)=>e.setAttribute('count',T(e,n).filter(x=>x.parentNode===e).length);
  async function abreRico(){if(rico)return rico;const P=['sheetMetadata','richValueRel','rdRichValue','rdRichValueStructure','rdRichValueTypes'],BASE=[META(0),`${CAB}<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="${RL}"/>`,`${CAB}<rvData xmlns="${RD}" count="0"/>`,RVS,RVT],N=[];
    for(const[i,k]of P.entries()){const r=porTipo(k);if(r){N.push(alvo(r));await doc(alvo(r));continue}const[n,tipo,rt]=PARTES[i];N.push(n);D.set(n,new DOMParser().parseFromString(BASE[i],'application/xml'));toca(n);rels.push(novo(toca(WR).documentElement,'Relationship',{Id:idLivre(),Type:rt,Target:n.slice(3)}));novo(toca(CTS).documentElement,'Override',{PartName:'/'+n,ContentType:tipo})}
    const RR=relDe(N[1]);if(!Z.has(RR)){D.set(RR,new DOMParser().parseFromString(`${CAB}<Relationships xmlns="${PR}"/>`,'application/xml'));toca(RR)}else await doc(RR);
    if(!T(ct,'Default').some(d=>d.getAttribute('Extension').toLowerCase()==='jpg'))novo(toca(CTS).documentElement,'Default',{Extension:'jpg',ContentType:'image/jpeg'},ct.documentElement.firstChild);
    const me=D.get(N[0]),es=D.get(N[3]);let tp=T(me,'metadataType').findIndex(x=>x.getAttribute('name')==='XLRICHVALUE')+1;
    if(!tp){const B=new DOMParser().parseFromString(META(0),'application/xml'),R=me.documentElement;let g=T(me,'metadataTypes')[0];if(!g){g=novo(R,'metadataTypes',{},R.firstChild)}g.appendChild(me.importNode(T(B,'metadataType')[0],true));conta(g,'metadataType');tp=T(g,'metadataType').length}
    let fm=T(me,'futureMetadata').find(x=>x.getAttribute('name')==='XLRICHVALUE');if(!fm){const dep=['cellMetadata','valueMetadata','mdxMetadata','extLst'].map(n=>T(me,n)[0]).find(e=>e?.parentNode===me.documentElement)||null;fm=novo(me.documentElement,'futureMetadata',{name:'XLRICHVALUE',count:0},dep)}
    let vmd=T(me,'valueMetadata')[0];if(!vmd)vmd=novo(me.documentElement,'valueMetadata',{count:0},T(me,'extLst').find(e=>e.parentNode===me.documentElement)||null);
    let s=T(es,'s').findIndex(x=>x.getAttribute('t')==='_localImage'&&T(x,'k').map(k=>k.getAttribute('n')).join()==='_rvRel:LocalImageIdentifier,CalcOrigin');if(s<0){const m=new DOMParser().parseFromString(RVS,'application/xml');es.documentElement.appendChild(es.importNode(T(m,'s')[0],true));conta(es.documentElement,'s');toca(N[3]);s=T(es,'s').length-1}
    return rico={N,RR,tp,fm,vmd,s}}
  const idLivre=(R=rels)=>{let n=1;const U=new Set(R.map(r=>r.getAttribute('Id')));while(U.has('rId'+n))n++;return'rId'+n};let nf=0;
  async function guardaFoto(b){const r=await abreRico(),rr=toca(r.RR),rv=toca(r.N[1]).documentElement;let n;do n=`xl/media/campo${++nf}.jpg`;while(Z.has(n));Z.set(n,await entra(n,b));const i=idLivre(T(rr,'Relationship'));novo(rr.documentElement,'Relationship',{Id:i,Type:RL+'/image',Target:'/'+n});novo(rv,'rel',{'r:id':i});return T(rv,'rel').length-1}
  async function vmDe(img,origem){const r=await abreRico(),d=toca(r.N[2]).documentElement;toca(r.N[0]);const e=novo(d,'rv',{s:r.s});novo(e,'v').textContent=img;novo(e,'v').textContent=origem;conta(d,'rv');const i=T(d,'rv').length-1,x=novo(novo(novo(r.fm,'bk'),'extLst'),'ext',{uri:'{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}'}),v=x.ownerDocument.createElementNS(RD,'xlrd:rvb');v.setAttribute('i',i);x.appendChild(v);conta(r.fm,'bk');novo(novo(r.vmd,'bk'),'rc',{t:r.tp,v:T(r.fm,'bk').length-1});conta(r.vmd,'bk');return T(r.vmd,'bk').length}

  /* ---- o que mudou ---- */
  const muda=[],novos=[];for(const m of o.marcos){const r=LC.get(m.n);if(!r){novos.push(m);continue}let a={};try{a=JSON.parse(CA.txt(r,20))||{}}catch{}const g=marca(m),K=Object.keys(g).filter(k=>(a[k]??(k==='rv'||k==='ini'||k==='fim'?0:''))!==g[k]);if(K.length)muda.push({m,r,a,g,K})}
  const podeNovo=!novos.length||certa(IM,IMPL)&&LP&&CR&&aba('MODELO')&&!novos.some(m=>nomeAba(m.n)===m.n&&abas().some(s=>s.getAttribute('name').toLowerCase()===m.n.toLowerCase())),R={mudou:[],novos:[],manual:[],mantido:[],semProc:[],semCro:[],croEsc:[],faltou:0,semNovo:podeNovo?0:novos.length,fora:[...LC.keys()].filter(n=>!o.marcos.some(m=>m.n===n)&&!(o.outros||[]).includes(n)),nome:o.arquivo.name.replace(/( - atualizada)?( \(\d+\))?\.xls[xm]$/i,x=>' - atualizada'+x.slice(-5).toLowerCase())};
  if(!muda.length&&(!novos.length||!podeNovo))return R;
  const quer=[...muda.map(x=>({n:x.m.n,fa:x.K.includes('a')?x.m.fa:null,fb:x.K.includes('b')?x.m.fb:null,m:x.m})),...(podeNovo?novos.map(m=>({n:m.n,fa:m.fa,fb:m.fb,m})):[])],FT=await fotos(quer,{foto:(q,f)=>o.foto(q.m,f),anda:o.anda}),IMG=new Map(),img=async f=>{if(!IMG.has(f.id))IMG.set(f.id,await guardaFoto(FT.get(f.id)));return IMG.get(f.id)};
  /* croqui: só troca o que o próprio sistema pôs. Imagem ou texto do escritório ficam */
  const linC=n=>CR&&[...CR.L.keys()].find(r=>CR.txt(r,0)===n);
  /* a imagem que está em uma célula, reconhecida pelo conteúdo: o Excel troca o nome do arquivo ao salvar */
  async function crcDe(vm){try{const r=await abreRico(),rc=T(T(r.vmd,'bk')[vm-1],'rc')[0];if(+rc.getAttribute('t')!==r.tp)return null;const i=+T(T(r.fm,'bk')[+rc.getAttribute('v')],'rvb')[0].getAttribute('i'),rv=T(D.get(r.N[2]),'rv')[i];if(+rv.getAttribute('s')!==r.s)return null;const e=T(D.get(r.N[1]),'rel')[+T(rv,'v')[0].textContent],id=e.getAttributeNS(RL,'id')||e.getAttribute('r:id'),al=T(D.get(r.RR),'Relationship').find(x=>x.getAttribute('Id')===id).getAttribute('Target');return Z.get(irmao(r.N[1],al)).c}catch{return null}}
  async function croNosso(n,a){if(!CR)return false;const r=linC(n),x=r&&CR.acha(r,1);if(!x)return true;const v=x.getAttribute('vm');if(v)return a.c!=null&&await crcDe(+v)===a.c;const t=CR.ler(x).trim();return t.startsWith('Croqui:')||!t&&a.c==null}
  async function poeCroqui(m){let r=linC(m.n);const b=m.cc?{id:'croqui:'+m.ck.id}:null;if(!r){const u=Math.max(0,...[...CR.L.keys()].filter(r=>CR.txt(r,0)));r=u+1;CR.poe(r,0,m.n,{s:CR.estilo(u,0)});CR.poe(r,1,null,{s:CR.estilo(u,1)})}
    if(b){CR.poe(r,1,null,{vm:await vmDe(await img(b),5)});const l=CR.L.get(r);l.setAttribute('ht','78');l.setAttribute('customHeight','1')}else CR.poe(r,1,txC(m));await fichaCel(m.n,25,0,'CROQUI!','croqui',b,txC(m))}
  const ganha=[];if(CR){for(const x of muda){if(!x.K.includes('k'))continue;x.cro=await croNosso(x.m.n,x.a)?1:2;if(x.cro===1&&x.m.ck)ganha.push(x.m)}if(podeNovo)ganha.push(...novos.filter(m=>m.ck));R.semCro=await croquis(ganha,o,FT)}
  const LF=new Map();[...FO.L.keys()].forEach(r=>{const n=FO.txt(r,0).toUpperCase();if(n&&!LF.has(n))LF.set(n,r)});const lF=(n,k)=>{n=n.toUpperCase();return LF.get(`${n}_${k}`)??LF.get(n+k)??[...LF].find(([x])=>x.startsWith(`${n}_${k}`)||x.startsWith(n+k))?.[1]};
  const ultF=()=>Math.max(0,...[...FO.L.keys()].filter(r=>FO.txt(r,0))),estF=FO.ult()>0?[FO.estilo(ultF(),0),FO.estilo(ultF(),1),FO.L.get(ultF())]:[];
  async function poeFoto(n,k,f){let r=lF(n,k);if(!r){r=ultF()+1;FO.poe(r,0,`${n}_${k}`,{s:estF[0]});for(const a of['ht','customHeight'])if(estF[2]?.getAttribute(a))FO.L.get(r).setAttribute(a,estF[2].getAttribute(a));LF.set(`${n}_${k}`.toUpperCase(),r)}
    const tem=f&&FT.has(f.id);if(tem)FO.poe(r,1,null,{vm:await vmDe(await img(f),5),s:FO.estilo(r,1)??estF[1]});else FO.poe(r,1,f?'Foto ainda não chegou':'Sem foto',{s:FO.estilo(r,1)??estF[1]});return tem}
  /* a ficha busca a foto na aba FOTOS; se alguém colou uma foto direto na ficha, ela fica */
  async function fichaDe(n){const na=nomeAba(n);for(const s of abas()){const x=s.getAttribute('name');if(x!==n&&x!==na&&!x.startsWith(na.slice(0,28)+'~'))continue;const F=await folhaX(x),c=F?.acha(4,0),fx=c&&T(c,'f')[0]?.textContent||'';if(fx===lit(n)||x===n&&na===n&&!fx.startsWith('"'))return F}return null}
  const livre=n=>{const a=nomeAba(n);let b=a,i=2;while(abas().some(s=>s.getAttribute('name').toLowerCase()===b.toLowerCase()))b=a.slice(0,28)+'~'+i++;return b};
  const fichaFoto=(n,k,f)=>fichaCel(n,23,k==='A'?0:3,'FOTOS!',k,f,f?'Foto ainda não chegou':'Sem foto');
  async function fichaCel(n,r,c,de,k,f,tx){const F=await fichaDe(n);if(!F){R.manual.push(`${n} ${k}`);return}const x=F.acha(r,c),fx=x&&T(x,'f')[0]?.textContent;if(!fx||!fx.includes(de)){if(x)R.manual.push(`${n} ${k}`);return}if(f&&FT.has(f.id))F.poe(r,c,null,{fx,vm:await vmDe(await img(f),4)});else F.poe(r,c,tx,{fx})}
  /* linha do marco na aba Processado. ant: o que o sistema escreveu da última vez */
  function poeProc(m,ant){const r=LP?.get(m.n);if(!r)return'sem';const q=PQ(m),E=[4,5,3].map(c=>PO.txt(r,c)),tem=E[0]!=='',igual=s=>{const v=s.split('|');return E.every((x,i)=>x!==''&&Math.abs(+x-+v[i])<.0006)};
    if(!m.q){if(!tem||!igual(ant))return'';for(let c=1;c<PROC.length;c++)PO.poe(r,c,null);return'coordenada retirada'}
    if(tem&&!igual(selo(m.q))&&!(ant&&igual(ant)))return'fica';
    const eq=tem&&igual(selo(m.q));PROC.forEach((c,i)=>{if(i&&(col(i)!=='M'||q.M))PO.poe(r,i,q[col(i)],{s:PO.estilo(r,i)??PO.estilo(4,i)})});return eq?'processamento conferido':tem?'coordenada nova':'coordenada processada'}
  for(const{m,r,a,g,K,cro}of muda){let fica=0;const D_=[],refez=K.includes('rv')||K.includes('ini');
    const cols=[...new Set(K.flatMap(k=>[...(MUDA[k]||'')]))];cols.forEach(L=>{const c=iCol(L);CA.poe(r,c,CAMPO[c][3](m))});
    if(refez){D_.push('rastreio refeito');const p=LP?.get(m.n);if(p&&PO.txt(p,4)&&!PO.txt(p,13))PO.poe(p,13,(a.rv||0)+1)}
    for(const[k,q,f,t]of[['a','A',m.fa,'foto do marco'],['b','B',m.fb,'foto do rastreio']]){if(!K.includes(k))continue;if(f&&!FT.has(f.id)){R.faltou++;g[k]=a[k]||'';continue}await poeFoto(m.n,q,f);await fichaFoto(m.n,q,f);D_.push(t+(f?' trocada':' retirada'))}
    const pos=K.some(k=>['lado','px','pt'].includes(k)),out=K.some(k=>['mun','eqn','ser','tk','h0','h1','obs','quem','fim'].includes(k));if(pos)D_.push('posição');if(out&&!refez)D_.push('dados do campo');
    if(K.includes('p')){const r1=poeProc(m,a.p||'');if(r1==='fica'){fica=1;R.mantido.push(m.n);g.p=a.p}else if(r1==='sem'){R.semProc.push(m.n);g.p=a.p}else if(r1)D_.push(r1)}
    /* a planilha ficou com outra coordenada: o croqui também fica como está */
    if(a.c!=null)g.c=a.c;if(K.includes('k')){if(fica||!cro||m.cf)g.k=a.k||'';else if(cro===2){if(m.ck)R.croEsc.push(m.n)}else{await poeCroqui(m);delete g.c;if(m.cc)g.c=m.cc;D_.push(m.cc?a.c!=null?'croqui trocado':'croqui':'croqui retirado')}}
    if(D_.length){const t=D_.join(', ');CA.poe(r,19,`${hoje()}: ${t}`);R.mudou.push({n:m.n,t,refez})}if(JSON.stringify(g)!==CA.txt(r,20))CA.poe(r,20,JSON.stringify(g))}

  if(!mudou.size&&(!novos.length||!podeNovo))return R;
  /* ---- marcos novos: linha em cada aba e uma ficha copiada da aba MODELO ---- */
  if(podeNovo)for(const m of novos){const h=cabe(o.cab),base=F=>{const u=F.ult();return{u,r:u+1}};
    for(const[F,C]of[[CA,CAMPO],[PO,PROC],[IM,IMPL]]){const{u,r}=base(F);C.forEach((c,i)=>F.poe(r,i,c[3]?.(m,h),{fx:c[4]?.(r),s:F.estilo(u,i)}));for(const a of['ht','customHeight'])if(F.L.get(u)?.getAttribute(a))F.L.get(r).setAttribute(a,F.L.get(u).getAttribute(a))}
    CA.poe(CA.ult(),19,`${hoje()}: marco novo`,{s:CA.estilo(CA.ult(),19)});for(const k of['A','B']){const f=k==='A'?m.fa:m.fb;if(f&&!FT.has(f.id)){R.faltou++;const r=CA.ult(),g=JSON.parse(CA.txt(r,20));g[k.toLowerCase()]='';CA.poe(r,20,JSON.stringify(g))}await poeFoto(m.n,k,f)}
    const pm=aba('MODELO'),d=new DOMParser().parseFromString(xs.serializeToString(await doc(pm)),'application/xml');let i=1;while(Z.has(`xl/worksheets/ficha4d${i}.xml`)||D.has(`xl/worksheets/ficha4d${i}.xml`))i++;const pn=`xl/worksheets/ficha4d${i}.xml`;
    T(d,'tabColor').forEach(e=>e.remove());T(d,'sheetView').forEach(e=>e.removeAttribute('tabSelected'));['drawing','legacyDrawing','legacyDrawingHF','picture','tableParts'].forEach(n=>T(d,n).forEach(e=>e.remove()));T(d,'pageSetup').forEach(e=>e.removeAttributeNS(RL,'id'));[...d.documentElement.attributes].filter(a=>a.name==='xr:uid').forEach(a=>d.documentElement.removeAttribute(a.name));D.set(pn,d);toca(pn);
    const sm=abas().find(s=>s.getAttribute('name')==='MODELO'),ix=abas().indexOf(sm),rid=idLivre(),nid=Math.max(...abas().map(s=>+s.getAttribute('sheetId')))+1;rels.push(novo(toca(WR).documentElement,'Relationship',{Id:rid,Type:RL+'/worksheet',Target:'/'+pn}));novo(toca(CTS).documentElement,'Override',{PartName:'/'+pn,ContentType:'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml'});const na=livre(m.n);novo(sm.parentNode,'sheet',{name:na,sheetId:nid,'r:id':rid},sm);
    T(wb,'definedName').forEach(e=>{const l=e.getAttribute('localSheetId');if(l!=null&&+l>=ix)e.setAttribute('localSheetId',+l+1)});T(wb,'workbookView').forEach(e=>['activeTab','firstSheet'].forEach(a=>{const l=e.getAttribute(a);if(l!=null&&+l>=ix)e.setAttribute(a,+l+1)}));const dn=T(wb,'definedNames')[0];if(dn)novo(dn,'definedName',{name:'_xlnm.Print_Area',localSheetId:ix},dn.firstChild).textContent=`'${na.replace(/'/g,"''")}'!$A$1:$F$28`;
    const F=await folhaX(na),V=ficha(new Proxy({},{get:()=>0}),h,{...m,soV:1});F.L.forEach((_,r)=>F.C(r).forEach(x=>{const fx=T(x,'f')[0]?.textContent,k=x.getAttribute('r');if(fx)F.poe(r,refDe(x)[0],V[k]??'',{fx:k!=='A4'?fx:na===m.n?fx.replace('"MODELO"',()=>lit(m.n)):lit(m.n)})}));for(const[k,f]of[['A',m.fa],['B',m.fb]])await fichaFoto(m.n,k,f);await poeCroqui(m);R.novos.push(m.n)}

  /* o Excel refaz as contas ao abrir; a lista antiga de fórmulas sai para não brigar com as novas */
  let cp=T(wb,'calcPr')[0];if(!cp){const dep=['oleSize','customWorkbookViews','pivotCaches','fileRecoveryPr','extLst'].map(n=>T(wb,n)[0]).find(e=>e?.parentNode===wb.documentElement)||null;cp=novo(wb.documentElement,'calcPr',{calcId:'191029'},dep)}cp.setAttribute('fullCalcOnLoad','1');toca(WB);
  const cc=porTipo('calcChain');if(cc){Z.delete(alvo(cc));T(ct,'Override').filter(e=>e.getAttribute('PartName')==='/'+alvo(cc)).forEach(e=>e.remove());cc.remove();toca(WR);toca(CTS)}
  for(const n of mudou)Z.set(n,await entra(n,CAB+xs.serializeToString(D.get(n).documentElement)));
  R.blob=fecha([Z.get(CTS),...[...Z.values()].filter(x=>x.n!==CTS)]);return R}
const UFS=Object.fromEntries('AC Acre;AL Alagoas;AP Amapá;AM Amazonas;BA Bahia;CE Ceará;DF Distrito Federal;ES Espírito Santo;GO Goiás;MA Maranhão;MT Mato Grosso;MS Mato Grosso do Sul;MG Minas Gerais;PA Pará;PB Paraíba;PR Paraná;PE Pernambuco;PI Piauí;RJ Rio de Janeiro;RN Rio Grande do Norte;RS Rio Grande do Sul;RO Rondônia;RR Roraima;SC Santa Catarina;SP São Paulo;SE Sergipe;TO Tocantins'.split(';').map(x=>[x.slice(0,2),x.slice(3)]));
window.MARC={UFS,PERTO,LADO,PADRAO,CABE,frase,estradas,ladosPista,ladosMapa,planilha,atualiza};
})();
