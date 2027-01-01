/* Arquivo da coletora: lê JobXML (.jxl) e CSV, entende o código mesmo escrito de outro jeito, monta os bueiros e calcula as medidas.
   Tudo roda no navegador de quem usa. Regra da casa: nenhuma coordenada é descartada. O que não dá para entender vira pergunta. */
{
/* ---------- 1. Lista de códigos: [código, 1 = linha, descrição, cor, camada, como medir] ---------- */
const LIB=[['MG',0,'Marco Geodésico','FF0000','01_APOIO_MG'],['PQ',0,'Piquete','FF6600','01_APOIO_PQ'],['GCP',0,'Ponto de Controle','FF00FF','01_APOIO_GCP'],['EST',0,'Estação de Apoio','CC0000','01_APOIO_EST'],
 ['TN',0,'Terreno Natural','808080','02_MDT_TN'],['CR',1,'Crista de Talude','A0522D','02_MDT_CR'],['PTL',1,'Pé de Talude','C8A165','02_MDT_PTL'],['TV',1,'Talvegue','0099CC','02_MDT_TV'],['RC',1,'Afloramento Rochoso','666666','02_MDT_RC'],
 ['EX',1,'Eixo','FF0000','03_VIARIO_EX'],['BP',1,'Bordo de Pista','222222','03_VIARIO_BP'],['AC',1,'Acostamento','696969','03_VIARIO_AC'],['MF',1,'Meio-Fio','008080','03_VIARIO_MF'],['SJ',1,'Sarjeta','00AEEF','03_VIARIO_SJ'],['CAL',1,'Calçada / Passeio','B8860B','03_VIARIO_CAL'],['PN',0,'Ponte / Cabeceira','8B0000','03_VIARIO_PN'],['PL',0,'Placa de Sinalização','FF4500','03_VIARIO_PL'],
 ['BU',0,'Bueiro','0000FF','04_DREN_BU'],['BUF',0,'Bueiro: fundo','0000FF','04_DREN_BU','No fundo do tubo, na boca'],['BUT',0,'Bueiro: topo','0000FF','04_DREN_BU','Na parte de cima, por dentro do tubo'],['BUO',0,'Bueiro: fundo obstruído','0000FF','04_DREN_BU','Em cima da terra, quando o fundo não aparece'],
 ['BL',0,'Boca de Lobo','0080FF','04_DREN_BL'],['PV',0,'Poço de Visita','00008B','04_DREN_PV'],
 ['GAL',1,'Galeria','1E90FF','04_DREN_GAL'],['GALF',0,'Galeria: fundo','1E90FF','04_DREN_GAL','No piso da galeria, na boca'],['GALT',0,'Galeria: topo','1E90FF','04_DREN_GAL','Embaixo da laje, por dentro'],['GALO',0,'Galeria: fundo obstruído','1E90FF','04_DREN_GAL','Em cima da terra, quando o piso não aparece'],['GALL',0,'Galeria: lateral','1E90FF','04_DREN_GAL','Nas duas paredes, para dar a largura'],
 ['CAN',1,'Canaleta','00CED1','04_DREN_CAN'],['DA',1,'Descida de Água','4169E1','04_DREN_DA'],['NA',0,'Nível de Água','00BFFF','04_DREN_NA'],['FA',0,'Fundo de Água','004C99','04_DREN_FA'],
 ['DV',1,'Divisa','FF00FF','05_CAD_DV'],['CE',1,'Cerca','8B4513','05_CAD_CE'],['MU',1,'Muro','800080','05_CAD_MU'],['PO',0,'Portão / Acesso','C71585','05_CAD_PO'],['ED',1,'Edificação','B22222','05_CAD_ED'],['ARV',0,'Árvore','228B22','05_CAD_ARV'],
 ['PT',0,'Poste','FF8C00','06_ENER_PT'],['PE',0,'Padrão de Energia','DAA520','06_ENER_PE'],['CX',0,'Caixa de Passagem','CD853F','06_ENER_CX'],['LT',0,'Torre / Linha Transmissão','E65100','06_ENER_LT']];
const sem=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,''),DIZ=Object.fromEntries(LIB.map(l=>[l[0],l[2]]));
/* códigos que valem por dois: o tipo e a parte medida */
const COMP={BUF:['BU','f'],BUT:['BU','t'],BUO:['BU','f',1],GALF:['GAL','f'],GALT:['GAL','t'],GALO:['GAL','f',1],GALL:['GAL','l']};
/* LandStar 8 e lista simples, nos mesmos formatos da biblioteca da casa. Sem acento, que é o que as coletoras aceitam */
const ls8=()=>'Name,DrawingType,Describe,SymbolID,SymbolSize,IsColorByLayer,SymbolColor,LayerName1,LayerColor,LineStyle\r\n'+LIB.map(([c,,d,k,l])=>`${c},0,${sem(d).replace(':','')},,15,1,${k},${l},${k},CONTINUOUS\r\n`).join('');
const simples=()=>LIB.map(([c,a,d,,l])=>`${c},${a},${sem(d).replace(':','')},${l}\r\n`).join('');

/* ---------- 2. Entende o código, com folga para o que foi digitado de outro jeito ---------- */
const SIN={EIXO:'EX',BORDO:'BP',BORDA:'BP',BD:'BP',ACOSTAMENTO:'AC',MEIOFIO:'MF',GUIA:'MF',CALCADA:'CAL',PASSEIO:'CAL',PONTE:'PN',CABECEIRA:'PN',PLACA:'PL',SARJETA:'SJ',M:'MG',MARCO:'MG',PIQUETE:'PQ',CONTROLE:'GCP',ESTACAO:'EST',TERRENO:'TN',CRISTA:'CR',TALVEGUE:'TV',ROCHA:'RC',
 BUEIRO:'BU',BUE:'BU',BSTC:'BU',BDTC:'BU',BTTC:'BU',TUBO:'BU',MANILHA:'BU',GALERIA:'GAL',BSCC:'GAL',BDCC:'GAL',BTCC:'GAL',LOBO:'BL',POCO:'PV',CANALETA:'CAN',VALETA:'CAN',DESCIDA:'DA',DIVISA:'DV',CERCA:'CE',MURO:'MU',PORTAO:'PO',PORTEIRA:'PO',ACESSO:'PO',CASA:'ED',EDIFICACAO:'ED',ARVORE:'ARV',POSTE:'PT',PADRAO:'PE',CAIXA:'CX',TORRE:'LT'};
const PARTE={FU:'f',FUNDO:'f',FD:'f',SOLEIRA:'f',TOPO:'t',TP:'t',TO:'t',LATERAL:'l',PAREDE:'l'},LADO={MONTANTE:'m',MONT:'m',ENTRADA:'m',JUSANTE:'j',JUS:'j',SAIDA:'j'};
const FRASE=[[/\bPE\s+(DE\s+)?TALUDE\b/,'PTL'],[/\bCRISTA\s+(DE\s+)?TALUDE\b/,'CR'],[/\bBOCA\s+(DE\s+)?LOBO\b/,'BL'],[/\bMEIO\s+FIO\b/,'MF'],[/\bPOCO\s+(DE\s+)?VISITA\b/,'PV'],[/\bNIVEL\s+(DE\s+|D\s+)?AGUA\b/,'NA'],[/\bFUNDO\s+(DE\s+|D\s+)?AGUA\b/,'FA'],[/\bTERRENO\s+NATURAL\b/,'TN'],[/\bPONTO\s+(DE\s+)?CONTROLE\b/,'GCP'],[/\bMARCO\s+GEODESICO\b/,'MG']],MUDO=/^(D|DN|DIAM|DIAMETRO|DE|DO|BOCA|ALA|X|P|PT\d)$/;
/* uma letra trocada, a mais, a menos ou duas invertidas */
function quase(a,b){
 if(a===b)return true;const d=a.length-b.length;if(d>1||d<-1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(!d)return a.slice(i+1)===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);return d>0?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)}
const acha=(w,S)=>{if(w.length<4)return null;const c=new Set(Object.keys(S).filter(k=>k.length>3&&quase(w,k)).map(k=>S[k]));return c.size===1?[...c][0]:null};
const limpaC=c=>sem(c).toUpperCase().replace(/[ØΦ∅]/g,' ').replace(/[_\-./;:()]+(?!\d)/g,' ').replace(/([A-Z])0(?=[A-Z]|\b)/g,'$1O').replace(/([A-Z])(?=\d)/g,'$1 ').replace(/\s+/g,' ').trim();
/* o mesmo código, sem a medida: é assim que a empresa ensina um código novo uma vez só */
const chave=c=>{const t=limpaC(c),k=t.replace(/\d+([.,]\d+)?\s*(CM|MM|M)?\b/g,' ').replace(/\s+/g,' ').trim();return(k||t).slice(0,30)};
const medida=(v,u)=>{v=+v.replace(',','.');return+(u==='CM'?v/100:u==='MM'?v/1000:u==='M'||v<=5?v:v<=500?v/100:v/1000).toFixed(2)};
const deCod=k=>COMP[k]?{tipo:COMP[k][0],parte:COMP[k][1],obs:!!COMP[k][2]}:DIZ[k]?{tipo:k,parte:'',obs:false}:null;
/* devolve tipo, parte (f fundo, t topo, l lateral), medida, obstruído e certeza: 0 certo, 1 parecido, 2 perguntar */
function le(cod,sabe={}){
 const r={tipo:'',parte:'',diam:0,obs:false,lado:'',cer:0};let t=limpaC(cod),m;if(!t)return{...r,cer:2};
 if((m=t.match(/(\d+(?:[.,]\d+)?)\s*M?\s*X\s*(\d+(?:[.,]\d+)?)\s*(CM|MM|M)?\b/))){r.diam=medida(m[2],m[3]);t=t.replace(m[0],' ')}
 else if((m=t.match(/(?:^|[^\d])(\d+(?:[.,]\d+)?)\s*(CM|MM|M)?(?=\s|$)/))){r.diam=medida(m[1],m[2]);t=t.replace(m[0],' ')}
 const s=deCod(sabe[chave(cod)]);if(s)return{...r,...s,obs:s.obs||r.obs,cer:0};
 for(const[f,c]of FRASE)t=t.replace(f,c);
 for(const w of t.split(/\s+/)){if(!w||/^\d/.test(w))continue;
  if(/^(OBS|ASSOR|SOTER|ENTUP|ENTERR)/.test(w)){r.obs=true;continue}if(LADO[w]){r.lado=LADO[w];continue}
  const d=deCod(w);if(d){if(!r.tipo)r.tipo=d.tipo;r.parte=r.parte||d.parte;r.obs=r.obs||d.obs;continue}
  if(PARTE[w]){r.parte=r.parte||PARTE[w];continue}if(/^[FT]$/.test(w)&&/^(BU|GAL)$/.test(r.tipo)){r.parte=r.parte||w.toLowerCase();continue}if(SIN[w]){r.tipo=r.tipo||SIN[w];continue}if(MUDO.test(w))continue;
  const g=w.match(/^(BU|BUE|BUEIRO|GAL|GALERIA)(F|FU|FUNDO|T|TP|TOPO|OB|OBS)$/);if(g){r.tipo=r.tipo||(g[1][0]==='B'?'BU':'GAL');r.parte=r.parte||(g[2][0]==='T'?'t':'f');r.obs=r.obs||g[2][0]==='O';continue}
  let x=acha(w,PARTE);if(x){r.parte=r.parte||x;r.cer=1;continue}if((x=acha(w,SIN))){r.tipo=r.tipo||x;r.cer=1;continue}r.cer=1}
 if(!r.tipo)r.cer=2;else if(r.obs&&!r.parte)r.parte='f';if(!r.parte&&m&&!m[2]&&/^\d$/.test(m[1]))r.diam=0;return r} // BU1 é o número do bueiro, não o diâmetro
const padrao=r=>!r.tipo?'':/^(BU|GAL)$/.test(r.tipo)?r.tipo+(r.parte==='l'?(r.tipo==='GAL'?'L':''):r.parte==='t'?'T':r.parte==='f'?(r.obs?'O':'F'):''):r.tipo;
const GRUPO={BU:'bu',GAL:'bu',MG:'mar',PQ:'mar',GCP:'mar',EST:'mar'};'TN CR PTL TV RC EX BP AC MF SJ CAL CAN DA NA FA'.split(' ').forEach(k=>GRUPO[k]='sec');
const grupo=r=>!r.tipo?'sem':GRUPO[r.tipo]||'out';

/* ---------- 3. Leitura do arquivo ---------- */
const LIM={jxl:60e6,csv:20e6,pts:20000},num=s=>{s=String(s??'').trim();if(!s)return NaN;const v=s.lastIndexOf(','),p=s.lastIndexOf('.');if(v>=0)s=p>=0&&v>p?s.replace(/\./g,'').replace(',','.'):p>=0?s.replace(/,/g,''):s.replace(',','.');return/^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(s)?+s:NaN};
const utmOk=(N,E)=>N>1e6&&N<1.1e7&&E>1e5&&E<9e5,cabe=(s,n)=>String(s??'').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const erro=t=>Object.assign(new Error(t),{diz:t});
/* filho direto com este nome */
const fi=(e,...K)=>{for(const k of K){let x=e&&e.firstElementChild;while(x&&x.nodeName!==k)x=x.nextElementSibling;e=x}return e},tx=(e,...K)=>fi(e,...K)?.textContent.trim()||'';
function leJXL(t){
 if(/<!DOCTYPE|<!ENTITY/i.test(t))throw erro('O arquivo tem conteúdo que não é de coletora e não foi lido.');
 const d=new DOMParser().parseFromString(t,'application/xml'),J=d.documentElement;if(!J||d.getElementsByTagName('parsererror').length)throw erro('O arquivo está incompleto ou com defeito. Exporte de novo na coletora.');
 if(J.nodeName!=='JOBFile')throw erro('Este XML não é de coletora. Exporte como JobXML (.jxl) ou CSV.');
 const A={fmt:'jxl',mc:null,P:[],K:[],B:[],apag:0,ruins:[],av:[],k:''},cs=fi(J,'Environment','CoordinateSystem'),mc=num(tx(cs,'Projection','CentralLongitude')),fh=parseFloat(tx(J.querySelector('Environment'),'TimeZone','HoursToUTC'));
 if(/Mercator/i.test(tx(cs,'Projection','Type'))&&mc>=-75&&mc<=-33&&(mc+75)%6===0)A.mc=mc;else A.av.push('O arquivo não diz que está em UTM. Confira se as coordenadas caíram no lugar certo.');
 if(/geoid/i.test(tx(cs,'VerticalAdjustment','Type')))A.k='o';
 /* programas que só trazem a coordenada pronta no resumo do fim do arquivo */
 const RD=new Map();let x=fi(J,'Reductions')?.firstElementChild;for(;x;x=x.nextElementSibling)if(x.nodeName==='Point'){const g=fi(x,'Grid');if(g)RD.set(tx(x,'ID')||tx(x,'Name'),g)}
 const ref=new Map(),nota=new Map(),cru=[];
 for(x=fi(J,'FieldBook')?.firstElementChild;x;x=x.nextElementSibling){
  if(x.nodeName==='ReferenceRecord'){ref.set(x.getAttribute('ID'),tx(x,'PointName'));continue}if(x.nodeName!=='PointRecord')continue;
  if(/^true$/i.test(tx(x,'Deleted'))){A.apag++;continue}if(cru.length>=LIM.pts)throw erro(`O arquivo passa de ${LIM.pts.toLocaleString('pt-BR')} pontos. Exporte em partes.`);cru.push(x)}
 if(!cru.length)throw erro('Não encontrei pontos neste arquivo.');
 for(x of cru){const n=cabe(tx(x,'Name'),40)||'?',c=cabe(tx(x,'Code'),60),met=tx(x,'SurveyMethod'),g=fi(x,'ComputedGrid')||fi(x,'Grid')||RD.get(x.getAttribute('ID'))||RD.get(n),w=fi(x,'WGS84');
  let N=num(tx(g,'North')),E=num(tx(g,'East')),z=num(tx(g,'Elevation'));
  if(!utmOk(N,E)&&w&&A.mc!=null&&globalThis.PROC4D){const u=PROC4D.utm(num(tx(w,'Latitude')),num(tx(w,'Longitude')),A.mc);N=u.N;E=u.E;z=num(tx(w,'Height'))}
  const base=/FromBase/i.test(tx(x,'Method'));if(!utmOk(N,E)||!isFinite(z)){if(!base)A.ruins.push(n);continue}
  const no=tx(x,'Notes','Note'),pn=no.match(/\bPN\s+(.{1,40}?)\s*$/);
  if(base){nota.set(n,{nome:n,marco:cabe(pn?.[1],40),N,E,z});continue}if(/KeyedIn/i.test(met)){A.K.push({n,c,N,E,z});continue}
  const q=fi(x,'QualityControl1','StartTime'),sm=num(tx(q,'GPSWeek')),sg=num(tx(q,'Seconds')),ts=x.getAttribute('TimeStamp')||'';
  A.P.push({n,c,N,E,z,t:sm>1000&&sg>=0?Date.UTC(1980,0,6)+(sm*604800+sg-18)*1000:Date.parse(ts+(isFinite(fh)?'Z':''))+(isFinite(fh)?fh*36e5:0)||0,b:ref.get(tx(x,'ReferenceRecordID'))||tx(x,'RTK_Base'),ph:num(tx(x,'Precision','Horizontal')),pv:num(tx(x,'Precision','Vertical')),pos:/PPK|Post|Static/i.test(met)})}
 const np={};A.P.forEach(p=>np[p.b]=(np[p.b]||0)+1);A.B=[...nota.values()].filter(b=>np[b.nome]).map(b=>({...b,np:np[b.nome]}));
 if(!A.P.length)throw erro(A.K.length?'O arquivo só tem pontos digitados, nenhum medido.':'Não encontrei pontos medidos com coordenada neste arquivo.');return A}
function leCSV(t){
 t=t.replace(/^\uFEFF/,'');if(t.includes('\u0000'))throw erro('Este arquivo não é de texto. Exporte como JobXML (.jxl) ou CSV.');
 const L=t.split(/\r\n|\n|\r/).filter(l=>l.trim()),a=L.slice(0,20).join('\n').replace(/"[^"]*"/g,''),n=c=>a.split(c).length-1,sep=n(';')>=L.slice(0,20).length?';':n('\t')>=L.slice(0,20).length?'\t':n(',')>=2*Math.min(20,L.length)?',':' ';
 if(!L.length)throw erro('O arquivo está vazio.');if(L.length>LIM.pts+1)throw erro(`O arquivo passa de ${LIM.pts.toLocaleString('pt-BR')} pontos. Exporte em partes.`);
 const parte=l=>{if(sep===' ')return l.trim().split(/\s+/);if(!l.includes('"'))return l.split(sep).map(s=>s.trim());const o=[];let s='',q=false;for(const c of l)if(c==='"')q=!q;else if(c===sep&&!q){o.push(s.trim());s=''}else s+=c;o.push(s.trim());return o};
 const R=L.map(parte),A={fmt:'csv',mc:null,P:[],K:[],B:[],apag:0,ruins:[],av:[],k:''};let C=null,ini=0;
 const cab=R[0].map(s=>sem(s).toLowerCase().replace(/[^a-z ]/g,' ').trim());
 if(R[0].filter(s=>isFinite(num(s))).length<2){const p=(re,nao)=>cab.findIndex(s=>re.test(s)&&!(nao&&nao.test(s)));ini=1;
  const N=p(/^n$|norte|north|^y$/,/erro|desv|prec/),E=p(/^e$|leste|este|east|^x$/,/erro|desv|prec/);if(N>=0&&E>=0)C={n:Math.max(0,p(/^nome|ponto|name|^id|^pt|^p$/)),N,E,z:p(/cota|elev|altit|altura|height|^z$|^h$/,/ant|erro|desv|prec/),c:p(/cod|desc|tipo|feature/)}}
 if(!C)for(let k=ini;k<Math.min(R.length,ini+10)&&!C;k++)for(let i=0;i<R[k].length-1;i++){const u=num(R[k][i]),v=num(R[k][i+1]),o=utmOk(u,v);if(o||utmOk(v,u)){C={n:i?0:-1,N:o?i:i+1,E:o?i+1:i,z:i+2,c:i>1?1:i+3};break}}
 if(!C)throw erro('Não encontrei Norte e Este em UTM neste CSV. Use uma linha por ponto: nome, Norte, Este, cota, código.');
 /* vírgula dentro do código (“BU TOPO 1,20” sem aspas) abre uma coluna a mais: volta para o código */
 const qt={};if(!ini)R.forEach(l=>qt[l.length]=(qt[l.length]||0)+1);const nc=ini?R[0].length:+Object.keys(qt).sort((a,b)=>qt[b]-qt[a]||a-b)[0],cod=l=>sep===' '?l.slice(C.c,C.c===C.z+1?undefined:C.c+1).join(' '):C.c>=0&&l.length>nc&&l.length<nc+6?l.slice(C.c,C.c+1+l.length-nc).join(','):l[C.c];
 for(const l of R.slice(ini)){const N=num(l[C.N]),E=num(l[C.E]),z=num(l[C.z]),n=cabe(l[C.n],40)||'?';if(!utmOk(N,E)){A.ruins.push(n);continue}A.P.push({n,c:cabe(cod(l),60),N,E,z:isFinite(z)?z:null,t:0,b:'',ph:NaN,pv:NaN})}
 if(!A.P.length)throw erro('Nenhuma linha deste CSV tem Norte e Este em UTM.');
 if(A.P.some(p=>p.z==null)){const s=A.P.filter(p=>p.z==null);A.av.push(`${s.length===1?'1 ponto está':s.length+' pontos estão'} sem cota: a posição vale, a altura não.`)}return A}
async function leArquivo(f){
 const ext=(f.name.match(/\.(\w+)$/)?.[1]||'').toLowerCase();if(!/^(jxl|xml|csv|txt)$/.test(ext))throw erro('Este tipo de arquivo não serve. Exporte da coletora como JobXML (.jxl) ou CSV.');
 if(!f.size)throw erro('O arquivo está vazio.');if(f.size>(/^(jxl|xml)$/.test(ext)?LIM.jxl:LIM.csv))throw erro(`Arquivo grande demais (máximo ${/^(jxl|xml)$/.test(ext)?60:20} MB).`);
 const u=new Uint8Array(await f.arrayBuffer());let t;if(u[0]===0xff&&u[1]===0xfe)t=new TextDecoder('utf-16le').decode(u);else try{t=new TextDecoder('utf-8',{fatal:true}).decode(u)}catch{t=new TextDecoder('windows-1252').decode(u)}
 const A=/^\uFEFF?\s*</.test(t)?leJXL(t):leCSV(t);A.nome=cabe(f.name,90);return A}

/* ---------- 4. Ajuste pela coordenada definitiva do marco em que a base ficou ----------
   M: marcos do serviço com coordenada definitiva {n,N,E,h geométrica,H ortométrica}. k: o que é a cota do arquivo ('h', 'o' ou '') */
const di=(a,b)=>Math.hypot(a.N-b.N,a.E-b.E),meio=L=>{const s=L.filter(isFinite).sort((a,b)=>a-b);return s.length?s[s.length>>1]:NaN};
function corrige(A,M,ch,k){
 const B=A.B.map(b=>{const c=ch(b.marco),perto=(L,d)=>L.map(m=>[di(m,b),m]).filter(x=>x[0]<d).sort((x,y)=>x[0]-y[0])[0]?.[1],kd=c&&A.K.find(x=>ch(x.n)===c)||perto(A.K,3)||null,m=c&&M.find(x=>ch(x.n)===c)||perto(M,3)||null;return{...b,marco:b.marco||m?.n||kd?.n||'',kd,m}}),U=B.filter(b=>b.kd&&b.m);
 U.forEach(b=>{b.d=di(b.m,b.kd);if(b.d>30)b.longe=1});const V=U.filter(b=>!b.longe);
 if(!k&&V.length){const e=V.filter(b=>b.m.H!=null&&b.m.h!=null),h=meio(V.map(b=>Math.abs(b.m.h-b.kd.z))),o=meio(e.map(b=>Math.abs(b.m.H-b.kd.z)));k=!e.length?'':Math.abs(h-o)<.5?'':h<o?'h':'o'}
 V.forEach(b=>{const z=k==='o'?b.m.H:k==='h'?b.m.h:null;b.aj=[b.m.N-b.kd.N,b.m.E-b.kd.E,z==null?0:z-b.kd.z];if(Math.abs(b.aj[2])>30){b.aj[2]=0;b.semZ=1}});
 const J=new Map(V.map(b=>[b.nome,b]));
 return{k,B,P:A.P.map(p=>{const b=J.get(p.b);return b?{...p,N:p.N+b.aj[0],E:p.E+b.aj[1],z:p.z==null?null:p.z+b.aj[2],o:'p'}:{...p,o:p.pos?'p':'r'}})}}

/* ---------- 5. Monta os bueiros: pontos juntos são uma boca, e a boca da frente fecha o bueiro ---------- */
const meioP=L=>({N:L.reduce((a,p)=>a+p.N,0)/L.length,E:L.reduce((a,p)=>a+p.E,0)/L.length});
function grupos(P){ // vizinho a até 2,5 m (galeria, 4 m) entra na mesma boca
 const G=new Map(),pai=P.map((_,i)=>i),r=i=>{while(pai[i]!==i)i=pai[i]=pai[pai[i]];return i};
 P.forEach((p,i)=>{const a=Math.floor(p.N/4),b=Math.floor(p.E/4);for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)for(const j of G.get(`${a+y}|${b+x}`)||[])if(di(p,P[j])<(p.tipo==='GAL'&&P[j].tipo==='GAL'?4:2.5))pai[r(i)]=r(j);const k=`${a}|${b}`,g=G.get(k);if(g){if(g.length<60)g.push(i)}else G.set(k,[i])});
 const S=new Map();P.forEach((p,i)=>{const k=r(i);S.has(k)?S.get(k).push(p):S.set(k,[p])});return[...S.values()]}
/* direção da pista perto de um lugar: pelos pontos de eixo do arquivo; sem eles, pelo trecho do serviço */
function retas(EX,T){const M=new Map();return c=>{const k=`${Math.round(c.N/8)}|${Math.round(c.E/8)}`;if(M.has(k))return M.get(k);let r=null;
  const V=EX.filter(p=>Math.abs(p.N-c.N)<80&&Math.abs(p.E-c.E)<80).map(p=>[di(p,c),p]).sort((a,b)=>a[0]-b[0]),a=V[0]?.[1],b=a&&V.find(v=>di(v[1],a)>=5)?.[1];if(a&&b)r={N:a.N,E:a.E,az:Math.atan2(b.E-a.E,b.N-a.N)};
  else{let m=60;for(const l of T)for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],dN=q.N-p.N,dE=q.E-p.E,L=dN*dN+dE*dE;if(!L)continue;const t=Math.max(0,Math.min(1,((c.N-p.N)*dN+(c.E-p.E)*dE)/L)),d=Math.hypot(c.N-p.N-t*dN,c.E-p.E-t*dE);if(d<m){m=d;r={N:p.N,E:p.E,az:Math.atan2(dE,dN)}}}}
  M.set(k,r);return r}}
const ladoDe=(r,p)=>(p.E-r.E)*Math.cos(r.az)-(p.N-r.N)*Math.sin(r.az);
/* fundo com o seu topo. Sem fundo ou topo no código, dois pontos um em cima do outro: o de baixo é o fundo */
function linhas(b){
 const F=b.filter(p=>p.parte==='f'),T=b.filter(p=>p.parte==='t'),S=b.filter(p=>!p.parte);
 for(const p of[...S].sort((x,y)=>(x.z??0)-(y.z??0))){if(p.parte)continue;const v=(L,s)=>L.filter(q=>q!==p&&di(p,q)<.8&&(q.z-p.z)*s>.2&&(q.z-p.z)*s<4).sort((x,y)=>di(p,x)-di(p,y))[0];let q;
  if((q=v(F,-1))&&!T.some(t=>di(t,q)<.8)){p.parte='t';p.sup=1;T.push(p)}else if((q=v(T,1))&&!F.some(f=>di(f,q)<.8)){p.parte='f';p.sup=1;F.push(p)}
  else if((q=v(S.filter(s=>!s.parte),1))){p.parte='f';q.parte='t';p.sup=q.sup=1;F.push(p);T.push(q)}}
 const C=[];F.forEach(f=>T.forEach(t=>{const d=di(f,t);if(d<(f.tipo==='GAL'?3:1.6)&&t.z>f.z)C.push([d,f,t])}));C.sort((x,y)=>x[0]-y[0]);
 const u=new Set(),R=[];C.forEach(([,f,t])=>{if(u.has(f)||u.has(t))return;u.add(f);u.add(t);R.push({f,t})});F.forEach(f=>u.has(f)||R.push({f}));T.forEach(t=>u.has(t)||R.push({t}));return R}
function monta(P,T){
 const Q=P.filter(p=>p.g==='bu'),reta=retas(P.filter(p=>p.tipo==='EX'),T||[]),M=grupos(Q).map(b=>({P:b,c:meioP(b),t:b.reduce((a,p)=>Math.max(a,p.t||0),0),tipo:b.filter(p=>p.tipo==='GAL').length*2>b.length?'GAL':'BU'}));
 const G=new Map(),C=[];M.forEach((m,i)=>{const a=Math.floor(m.c.N/45),b=Math.floor(m.c.E/45);for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)for(const j of G.get(`${a+y}|${b+x}`)||[]){const o=M[j],d=di(m.c,o.c);if(d>45)continue;const r=reta(meioP([m.c,o.c])),cz=r?ladoDe(r,m.c)*ladoDe(r,o.c)<0:null;C.push({i,j,d,cz,r,k:d+(cz===false?60:0)+(m.tipo!==o.tipo?30:0)+(m.t&&o.t?Math.min(8,Math.abs(m.t-o.t)/6e5):0)})}const k=`${a}|${b}`,g=G.get(k);if(g){if(g.length<80)g.push(i)}else G.set(k,[i])});
 C.sort((x,y)=>x.k-y.k);const u=new Set(),B=[];
 C.forEach(c=>{if(u.has(c.i)||u.has(c.j))return;u.add(c.i);u.add(c.j);B.push({m:[M[c.j],M[c.i]],az:c.r?c.r.az:null,olha:c.cz===false?'As duas bocas estão do mesmo lado da pista':''})});
 M.forEach((m,i)=>u.has(i)||B.push({m:[m],az:reta(m.c)?.az??null,olha:''}));
 B.forEach(b=>{b.tipo=b.m[0].tipo;b.m.forEach(m=>{m.L=linhas(m.P);const r=b.az;if(m.L.length>1){const d=b.m[1]?Math.atan2(b.m[1].c.E-b.m[0].c.E,b.m[1].c.N-b.m[0].c.N):(r??0)+Math.PI/2,k=l=>{const p=l.f||l.t;return(p.E-m.c.E)*Math.cos(d)-(p.N-m.c.N)*Math.sin(d)};m.L.sort((x,y)=>k(x)-k(y))}});b.c=b.m[1]?meioP([b.m[0].c,b.m[1].c]):b.m[0].c;
  b.P=b.m.flatMap((m,k)=>m.P.map(p=>{const i=m.L.findIndex(l=>l.f===p||l.t===p);return[p.n,p.parte||'',+p.N.toFixed(3),+p.E.toFixed(3),p.z==null?null:+p.z.toFixed(3),k,i<0?0:i,p.obs?1:0,p.diam||0,p.a||0]}));
  b.o=b.m.every(m=>m.P.every(p=>p.o==='p'))?'p':'r';b.cer=b.m.some(m=>m.P.some(p=>p.cer||p.sup));const s=b.m.map(m=>m.P.find(p=>p.lado)?.lado||'');b.mc=s[0]==='m'||s[1]==='j'?0:s[0]==='j'||s[1]==='m'?1:null});
 return B.sort((x,y)=>Math.min(...x.m.map(m=>m.P[0].i))-Math.min(...y.m.map(m=>m.P[0].i)))}

/* eixo e bordos da pista em cima do bueiro: de cada um, o ponto medido mais perto da linha entre as bocas, até 4 m. Guardado como [nome, E ou B, N, E, cota, boca] */
const naPista=P=>P.filter(p=>(p.tipo==='EX'||p.tipo==='BP')&&p.z!=null);
function pista(b,P){if(!b.m[1])return[];const A=b.m[0].c,dN=b.m[1].c.N-A.N,dE=b.m[1].c.E-A.E,L=Math.hypot(dN,dE);if(L<2)return[];
 const C=[];P.forEach(p=>{const n=p.N-A.N,e=p.E-A.E;if(Math.abs(n)>99||Math.abs(e)>99)return;const a=(n*dN+e*dE)/L,f=Math.abs(n*dE-e*dN)/L;if(f<=4&&a>-1&&a<L+1)C.push({p,a,f})});C.sort((x,y)=>x.f-y.f);
 const ex=C.find(c=>c.p.tipo==='EX'),m=ex?ex.a:L/2;return[[ex,'E',-1],[C.find(c=>c.p.tipo==='BP'&&c.a<m),'B',0],[C.find(c=>c.p.tipo==='BP'&&c.a>m),'B',1]].filter(x=>x[0]).map(([c,t,k])=>[c.p.n,t,arr(c.p.N),arr(c.p.E),arr(c.p.z),k])}

/* ---------- 6. Liga cada bueiro do arquivo ao bueiro registrado no app, pela posição das fotos ---------- */
function encaixa(b,x){
 const f=r=>(x.fs||[]).find(f=>f.r===r&&f.E!=null),fa=f('a'),fb=f('b'),[A,B]=b.m.map(m=>m.c),X=x.E==null?null:{N:x.N,E:x.E};let d=Infinity,a=null,duv=0;
 if(fa&&fb&&B){const u=(di(A,fa)+di(B,fb))/2,v=(di(A,fb)+di(B,fa))/2;d=Math.min(u,v);a=u<=v?0:1;duv=Math.abs(u-v)<3}
 else if(fa||fb){const q=[];[[fa,0],[fb,1]].forEach(([g,k])=>g&&[A,B].forEach((m,i)=>m&&q.push([di(m,g),k?1-i:i])));q.sort((p,r)=>p[0]-r[0]);d=q[0][0];a=q[0][1];duv=!!q[1]&&q[1][1]!==a&&q[1][0]-d<3}
 if(X)d=Math.min(d,a==null?Math.min(...[A,B,b.c].filter(Boolean).map(m=>di(m,X))):d);
 /* nome do ponto que a equipe pôs em cada foto: liga o bueiro e diz qual boca é qual */
 const nl=['a','b'].map(k=>String(x.vis?.[k]?.pt||'').trim().toUpperCase()),on=nl.map(q=>q?b.m.findIndex(m=>m.P.some(p=>String(p.n).toUpperCase()===q)):-1);if(B&&(on[0]>=0||on[1]>=0)&&on[0]!==on[1]&&d<80){a=on[0]>=0?on[0]:1-on[1];duv=0}
 const nums=new Set(b.P.map(p=>String(p[0]).toUpperCase())),pc=(String(x.pc||'').trim()||nl.filter(Boolean).join(' ')).toUpperCase(),fx=pc.match(/^\s*(\d+)\s*(?:-|A|ATE)\s*(\d+)\s*$/),pcOk=pc&&(nums.has(pc.trim())||pc.split(/[\s,;/]+/).some(k=>k&&nums.has(k))||fx&&[...nums].some(n=>+n>=+fx[1]&&+n<=+fx[2]));
 const h=b.m[0].t&&x.t?Math.abs(b.m[0].t-x.t)/36e5:0;return{d,a,duv,pc:!!pcOk,k:d+Math.min(4,h*.3)-(pcOk&&d<80?100:0)}}
function liga(B,X){
 const C=[];B.forEach((b,i)=>{b.x=null;X.forEach((x,j)=>{if(x.E!=null&&Math.abs(x.E-b.c.E)+Math.abs(x.N-b.c.N)>300)return;const e=encaixa(b,x);if(e.k<=40)C.push({i,j,...e})})});C.sort((p,q)=>p.k-q.k);
 const ub=new Set(),ux=new Set();C.forEach(c=>{if(ub.has(c.i)||ux.has(c.j))return;ub.add(c.i);ux.add(c.j);poe(B[c.i],X[c.j],c);if(!c.pc&&C.some(q=>q!==c&&(q.i===c.i||q.j===c.j)&&q.k<c.k+8))B[c.i].perto=1});return B}
function poe(b,x,e){b.x=x;b.perto=0;if(!x){b.d=b.a=null;b.duv=0;return}e=e||encaixa(b,x);Object.assign(b,{d:e.d,a:e.a,duv:e.duv})}

/* ---------- 7. Medidas. r = o que ficou guardado, x = bueiro do app (pode faltar), T = trecho do serviço ---------- */
const COM=[.3,.4,.5,.6,.8,1,1.2,1.5,2],ESC=[0,15,30,45,60],v2=v=>v.toFixed(2).replace('.',','),arr=(v,c=3)=>+v.toFixed(c),PER=Math.PI/180;
function mede(r,x,T){
 const gal=x?x.tip==='Galeria':r.g===1,S=[0,1].map(k=>{const P=r.P.filter(p=>p[5]===k);if(!P.length)return null;const n=Math.max(...P.map(p=>p[6]))+1,L=[];for(let i=0;i<n;i++){const q=P.filter(p=>p[6]===i),f=q.find(p=>p[1]==='f'),t=q.find(p=>p[1]==='t');if(f||t)L.push({f,t})}const c=L.length?L.map(l=>l.f||l.t):P;return{P,L,N:c.reduce((a,p)=>a+p[2],0)/c.length,E:c.reduce((a,p)=>a+p[3],0)/c.length}});
 const dApp=x?num(gal?x.alt:x.dia==='Outro'?x.diaO:x.dia):NaN,cod=r.P.map(p=>p[8]).filter(Boolean),dCod=cod.length?meio(cod):NaN,todas=S.flatMap(s=>s?s.L:[]),md=todas.filter(l=>l.f&&l.t&&l.f[4]!=null&&l.t[4]!=null).map(l=>l.t[4]-l.f[4]),livre=todas.filter(l=>l.f&&l.t&&!l.f[7]&&l.f[4]!=null&&l.t[4]!=null).map(l=>l.t[4]-l.f[4]),dm=meio(livre),perto=COM.find(c=>Math.abs(c-dm)<=.06);
 const D=dApp>0?dApp:dCod>0?dCod:!gal&&perto||NaN,o={gal,D:isFinite(D)?D:null,dOr:dApp>0?'app':dCod>0?'cod':isFinite(D)?'med':'',dm:isFinite(dm)?arr(dm,2):null,av:[],lin:Math.max(0,...S.map(s=>s?s.L.length:0))},av=(t,g='p-wa')=>o.av.push([t,g]);
 const marcado=x?.vis&&['a','b'].some(k=>['as1','as2','as3','so','ob'].some(p=>x.vis[k]?.pr?.[p]));
 S.forEach(s=>{if(!s)return;s.L=s.L.map(({f,t})=>{const l={nf:f?.[0]||'',nt:t?.[0]||'',f:f?f[4]:null,t:t?t[4]:null,ob:f?f[7]:0,c:null,as:0};if(l.t!=null&&D>0){l.c=arr(l.t-D);if(l.f!=null&&l.f-l.c>.05)l.as=Math.min(1,(l.f-l.c)/D)}l.ct=l.ob||l.as?l.c:l.f??l.c;return l});const c=s.L.map(l=>l.ct).filter(v=>v!=null);s.cota=c.length?arr(c.reduce((a,v)=>a+v,0)/c.length):null});
 /* qual lado é montante: o app diz; sem o app, o código; sem os dois, o fundo mais alto */
 const l1=x?.vis?.l1,pelaCota=()=>S[0]&&S[1]&&S[0].cota!=null&&S[1].cota!=null?(S[0].cota>=S[1].cota?0:1):0;let m=l1&&r.a!=null&&!r.duv?(l1==='mon'?r.a:1-r.a):r.mc!=null?r.mc:null;if(m==null){m=pelaCota();o.porCota=1;if(l1&&r.duv)av('Lados definidos pela cota do fundo')}
 o.im=m;o.mon=S[m];o.jus=S[1-m];o.N=o.mon&&o.jus?(o.mon.N+o.jus.N)/2:(o.mon||o.jus).N;o.E=o.mon&&o.jus?(o.mon.E+o.jus.E)/2:(o.mon||o.jus).E;
 if(o.mon&&o.jus){o.L=Math.hypot(o.mon.N-o.jus.N,o.mon.E-o.jus.E);if(o.mon.cota!=null&&o.jus.cota!=null&&o.L>1){o.i=(o.mon.cota-o.jus.cota)/o.L*100;if(!o.porCota&&o.mon.cota-o.jus.cota<-.03)av('O fundo da jusante está mais alto que o da montante')}
  const az=r.az??(T?retas([],T)({N:o.N,E:o.E})?.az??null:null);o.az=az;if(az!=null){let g=Math.abs((Math.atan2(o.jus.E-o.mon.E,o.jus.N-o.mon.N)-az)*180/Math.PI)%180;g=Math.abs(g-90);o.escM=g;if(g>67.5)o.lon=1;else o.esc=ESC.reduce((a,b)=>Math.abs(b-g)<Math.abs(a-g)?b:a)}}
 else av(`Só a boca de ${o.mon?l1||r.mc!=null?'montante':'um lado':'jusante'} foi medida`);
 /* cota do eixo e dos bordos, e a altura de aterro sobre o topo do tubo */
 const pv=(t,k)=>r.v?.find(p=>p[1]===t&&p[5]===k)||null,tp=S.map(s=>s?mdL(s,'t')??(s.cota!=null&&D>0?s.cota+D:null):null);o.ve=pv('E',-1);o.vb=[pv('B',m),pv('B',1-m)];o.tp=[tp[m],tp[1-m]];
 /* topo do tubo embaixo do eixo: entre o topo dos dois lados, na proporção da distância */
 const fE=o.ve&&o.L>1?((o.ve[3]-o.mon.E)*(o.jus.E-o.mon.E)+(o.ve[2]-o.mon.N)*(o.jus.N-o.mon.N))/o.L**2:null,te=o.te=fE!=null&&o.tp.every(v=>v!=null)?o.tp[0]+(o.tp[1]-o.tp[0])*fE:null;
 if([[o.ve,te],[o.vb[0],tp[m]],[o.vb[1],tp[1-m]]].some(([p,t])=>p&&t!=null&&p[4]<t))av('A pista está mais baixa que o topo do bueiro: confira as cotas');
 if(!todas.length)av('Sem fundo e sem topo: vale só a posição');else if(!md.length)av(todas.some(l=>l.t)?'Sem o fundo medido':todas.some(l=>l.f?.[7])?'Obstruído e sem o topo: o fundo verdadeiro não foi medido':'Sem o topo medido: não dá para conferir o diâmetro');
 if(md.length&&D>0){const lados=S.filter(s=>s?.L.some(l=>l.f!=null&&l.t!=null)).length,men=livre.length&&perto&&perto<D-.05&&livre.every(v=>v<=perto+.06);
  if(livre.some(v=>v>D+.06))av(`Mede ${v2(Math.max(...livre))} m, mais que ${gal?'a altura':'o diâmetro'} ${o.dOr==='app'?'do app':'do código'} (${v2(D)})`);
  else if(men&&lados>1&&!marcado)av(`${o.dOr==='app'?'O app':'O código'} diz ${v2(D)} e a medida dá ${v2(perto)} nos dois lados`);
  if(o.dOr==='app'&&dCod>0&&Math.abs(dCod-D)>.05)av(`O código da coletora diz ${v2(dCod)}`)}
 const nl={Simples:1,Duplo:2,Triplo:3}[x?.lin];if(nl&&o.lin&&nl!==o.lin&&todas.length)av(`No app é ${x.lin.toLowerCase()}, e no arquivo ${o.lin===1?'há 1 linha':`há ${o.lin} linhas`}`);
 o.ob=todas.length>0&&S.some(s=>s?.L.some(l=>l.ob));o.as=Math.max(0,...S.flatMap(s=>s?s.L.map(l=>l.as):[]));return o}
/* pontos do relatório: os de cada boca (fundo e topo por linha), o bordo de cada lado e o eixo */
function pontos(r,x,T){const m=mede(r,x,T),c=m.gal?'GAL':'BU',o=p=>({n:p[0],c:c+(p[1]==='l'?(m.gal?'L':''):p[1]==='t'?'T':p[1]==='f'?(p[7]?'O':'F'):''),N:p[2],E:p[3],z:p[4],q:p[1],ob:p[7]}),v=p=>p&&{n:p[0],c:p[1]==='E'?'EX':'BP',N:p[2],E:p[3],z:p[4]},
  l=(s,b)=>{if(!s)return null;const P=s.P.map(o),f=(q,n)=>n&&P.find(p=>p.q===q&&p.n===n)||null;return{P,L:s.L.map(l=>({f:f('f',l.nf),t:f('t',l.nt)})),b:v(b)}},um=!(m.mon&&m.jus)&&!x?.vis?.l1&&r.mc==null;
 return{m:l(um?m.mon||m.jus:m.mon,um?null:m.vb[0]),j:um?null:l(m.jus,m.vb[1]),e:v(m.ve),um,az:m.az??null}}
/* lado da montante no sentido do trecho, e o giro do bueiro em relação à pista (0 = atravessa reto) */
function cruza(M,J,az,T){const t=T?.length?retas([],T)({N:(M.N+J.N)/2,E:(M.E+J.E)/2}):null,a=az??t?.az,dN=J.N-M.N,dE=J.E-M.E;if(a==null||Math.hypot(dN,dE)<1)return null;
 const s=t?dN*Math.sin(t.az)-dE*Math.cos(t.az):0;return{lm:!t||Math.abs(s)<1?'':s>0?'Direito':'Esquerdo',ang:Math.atan((dN*Math.cos(a)+dE*Math.sin(a))/(dE*Math.cos(a)-dN*Math.sin(a)||1e-9))/PER}}
/* o que vai para a ficha do relatório: uma linha por boca, com a média das linhas quando há mais de uma. alt = o ortométrica, h geométrica */
const mdL=(s,k)=>{const v=s.L.map(l=>l[k]).filter(v=>v!=null);return v.length?arr(v.reduce((a,b)=>a+b,0)/v.length):null};
function resumo(r,x,T,alt){const m=mede(r,x,T),l=s=>s?{E:arr(s.E),N:arr(s.N),t:mdL(s,'t'),f:mdL(s,'f'),c:s.cota}:null;return{o:r.o,h:alt||'',mon:l(m.mon),jus:l(m.jus),i:m.i==null?null:arr(m.i,2),esc:m.lon?null:m.esc??null,lon:m.lon?1:0,D:m.D,lin:m.lin,gal:m.gal,E:arr(m.E),N:arr(m.N),...(m.mon&&m.jus||x?.vis?.l1||r.mc!=null?{}:{um:1,mon:l(m.mon||m.jus),jus:null})}}
/* item do app com a medida da coletora; x vazio = bueiro medido sem registro no app, com o nome n */
const LINS=['Simples','Duplo','Triplo','Quádruplo'];
function item(x,r,T,alt,n){if(!r)return x;const k=resumo(r,x,T,alt),y=x||{id:n,cat:'bu',tip:k.gal?'Galeria':'Bueiro tubular',tipo:k.gal?'Galeria':'Bueiro tubular',est:'Medido na coletora, sem registro no aplicativo',fs:[],fotos:[],obs:''},tub=y.tipo==='Bueiro tubular',z={...y,rk:k,E:k.E,N:k.N,la:null,lo:null};
 if(!z.lin&&LINS[k.lin-1])z.lin=LINS[k.lin-1];if(k.D){if(tub&&!(num(z.dia==='Outro'?z.diaO:z.dia)>0))z.dia=String(k.D);else if(!tub&&!(num(z.alt)>0))z.alt=String(k.D)}if(!z.pc)z.pc=[...new Set(r.P.map(p=>p[0]))].slice(0,8).join(', ');return z}
globalThis.COLET4D={LIB,DIZ,ls8,simples,le,chave,padrao,grupo,leArquivo,leJXL,leCSV,corrige,monta,naPista,pista,liga,poe,mede,pontos,cruza,item,di,sem,LIM};
}
