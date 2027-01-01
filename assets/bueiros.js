/* Relatório de bueiros em Excel, em dois modelos: 1 = ficha de cadastro, 2 = relatório fotográfico.
   Tudo sai por fórmula: o nome do ponto (aba Bueiros) busca a coordenada e a cota (aba Pontos), e o nome do órgão (aba Dados) busca a logo (aba Logos).
   Carregado pelo Gerenciador só na hora de baixar. Listas e regras da vistoria: assets/vistoria.js. Pontos da coletora: assets/coletora.js. */
(()=>{
const V=window.VIS,CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',RL='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='http://schemas.openxmlformats.org/package/2006/relationships',CT='application/vnd.openxmlformats-officedocument.';
const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>{let s='';for(i++;i;i=(i-1)/26|0)s=String.fromCharCode(65+(i-1)%26)+s;return s};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)&&n>0?n:null},br=(v,d)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}),eN=v=>typeof v==='number'&&isFinite(v);
/* fórmula com o valor já calculado: o arquivo abre certo até no modo protegido, que não recalcula */
const q=(f,v)=>({f,v});

/* ---------- 1. Livro: estilos, células, fotos presas na célula e logos dentro da célula ---------- */
function livro(){
  const P=[],J=new Map(),XF=[],FO=[],FI=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],BO=[],NF=[],FS=[],RV=[],LM=[],FM=[],id=(L,x)=>{const i=L.indexOf(x);return i<0?L.push(x)-1:i};
  const st=(o={})=>{const s={n:'Arial',z:9,b:0,i:0,c:'000000',f:'',h:'left',v:'center',w:0,bd:'',fm:'',ind:0,bc:'000000',...o};s.bd=[...new Set(s.bd)].sort().join('');const k=JSON.stringify(s);if(J.has(k))return J.get(k);
    const la=(a,t)=>s.bd.includes(a)?`<${t} style="thin"><color rgb="FF${s.bc}"/></${t}>`:`<${t}/>`,fo=id(FO,`<font>${s.b?'<b/>':''}${s.i?'<i/>':''}<sz val="${s.z}"/><color rgb="FF${s.c}"/><name val="${s.n}"/><family val="2"/></font>`),fi=s.f?id(FI,`<fill><patternFill patternType="solid"><fgColor rgb="FF${s.f}"/><bgColor indexed="64"/></patternFill></fill>`):0,bo=id(BO,`<border>${la('l','left')}${la('r','right')}${la('t','top')}${la('b','bottom')}<diagonal/></border>`);
    const e=XF.push(`<xf numFmtId="${!s.fm?0:s.fm==='@'?49:164+id(NF,s.fm)}" fontId="${fo}" fillId="${fi}" borderId="${bo}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${s.h}" vertical="${s.v}"${s.w?' wrapText="1"':''}${s.ind?` indent="${s.ind}"`:''}/></xf>`)-1;P.push(s);J.set(k,e);return e};
  st({z:10});
  /* logo m dentro da célula. 5 = posta pela pessoa, 4 = trazida por fórmula */
  const rico=(m,k)=>{let i=LM.indexOf(m);if(i<0)i=LM.push(m)-1;const j=RV.findIndex(r=>r[0]===i&&r[1]===k);return j<0?RV.push([i,k]):j+1};
  const folha=(nome,W,o={})=>{
    const C=[],H=[],M=[],D=[],DV=[],CF=[],HL=[],px=c=>Math.round(W[c]*7),hx=r=>Math.round((H[r]??15)*96/72);
    const un=(r,c,w,v,s,{h=1,vm=0}={})=>{for(let i=0;i<h;i++)for(let j=0;j<w;j++)(C[r+i]||(C[r+i]=[]))[c+j]={s};const x=C[r][c];if(v&&typeof v==='object'){x.f=v.f;x.v=v.v}else x.v=v;if(vm)x.vm=vm;if(w*h>1)M.push(`${col(c)}${r}:${col(c+w-1)}${r+h-1}`)};
    const area=(r,c,w,h)=>[W.slice(c,c+w).reduce((a,_,j)=>a+px(c+j),0),Array.from({length:h},(_,i)=>hx(r+i)).reduce((a,b)=>a+b,0)];
    const ponto=(x,y,c,r)=>{while(c<W.length-1&&x>=px(c)-.01){x-=px(c);c++}while(y>=hx(r)){y-=hx(r);r++}return[c,Math.round(Math.min(Math.max(0,x),px(c)-.5)*9525),r-1,Math.round(y*9525)]};
    const poe=(d,x,y,w,h,c,r)=>D.push({...d,w,h,a:ponto(x,y,c,r),b:ponto(x+w,y+h,c,r)});
    /* inteira, no meio da célula e presa às quatro bordas: muda de tamanho junto com ela */
    const foto=(r,c,w,h,m,txt)=>{const[A,B]=area(r,c,w,h),k=Math.min((A-8)/m.w,(B-8)/m.h);poe({img:m,txt},(A-m.w*k)/2,(B-m.h*k)/2,m.w*k,m.h*k,c,r)};
    const forma=(r,c,w,h,d,x,y,a,b)=>{const[A,B]=area(r,c,w,h);poe(d,A*x,B*y,A*a,B*b,c,r)};
    /* contorno de um bloco, sem mexer no que já está nas células */
    const moldura=(r1,c1,r2,c2)=>{for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++){const l=(c===c1?'l':'')+(c===c2?'r':'')+(r===r1?'t':'')+(r===r2?'b':'');if(!l)continue;const L=C[r]||(C[r]=[]),x=L[c]||(L[c]={s:st()});x.s=st({...P[x.s],bd:P[x.s].bd+l})}};
    const cel=(a,x)=>{const k=`r="${a}" s="${x.s}"`,f=x.f?`<f>${X(x.f)}</f>`:'',v=x.v;if(x.vm)return`<c ${k} t="e" vm="${x.vm}">${f}<v>#VALUE!</v></c>`;if(eN(v))return`<c ${k}>${f}<v>${v}</v></c>`;if(f)return`<c ${k} t="str">${f}<v>${X(v??'')}</v></c>`;return v==null||v===''?`<c ${k}/>`:`<c ${k} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`};
    const xml=()=>{const R=[];for(let r=1,n=Math.max(C.length,H.length);r<n;r++){const L=C[r],h=H[r];if(!L&&h==null)continue;R.push(`<row r="${r}"${h!=null?` ht="${h}" customHeight="1"`:''}>${L?L.map((x,c)=>x?cel(col(c)+r,x):'').join(''):''}</row>`)}
      return`${CAB}<worksheet xmlns="${NS}" xmlns:r="${RL}"><sheetPr>${o.cor?`<tabColor rgb="FF${o.cor}"/>`:''}<pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0"${FS[0]===F?' tabSelected="1"':''} workbookViewId="0">${o.vista||''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"${o.some?.has(i)?' hidden="1"':''}/>`).join('')}</cols><sheetData>${R.join('')}</sheetData>${M.length?`<mergeCells count="${M.length}">${M.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${CF.map(([a,L],i)=>`<conditionalFormatting sqref="${a}">${L.map(([t,k,op='equal'],j)=>`<cfRule type="cellIs" dxfId="${k}" priority="${i*9+j+1}" operator="${op}"><formula>"${X(t)}"</formula></cfRule>`).join('')}</conditionalFormatting>`).join('')}${DV.length?`<dataValidations count="${DV.length}">${DV.map(([a,f,e])=>`<dataValidation type="list" allowBlank="1"${e?' showErrorMessage="1" errorTitle="Opção fora da lista" error="Escolha uma das opções da lista."':''} sqref="${a}"><formula1>${X(f)}</formula1></dataValidation>`).join('')}</dataValidations>`:''}${HL.length?`<hyperlinks>${HL.map(([a,l,t])=>`<hyperlink ref="${a}" location="${X(l)}" tooltip="${X(t)}"/>`).join('')}</hyperlinks>`:''}<printOptions horizontalCentered="1"/><pageMargins left="0.35" right="0.35" top="0.35" bottom="0.35" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="${o.pag||'portrait'}" fitToWidth="${o.larg??1}" fitToHeight="${o.alto??1}"/>${D.length?'<drawing r:id="rId1"/>':''}</worksheet>`};
    const desenho=im=>`${CAB}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${RL}">${D.map((d,k)=>{const p=(t,z)=>`<xdr:${t}><xdr:col>${z[0]}</xdr:col><xdr:colOff>${z[1]}</xdr:colOff><xdr:row>${z[2]}</xdr:row><xdr:rowOff>${z[3]}</xdr:rowOff></xdr:${t}>`,w=Math.round(d.w*9525),h=Math.round(d.h*9525),tr=`<a:xfrm><a:off x="0" y="0"/><a:ext cx="${w}" cy="${h}"/></a:xfrm>`;
      const geo=d.pol?`<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="1000" h="1000">${d.pol.map(([x,y],i)=>`<a:${i?'lnTo':'moveTo'}><a:pt x="${Math.round(x*1000)}" y="${Math.round(y*1000)}"/></a:${i?'lnTo':'moveTo'}>`).join('')}<a:close/></a:path></a:pathLst></a:custGeom>`:`<a:prstGeom prst="${d.geo||'rect'}"><a:avLst/></a:prstGeom>`;
      return`<xdr:twoCellAnchor editAs="twoCell">${p('from',d.a)}${p('to',d.b)}${d.img?`<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${k+2}" name="Foto ${k+1}" descr="${X(d.txt)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="${im(d.img)}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr>${tr}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>`:`<xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="${k+2}" name="${X(d.nome)}"/><xdr:cNvSpPr/></xdr:nvSpPr><xdr:spPr>${tr}${geo}<a:solidFill><a:srgbClr val="${d.cor}"/></a:solidFill><a:ln w="9525"><a:solidFill><a:srgbClr val="${d.lin||d.cor}"/></a:solidFill></a:ln></xdr:spPr></xdr:sp>`}<xdr:clientData/></xdr:twoCellAnchor>`}).join('')}</xdr:wsDr>`;
    const F={nome,H,D,un,foto,forma,moldura,xml,desenho,lista:(a,f,e=1)=>DV.push([a,f,e]),cond:(a,L)=>CF.push([a,L]),liga:(a,l,t)=>HL.push([a,l,t])};FS.push(F);return F};
  const DX=[['D5EBD8','1E5B2A'],['FFF0C2','6B4E00'],['F4C1BE','8C1610']];
  const estilos=()=>`${CAB}<styleSheet xmlns="${NS}">${NF.length?`<numFmts count="${NF.length}">${NF.map((x,i)=>`<numFmt numFmtId="${164+i}" formatCode="${X(x)}"/>`).join('')}</numFmts>`:''}<fonts count="${FO.length}">${FO.join('')}</fonts><fills count="${FI.length}">${FI.join('')}</fills><borders count="${BO.length}">${BO.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${XF.length}">${XF.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="${DX.length}">${DX.map(([f,c])=>`<dxf><font><b/><color rgb="FF${c}"/></font><fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor rgb="FF${f}"/></patternFill></fill></dxf>`).join('')}</dxfs></styleSheet>`;
  const rel=L=>`${CAB}<Relationships xmlns="${PR}">${L.map(([i,t,a])=>`<Relationship Id="${i}" Type="${/^http/.test(t)?t:RL+'/'+t}" Target="${a}"/>`).join('')}</Relationships>`,ext=m=>m.x==='png'?'png':'jpg';
  /* nomes: [nome, folha, intervalo] para repetir o cabeçalho na impressão */
  function fecha(nomes=[]){
    const A=[],T=[],W=FS.map((_,i)=>[`rId${i+1}`,'worksheet',`worksheets/sheet${i+1}.xml`]);let nd=0;
    FS.forEach((F,i)=>{A.push([`xl/worksheets/sheet${i+1}.xml`,F.xml()]);T.push([`/xl/worksheets/sheet${i+1}.xml`,CT+'spreadsheetml.worksheet+xml']);if(!F.D.length)return;nd++;const L=[],im=m=>{let k=FM.indexOf(m);if(k<0)k=FM.push(m)-1;const a=`../media/foto${k+1}.${ext(m)}`,v=L.find(x=>x[2]===a);if(v)return v[0];L.push([`rId${L.length+1}`,'image',a]);return`rId${L.length}`};
      A.push([`xl/drawings/drawing${nd}.xml`,F.desenho(im)]);if(L.length)A.push([`xl/drawings/_rels/drawing${nd}.xml.rels`,rel(L)]);A.push([`xl/worksheets/_rels/sheet${i+1}.xml.rels`,rel([['rId1','drawing',`../drawings/drawing${nd}.xml`]])]);T.push([`/xl/drawings/drawing${nd}.xml`,CT+'drawing+xml'])});
    W.push(['rId9001','styles','styles.xml']);const n=RV.length;
    if(n){V.naCelula(LM.map((m,i)=>`logo${i+1}.${ext(m)}`),RV).forEach(([p,c,r,x],i)=>{A.push([p,x]);if(c){T.push(['/'+p,c]);W.push([`rId${9100+i}`,r,p.slice(3)])}});LM.forEach((m,i)=>A.push([`xl/media/logo${i+1}.${ext(m)}`,m.u]))}
    FM.forEach((m,i)=>A.push([`xl/media/foto${i+1}.${ext(m)}`,m.u]));
    return V.zip([['[Content_Types].xml',`${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="${CT}spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}spreadsheetml.styles+xml"/>${T.map(([p,t])=>`<Override PartName="${p}" ContentType="${t}"/>`).join('')}</Types>`],
      ['_rels/.rels',rel([['rId1','officeDocument','xl/workbook.xml']])],['xl/workbook.xml',`${CAB}<workbook xmlns="${NS}" xmlns:r="${RL}"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000" tabRatio="800"/></bookViews><sheets>${FS.map((F,i)=>`<sheet name="${X(F.nome)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${nomes.length?`<definedNames>${nomes.map(([n,F,a])=>`<definedName name="${n}" localSheetId="${FS.indexOf(F)}">${X(a)}</definedName>`).join('')}</definedNames>`:''}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels',rel(W)],['xl/styles.xml',estilos()],...A])}
  return{st,folha,rico,fecha}}

/* ---------- 2. O que o campo marcou, nas listas de cada modelo ---------- */
const NOTAS=[['Bom',0],['Regular',1],['Ruim',2]],PCT={as1:'Até 25%',as2:'25% a 50%',as3:'Acima de 50%'},LP=Object.values(PCT).join(','),TUB='Bueiro tubular',NLIN={Simples:1,Duplo:2,Triplo:3,'Quádruplo':4};
/* modelo 1: marca → linha da ficha. Sem linha própria, vai por extenso em OUTRO, com a gravidade */
const M1={corpo:['QUEBRADO:','TRINCADO:','SELADO:','SEÇÃO ESTRANGULADA:','INFILTRAÇÃO OU JUNTAS ABERTAS:'],cMarca:{qu:0,tr:1,se:2,es:3,ju:4},
  tipo:['BOCA DE BUEIRO / BOCA DE LOBO','CX COLETORA / CX DE LIGAÇÃO E PASSAGEM','S/ DISPOSITIVO'],est:['BOM ESTADO','QUEBRADA','TRINCADA','DESTRUÍDA','AFOGADO','SOLEIRA EM CIMA DO TERRENO (m)','EROSÃO','ASSOREADA (%)','ENTUPIDA','NECESSITA LIMPEZA','FERRAGEM EXPOSTA','EXISTE DESCIDA EM DEGRAUS'],dMarca:{bom:0,qu:1,tr:2,er:6,as:7,so:8,ob:8,ve:9,fe:10},dRuim:[1,3,6,8,10],dReg:[2,4,7,9]};
/* modelo 2 */
const M2={e:['SEM NECESSIDADE DE INTERVENÇÃO','SEM CONDIÇÕES DE VISUALIZAÇÃO','ASSOREAMENTO (%)','NECESSIDADE DE LIMPEZA','TRINCADO','CORROSÃO','SELADO'],d:['QUEBRADO','SEÇÃO ESTRANGULADA','INFILTRAÇÃO OU JUNTAS ABERTAS','FERRAGEM EXPOSTA','OBSTRUÍDO OU SOTERRADO','DESALINHADO','ATERRO AFUNDADO'],cMarca:{bom:0,nv:1,as:2,ve:3,tr:4,co:5,se:6,qu:7,es:8,ju:9,fe:10,ob:11,so:11,de:12,af:13},cRuim:[6,7,8,9,10,11,12,13],cReg:[2,3,4,5],
  disp:['BOCA DE BUEIRO','CAIXA COLETORA','SEM DISPOSITIVO','SEM NECESSIDADE DE INTERVENÇÃO','SEM CONDIÇÕES DE VISUALIZAÇÃO','NECESSIDADE DE LIMPEZA','ASSOREADO (%)','TRINCADO','QUEBRADO','PRESENÇA DE EROSÃO','FERRAGEM EXPOSTA','OBSTRUÍDO OU SOTERRADO'],dMarca:{bom:3,nv:4,ve:5,as:6,tr:7,qu:8,er:9,fe:10,so:11,ob:11},dRuim:[8,9,10,11],dReg:[2,5,6,7]};
/* parte da vistoria → lista de marcas ('as' no lugar de as1, as2 e as3) e a faixa do assoreamento */
const marcas=L=>{if(!L)return{m:[],p:'',k:[]};const k=V.probs(L),a=k.find(x=>PCT[x]);return{k,p:a?PCT[a]:'',m:[...(L.s?[L.s]:[]),...new Set(k.map(x=>PCT[x]?'as':x))]}};
const fem=t=>/^(Galeria|Boca|Caixa)/.test(t),desc=x=>{const t=x.tipo||'',f=fem(t),g=s=>f?s.replace(/o$/,'a'):s,l=x.lin?g(x.lin.toLowerCase()):'',m={Concreto:'de concreto',PEAD:'de PEAD','Metálico (chapa)':g('metálico'),Alvenaria:'de alvenaria'}[x.mat]||'';return[/^Bueiro/.test(t)?'Bueiro':t,l,t===TUB?'tubular':t==='Bueiro celular'?'celular':'',m].filter(Boolean).join(' ')};

/* ---------- 3. A planilha ----------
   o = {mo 1 ou 2, itens, serv, rod, tre, mun, fuso, rt, reg, org, emp, logos:[{nome,tx,w,h,x,u}] (a primeira é a da empresa), foto(x,f), anda, tz, T (trecho), ve}
   cada item leva x.pt (pontos da coletora, de COLET4D.pontos) quando foi medido */
async function planilha(o){
  const ve={co:1,ca:1,es:1,ac:1,ob:1,...o.ve},m1=o.mo===1,B=livro(),{st}=B,IT=o.itens.filter(V.ficha),n=IT.length,CO=window.COLET4D,AMA='FFF8E1',CZB='BBBBBB';if(!n)throw new Error('sem bueiros');
  const US=new Set(['dados','resumo','bueiros','pontos','logos']),NM=IT.map((x,i)=>{const b=String(x.id||'').replace(/[\[\]:*?~\/\\']/g,'').trim().slice(0,22)||`Item ${i+1}`,ini=String(x.quem||'').split(/\s+/).filter(Boolean).map(p=>p[0].toUpperCase()).join('').replace(/[^A-ZÀ-Ý]/g,'').slice(0,3),p=IT.filter(y=>y.id===x.id).length>1&&ini?`${b}-${ini}`:b;let a=p,k=2;while(US.has(a.toLowerCase()))a=`${p} (${k++})`;US.add(a.toLowerCase());return a});

  /* pontos: cada nome aparece uma vez só. Nome repetido em outro lugar ganha número */
  const PT=[],PN=new Map(),poeP=(nm,c,N,E,z,u)=>{const b=String(nm).replace(/[*?~]/g,'-').trim().slice(0,40)||'P';let a=b,k=2,v;while((v=PN.get(a.toLowerCase()))){if(v.N===N&&v.E===E&&v.z===z)return v.n;a=`${b} (${k++})`}v={n:a,c,N,E,z:z??'',u};PN.set(a.toLowerCase(),v);PT.push(v);return a};
  const Q=IT.map((x0,i)=>{
    const x=V.e(x0)?V.n2(x0):x0,v=V.e(x)?x.vis:null,ok=v?.av==='s',cx=V.caixa(x.tipo),nome=NM[i],km=v?.l1==='jus'?'b':'a',F=x.fotos||[],solta=F.filter(f=>!f.r||!ok),pg=x.pt||{};
    const lado=ok?(cx?{m:'a'}:{m:km,j:km==='a'?'b':'a'}):{},ft=ok?(cx?[F.find(f=>f.r==='a'),solta[0]]:[F.find(f=>f.r===km),F.find(f=>f.r===lado.j)]):[solta[0],solta[1]],nj=['montante','jusante'],d={x,v,ok,cx,nome,ft,loc:!ok||cx,cam:0};
    /* cada lado: o ponto da coletora; sem ele, a posição da foto, com o nome que a equipe informou */
    ['m','j'].forEach((s,k)=>{const g=pg[s],quer=String((ok?v[lado[s]]?.pt:k?'':x.pc)||'').trim(),p=s==='m'?'p':'q';
      if(g){const L=g.L.find(l=>quer&&[l.f,l.t].some(t=>t&&t.n.toLowerCase()===quer.toLowerCase()))||g.L[0]||{},R=new Map();g.P.forEach(t=>R.set(t,poeP(t.n,t.c,t.N,t.E,t.z,`${nome} ${{f:'fundo ',t:'topo '}[t.q]||''}${pg.um?'':nj[k]}`.trim())));const a=L.f||L.t||g.P[0];d[p+'f']=R.get(a);d[p+'t']=L.t?R.get(L.t):'';d['ob'+p]=!!L.f?.ob;if(g.b)d[p+'b']=poeP(g.b.n,g.b.c,g.b.N,g.b.E,g.b.z,`${nome} bordo ${nj[k]}`);return}
      const f=ft[k],P=f?.E!=null&&(ok||!k)?f:!ok&&!k&&x.E!=null?x:null;if(!P&&!quer)return;if(P)d.cam=1;
      d[p+'f']=poeP(quer||`${nome}-${ok&&!cx?'MJ'[k]:'L'}`,P?'CELULAR':'',P?+P.N.toFixed(3):'',P?+P.E.toFixed(3):'',null,P?`${nome} foto ${ok&&!cx?nj[k]:'do local'}, celular${x.acc?` ± ${x.acc} m`:''}`:`${nome}: cole aqui a coordenada`)});
    if(pg.e)d.pe=poeP(pg.e.n,pg.e.c,pg.e.N,pg.e.E,pg.e.z,`${nome} eixo`);
    /* giro na pista e lado da montante: pelo sentido do trecho do mapa. Dá para trocar na aba Bueiros */
    const pos=a=>a?PN.get(a.toLowerCase()):null,a=pos(d.pf),b=pos(d.qf);d.cr=CO&&eN(a?.N)&&eN(b?.N)?CO.cruza(a,b,pg.az??null,o.T):null;return d});

  /* fotos: só as duas que aparecem */
  const TF=Q.flatMap(d=>d.ft.filter(Boolean).map(f=>[d.x,f])),img=new Map();let pf=0,feitas=0,faltou=0;
  await Promise.all([0,1,2,3].map(async()=>{while(pf<TF.length){const[x,f]=TF[pf++];let b=null;try{b=await o.foto(x,f);if(b)img.set(f,b.u?b:await V.reduz(b))}catch(er){console.warn('foto',er);b=null}if(!b)faltou++;o.anda?.(++feitas,TF.length)}}));

  /* ---- Dados ---- */
  const tit=st({z:13,b:1,c:'FFFFFF',f:'1F62B8',ind:1}),rot=st({z:10,bd:'lrtb',ind:1,bc:CZB}),ed=st({z:10,b:1,f:AMA,bd:'lrtb',ind:1,bc:CZB}),nota=st({z:9,i:1,c:'555555',w:1,v:'top'}),cabA=st({z:9,b:1,c:'FFFFFF',f:'1F62B8',h:'center',w:1,bd:'lrtb',bc:'FFFFFF'}),lgA=st({z:11,b:1,h:'center',w:1,bd:'lrtb',fm:';;;@'});
  const D=B.folha('Dados',[30,52,3,34,34],{cor:'1F62B8'}),DD={},DVl={};D.H[1]=28;D.un(1,0,5,'DADOS DO SERVIÇO',tit);D.H[2]=20;D.un(2,0,5,'Preencha só as células amarelas. Trocou o órgão aqui, a logo muda em todas as abas.',nota);
  [['org','Órgão contratante',o.org],['emp','Empresa',o.emp],['rod','Rodovia',o.rod],['sub','Subtrecho',o.tre],['c1','Cidade do início',o.mun],['c2','Cidade do fim',''],['rt','Responsável técnico',o.rt],['reg','Registro profissional',o.reg],['ref','Referencial',`SIRGAS 2000 / UTM, fuso ${o.fuso||21}S`]].forEach(([k,t,v],i)=>{const r=4+i;D.H[r]=22;D.un(r,0,1,t,rot);D.un(r,1,1,v||'',ed);DD[k]=`Dados!$B$${r}`;DVl[k]=v||''});
  const LGS=Math.max(40,o.logos.length+8),LF=c=>`Logos!$${c}$5:$${c}$${4+LGS}`,LGI=o.logos.slice(0,LGS),acha=t=>LGI.find(l=>l.nome.toLowerCase()===String(t).toLowerCase());
  const logo=(F,r,c,w,k,s,h)=>{const l=acha(DVl[k]),f=`IFERROR(_xlfn.XLOOKUP(${DD[k]},${LF('A')},${LF('B')}),${DD[k]})`;F.un(r,c,w,q(f,DVl[k]),s,{h,vm:l?.u?B.rico(l,4):0})};
  [[3,'org','Órgão'],[4,'emp','Empresa']].forEach(([c,k,t])=>{D.un(4,c,1,t,cabA);logo(D,5,c,1,k,lgA,3)});D.lista('B4:B5',LF('A'),0);
  const DT=k=>q(DD[k],DVl[k]),DTx=k=>q(`IF(${DD[k]}="","–",${DD[k]})`,DVl[k]||'–');

  /* ---- Bueiros: pontos usados e contas ---- */
  const R=B.folha('Resumo',[46,16,18],{cor:'1F62B8'}),temCel=IT.some(x=>x.tipo!==TUB&&!V.caixa(x.tipo)||num(x.lar)||num(x.alt)),PL=4+PT.length+200,LB=4+n+30,ult=4+n;
  const G=[['CADASTRO',[['id','Item',11],['sg','Tipo',11],['ds','Descrição',32],['li','Linhas',7],['di','Diâmetro (m)',9],...(temCel?[['la','Largura (m)',9],['al','Altura (m)',9]]:[]),['es','Estaca',8],['em','+ metros',8],['ba','Nº da bacia',8],['gr','Greide ou grota',10],['fi','Finalidade',13],['lm','Lado montante',10],['ec','Esconsidade (graus)',13],['dt','Data',11],['op','Vistoriado por',15]]],
    ['PONTOS MONTANTE',[['pf','Foto e fundo',13],['pt','Topo',10],['pb','Bordo',10]]],['EIXO',[['pe','Eixo da pista',10]]],['PONTOS JUSANTE',[['qf','Foto e fundo',13],['qt','Topo',10],['qb','Bordo',10]]],
    ['COORDENADAS DAS FOTOS',[['Nm','Norte montante',13],['Em','Este montante',13],['Nj','Norte jusante',13],['Ej','Este jusante',13]]],['COTAS (m)',[['Fm','Fundo montante',10],['Tm','Topo montante',10],['Bm','Bordo montante',10],['Ex','Eixo da pista',10],['Fj','Fundo jusante',10],['Tj','Topo jusante',10],['Bj','Bordo jusante',10]]],
    ['CALCULADO',[['L','Distância entre as fotos (m)',13],['me','Comprimento (m)',13],['Lm','Comp. montante (m)',11],['Lj','Comp. jusante (m)',11],['de','Declividade (%)',12],['Am','Aterro montante (m)',11],['Ae','Aterro no eixo (m)',10],['Aj','Aterro jusante (m)',10],['or','Posição das fotos',11],['cf','Conferência',46]]],['RESULTADO',[['cl','Classificação',12],...(m1?[]:[['so','Solução',17]])]],['BUSCA',['pf','pt','pb','pe','qf','qt','qb'].map(k=>['i_'+k,'Linha de '+k,8])]];
  const CC=G.flatMap(g=>g[1]),K=Object.fromEntries(CC.map((c,i)=>[c[0],col(i)])),sm=new Set(CC.flatMap((c,i)=>c[0].startsWith('i_')?[i]:[]));
  const W=B.folha('Bueiros',CC.map(c=>c[2]),{cor:'F2B705',pag:'landscape',alto:0,larg:3,some:sm,vista:'<pane xSplit="1" ySplit="4" topLeftCell="B5" activePane="bottomRight" state="frozen"/>'});
  W.H[1]=24;W.un(1,0,13,'BUEIROS: PONTOS USADOS E CONTAS',tit);W.H[2]=16;W.un(2,0,24,'Amarelo: dados do cadastro e nome do ponto da coletora. O resto é fórmula e busca a aba Pontos. O lado montante segue o sentido do trecho desenhado no mapa: confira e troque se precisar.',st({z:9,i:1,c:'555555'}));W.H[3]=18;W.H[4]=36;
  {let j=0;G.forEach(([t,L])=>{W.un(3,j,L.length,t,cabA);j+=L.length});CC.forEach((c,j)=>W.un(4,j,1,c[1],cabA))}
  const e9=(x)=>st({z:9,bd:'lrtb',h:'center',bc:CZB,...x}),yT=e9({f:AMA,w:1}),yL=e9({f:AMA,w:1,h:'left'}),yP=e9({b:1,f:AMA,fm:'@'}),y2=e9({f:AMA,fm:'0.00'}),yD=e9({f:AMA,fm:'dd/mm/yyyy'}),n3=e9({fm:'#,##0.000'}),n2=e9({fm:'0.00'}),n0=e9({b:1,f:AMA,fm:'0'}),nT=e9({b:1}),nA=e9({b:1,c:'0B5CAD'}),ES={id:nA,ds:yL,di:y2,la:y2,al:y2,em:y2,dt:yD,me:n0,or:nT,cf:nT,cl:nT,so:nT};
  for(const k of['pf','pt','pb','pe','qf','qt','qb'])ES[k]=yP;for(const k of['Nm','Em','Nj','Ej','Fm','Tm','Bm','Ex','Fj','Tj','Bj','L','Lm','Lj'])ES[k]=n3;for(const k of['de','Am','Ae','Aj'])ES[k]=n2;for(const k in K)if(ES[k]==null)ES[k]=/^i_/.test(k)?e9({}):yT;
  const abas=Q.map((d,i)=>{const F=B.folha(d.nome,m1?[...Array(2)].flatMap(()=>[11.7,7.7,10.3,10.3,7.7,17.6]):Array(24).fill(5),{cor:m1?'92D050':'1F62B8'});return F}),asp=s=>`'${s.replace(/'/g,"''")}'`;

  const dia=(t,tz)=>t?Math.floor(Date.parse(new Date(t).toLocaleString('sv-SE',{timeZone:tz}).replace(' ','T')+'Z')/864e5+25569):'';
  Q.forEach((d,i)=>{
    const{x}=d,r=5+i,c=k=>K[k]+r,tub=x.tipo===TUB,z=d.z={};
    Object.assign(z,{id:d.nome,sg:V.disp(x.tipo,x.lin,x.mat),ds:desc(x),li:NLIN[x.lin]||'',di:tub?num(x.dia==='Outro'?x.diaO:x.dia)??'':'',la:tub?'':num(x.lar)??'',al:tub?'':num(x.alt)??'',es:'',em:'',ba:'',gr:'',fi:'',lm:d.cr?.lm||'',ec:x.rk?.lon?'Paralelo':x.rk?.esc??'',dt:dia(x.t,o.tz),op:x.quem||''});
    const P=k=>d[k]?PN.get(d[k].toLowerCase()):null,at=(k,f)=>{const p=P(k);return p&&p[f]!==''&&p[f]!=null?p[f]:''},dif=(a,b)=>eN(a)&&eN(b)?a-b:'';
    for(const k of['pf','pt','pb','pe','qf','qt','qb']){z[k]=d[k]||'';const p=P(k);z['i_'+k]=p?PT.indexOf(p)+1:''}
    z.Nm=at('pf','N');z.Em=at('pf','E');z.Nj=at('qf','N');z.Ej=at('qf','E');z.Tm=at('pt','z');z.Bm=at('pb','z');z.Ex=at('pe','z');z.Tj=at('qt','z');z.Bj=at('qb','z');
    const H=tub||!temCel?z.di:z.al,cH=c(tub||!temCel?'di':'al'),ps=(p,l)=>`IF(${c('i_'+p)}="","",IF(INDEX(Pontos!$${l}$5:$${l}$${PL},${c('i_'+p)})="","",INDEX(Pontos!$${l}$5:$${l}$${PL},${c('i_'+p)})))`;
    /* fundo: o medido; com terra dentro (mais de 5 cm), o topo menos a altura do tubo. Fundo obstruído nunca vale sozinho */
    const fundo=(p,t,T,ob)=>{const f=d[p]&&d[p]===d[t]?'':at(p,'z'),s=eN(z[T])&&eN(H)?z[T]-H:'',a=`${c(T)}-${cH}`,g=ps(p,'E'),so=ob?'""':g;if(!ve.ca)return q(`IF(${c(p)}=${c(t)},"",${g})`,f);
      return q(`IF(AND(ISNUMBER(${c(T)}),ISNUMBER(${cH})),IF(OR(${c(p)}=${c(t)},${g}=""),${a},IF(${g}-(${a})>0.05,${a},${g})),IF(${c(p)}=${c(t)},"",${so}))`,s!==''?(f===''||f-s>.05?s:f):ob?'':f)};
    const Fm=fundo('pf','pt','Tm',d.obp),Fj=fundo('qf','qt','Tj',d.obq);z.Fm=Fm.v;z.Fj=Fj.v;const tem4=[z.Nm,z.Em,z.Nj,z.Ej].every(eN);
    z.L=tem4?Math.hypot(z.Em-z.Ej,z.Nm-z.Nj):'';z.me=tem4&&Math.round(z.L)>0?Math.round(z.L):'';const ex=P('pe');z.Lm=z.L>0&&ex?((ex.E-z.Em)*(z.Ej-z.Em)+(ex.N-z.Nm)*(z.Nj-z.Nm))/z.L:'';z.Lj=dif(z.L,z.Lm);
    z.de=z.L>1&&eN(z.Fm)&&eN(z.Fj)?+((z.Fm-z.Fj)/z.L*100).toFixed(2):'';z.Am=dif(z.Bm,z.Tm);z.Aj=dif(z.Bj,z.Tj);z.Ae=eN(z.Lm)&&eN(z.Ex)&&eN(z.Tm)&&eN(z.Tj)?z.Ex-(z.Tm+(z.Tj-z.Tm)*z.Lm/z.L):'';
    const cel=P('pf')?.c==='CELULAR'||P('qf')?.c==='CELULAR';z.or=cel?'Celular':z.L===''?'':'Coletora';const AT=[z.Am,z.Ae,z.Aj].filter(eN);
    const so1=d.cx||d.v?.av==='n'; /* uma posição só */
    z.cf=z.L===''?so1?cel?'Posição do celular: falta o ponto da coletora':z.Nm===''?'Falta o ponto da foto':'Tudo certo':'Falta o ponto de uma das fotos':cel?'Posição do celular: falta o ponto da coletora':AT.some(v=>v<0)?'Pista abaixo do bueiro: confira as cotas':AT.length<3?'Falta cota de topo, bordo ou eixo':eN(z.de)&&z.de<0?'Jusante mais alta que montante':'Tudo certo';
    const cod=p=>`IFERROR(INDEX(Pontos!$B$5:$B$${PL},${c('i_'+p)}),"")`,FX={Nm:ps('pf','C'),Em:ps('pf','D'),Nj:ps('qf','C'),Ej:ps('qf','D'),Tm:ps('pt','E'),Bm:ps('pb','E'),Ex:ps('pe','E'),Tj:ps('qt','E'),Bj:ps('qb','E'),Fm:Fm.f,Fj:Fj.f,
      L:`IF(COUNT(${c('Nm')}:${c('Ej')})=4,SQRT((${c('Em')}-${c('Ej')})^2+(${c('Nm')}-${c('Nj')})^2),"")`,me:`IF(${c('L')}="","",IF(ROUND(${c('L')},0)>0,ROUND(${c('L')},0),""))`,
      Lm:`IFERROR(((${ps('pe','D')}-${c('Em')})*(${c('Ej')}-${c('Em')})+(${ps('pe','C')}-${c('Nm')})*(${c('Nj')}-${c('Nm')}))/${c('L')},"")`,Lj:`IFERROR(${c('L')}-${c('Lm')},"")`,de:`IFERROR(IF(${c('L')}>1,ROUND((${c('Fm')}-${c('Fj')})/${c('L')}*100,2),""),"")`,Am:`IFERROR(${c('Bm')}-${c('Tm')},"")`,Aj:`IFERROR(${c('Bj')}-${c('Tj')},"")`,Ae:`IFERROR(${c('Ex')}-(${c('Tm')}+(${c('Tj')}-${c('Tm')})*${c('Lm')}/${c('L')}),"")`,
      or:`IF(OR(${cod('pf')}="CELULAR",${cod('qf')}="CELULAR"),"Celular",IF(${c('L')}="","","Coletora"))`,
      cf:`IF(${c('L')}="",${so1?`IF(${c('or')}="Celular","Posição do celular: falta o ponto da coletora",IF(${c('Nm')}="","Falta o ponto da foto","Tudo certo"))`:'"Falta o ponto de uma das fotos"'},IF(${c('or')}="Celular","Posição do celular: falta o ponto da coletora",IF(MIN(${c('Am')}:${c('Aj')})<0,"Pista abaixo do bueiro: confira as cotas",IF(COUNT(${c('Am')}:${c('Aj')})<3,"Falta cota de topo, bordo ou eixo",IF(AND(ISNUMBER(${c('de')}),${c('de')}<0),"Jusante mais alta que montante","Tudo certo")))))`};
    for(const k of['pf','pt','pb','pe','qf','qt','qb'])FX['i_'+k]=`IF(${c(k)}="","",IFERROR(MATCH(${c(k)}&"",Pontos!$A$5:$A$${PL},0),IFERROR(MATCH(--${c(k)},Pontos!$A$5:$A$${PL},0),"")))`;
    const fim=(m1?ficha:relatorio)(abas[i],d,r);z.cl=fim.cl.v;FX.cl=fim.cl.f;if(fim.so){z.so=fim.so.v;FX.so=fim.so.f}
    CC.forEach(([k],j)=>W.un(r,j,1,FX[k]?q(FX[k],z[k]):z[k],ES[k]));W.H[r]=Math.max(18,Math.ceil(z.ds.length/38)*12+6,z.sg.length>13?30:0);W.liga(c('id'),`${asp(d.nome)}!A1`,'Abrir a folha deste bueiro')});
  const fx_=(a,b=a)=>`${K[a]}5:${K[b]}${ult}`;
  W.lista(`${fx_('pf','qb')}`,`Pontos!$A$5:$A$${PL}`,0);W.lista(fx_('lm'),'"Esquerdo,Direito"');W.lista(fx_('ec'),'"0,15,30,45,60,Paralelo"');W.lista(fx_('gr'),'"Greide,Grota"');W.cond(fx_('cl'),NOTAS);W.cond(fx_('cf'),[['Tudo certo',0],['Tudo certo',1,'notEqual']]);

  /* ---- Pontos ---- */
  const P=B.folha('Pontos',[16,13,18,16,14,42],{cor:'F2B705',alto:0,vista:'<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>'});P.H[1]=24;P.un(1,0,6,'PONTOS DA COLETORA',tit);P.H[2]=30;P.un(2,0,6,'Com a coordenada corrigida no sistema, esta aba já vem corrigida e as contas mudam sozinhas. Também dá para colar aqui. CELULAR: posição aproximada, para trocar pela da coletora.',nota);
  ['Ponto','Código','Norte (m)','Este (m)','Cota (m)','Uso'].forEach((t,j)=>P.un(4,j,1,t,cabA));const p3=e9({f:AMA,fm:'#,##0.000'});PT.forEach((p,i)=>[[p.n,yP],[p.c,yT],[p.N,p3],[p.E,p3],[p.z,p3],[p.u,yL]].forEach(([v,s],j)=>P.un(5+i,j,1,v,s)));

  /* ---- Logos ---- */
  const O=B.folha('Logos',[24,36,46],{cor:'E8730C',alto:0,vista:'<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>'});O.H[1]=24;O.un(1,0,3,'LOGOS',tit);O.H[2]=44;O.un(2,0,3,'Para trocar ou acrescentar: clique na célula da logo e use Inserir, Imagens, Colocar na Célula. Escreva o nome ao lado: ele aparece na lista da aba Dados. Sem imagem, sai o nome.',nota);
  ['Nome','Logo','Órgão'].forEach((t,j)=>O.un(4,j,1,t,cabA));const noN=st({z:10,b:1,f:AMA,bd:'lrtb',ind:1,bc:CZB}),noC=st({z:9,bd:'lrtb',ind:1,w:1,bc:CZB});
  for(let i=0;i<LGS;i++){const r=5+i,l=LGI[i];O.H[r]=46;O.un(r,0,1,l?.nome||'',noN);O.un(r,2,1,l?.tx||'',noC);if(l?.u)O.un(r,1,1,null,lgA,{vm:B.rico(l,5)});else O.un(r,1,1,q(`A${r}&""`,l?.nome||''),lgA)}

  /* ---- Resumo: quantidade por classificação, por dimensão e por solução ---- */
  const li=k=>`Bueiros!$${K[k]}$5:$${K[k]}$${LB}`,cR=st({z:10,bd:'lrtb',ind:1,bc:CZB}),cQ=st({z:10,b:1,bd:'lrtb',h:'center',bc:CZB,fm:'0;-0;"–"'}),cS=st({z:10,b:1,c:'1F62B8',f:'E3ECF8',bd:'lrtb',ind:1,bc:CZB}),cN=f=>st({z:10,b:1,bd:'lrtb',h:'center',bc:CZB,f});let rr=1;
  R.H[1]=28;R.un(1,0,3,'RESUMO DOS BUEIROS',tit);R.H[2]=20;R.un(2,0,3,'Sai das abas dos bueiros. Mudou lá, muda aqui.',nota);rr=4;const lin=(t,a,b)=>{R.H[rr]=19;R.un(rr,0,1,t,cR);R.un(rr,1,1,a,cQ);R.un(rr,2,1,b??'',cQ);rr++},sec=(t,a='Quantidade',b='')=>{R.H[rr]=19;R.un(rr,0,1,t,cS);R.un(rr,1,1,a,cS);R.un(rr,2,1,b,cS);rr++};
  const qt=(k,v)=>Q.filter(d=>d.z[k]===v).length;sec('CLASSIFICAÇÃO FINAL');NOTAS.forEach(([t])=>lin(t,q(`COUNTIF(${li('cl')},"${t}")`,qt('cl',t))));lin('Sem classificação',q(`COUNTA(${li('id')})-SUM(B${rr-3}:B${rr-1})`,Q.filter(d=>!['Bom','Regular','Ruim'].includes(d.z.cl)).length));lin('Total',q(`COUNTA(${li('id')})`,n));rr++;
  sec('DIÂMETRO OU SEÇÃO','Quantidade','Metragem (m)');const g0=rr,soma=L=>L.reduce((a,d)=>a+(eN(d.z.me)?d.z.me:0),0);let usa=0,uM=0;
  const gr=(t,L,cr)=>{usa+=L.length;uM+=soma(L);lin(t,q(`COUNTIFS(${cr})`,L.length),q(`SUMIFS(${li('me')},${cr})`,soma(L)))};
  [...new Set(Q.map(d=>d.z.di).filter(eN))].sort((a,b)=>a-b).forEach(v=>gr(`Ø ${br(v,2)} m`,Q.filter(d=>d.z.di===v),`${li('di')},${v}`));
  if(temCel)[...new Map(Q.filter(d=>eN(d.z.la)&&eN(d.z.al)).map(d=>[d.z.la+'|'+d.z.al,d.z])).values()].sort((a,b)=>a.la-b.la||a.al-b.al).forEach(g=>gr(`${br(g.la,2)} × ${br(g.al,2)} m`,Q.filter(d=>d.z.la===g.la&&d.z.al===g.al),`${li('la')},${g.la},${li('al')},${g.al}`));
  const me=c=>rr>g0?`-SUM(${c}${g0}:${c}${rr-1})`:'';lin('Outra medida ou não informada',q(`COUNTA(${li('id')})${me('B')}`,n-usa),q(`SUM(${li('me')})${me('C')}`,soma(Q)-uM));lin('Total',q(`COUNTA(${li('id')})`,n),q(`SUM(${li('me')})`,soma(Q)));
  const nCel=qt('or','Celular');lin('Com posição do celular (metragem aproximada)',q(`COUNTIF(${li('or')},"Celular")`,nCel));rr++;
  if(!m1&&ve.ac){sec('SOLUÇÃO SUGERIDA');['Manter','Limpar','Reparar','Limpar e reparar','Reconstruir'].forEach(t=>lin(t,q(`COUNTIF(${li('so')},"${t}")`,qt('so',t))))}
  R.cond('A5:A7',NOTAS);

  /* ---- busca da folha: nome do item → linha da aba Bueiros ---- */
  function busca(it,z){
    const v=k=>`INDEX(Bueiros!$${K[k]}$5:$${K[k]}$${LB},MATCH(${it},Bueiros!$A$5:$A$${LB},0))`,COT=['Fm','Tm','Bm','Ex','Fj','Tj','Bj','Am','Ae','Aj'];
    return{v,tx:k=>q(`IFERROR(IF(${v(k)}="","–",${v(k)}&""),"–")`,z[k]===''?'–':String(z[k])),fx:(k,d=3,u='')=>!ve.co&&COT.includes(k)?'':q(`IFERROR(FIXED(${v(k)},${d})${u?`&"${u}"`:''},"–")`,eN(z[k])?br(z[k],d)+u:'–'),
      /* aproximado quando a posição é do celular */
      comp:(u='')=>q(`IFERROR(IF(${v('or')}="Celular","≈ ","")&FIXED(${v('me')},0)${u?`&"${u}"`:''},"–")`,eN(z.me)?(z.or==='Celular'?'≈ ':'')+br(z.me,0)+u:'–'),
      dim:()=>{const a=`IF(ISNUMBER(${v('di')}),"Ø "&FIXED(${v('di')},2)&" m",${temCel?`IF(AND(ISNUMBER(${v('la')}),ISNUMBER(${v('al')})),FIXED(${v('la')},2)&" × "&FIXED(${v('al')},2)&" m","–")`:'"–"'})`;return q(`IFERROR(${a},"–")`,eN(z.di)?`Ø ${br(z.di,2)} m`:eN(z.la)&&eN(z.al)?`${br(z.la,2)} × ${br(z.al,2)} m`:'–')},
      esc:()=>q(`IFERROR(IF(ISNUMBER(${v('ec')}),${v('ec')}&"°",IF(${v('ec')}="","–",${v('ec')})),"–")`,eN(z.ec)?z.ec+'°':z.ec||'–'),
      est:()=>q(`IFERROR(IF(${v('es')}="","–",${v('es')}&"+"&FIXED(N(${v('em')}),2)),"–")`,'–'),
      pto:k=>{const i='i_'+k,c=PN.get((z[k]||'').toLowerCase())?.c==='CELULAR';return q(`IFERROR(IF(${v(k)}="","–",${v(k)}&IF(IFERROR(INDEX(Pontos!$B$5:$B$${PL},${v(i)}),"")="CELULAR"," (celular)","")),"–")`,z[k]?z[k]+(c?' (celular)':''):'–')},
      /* texto conforme o lado da montante; sem lado informado, nada */
      lado:(a,b)=>q(`IFERROR(IF(${v('lm')}="Esquerdo","${a}",IF(${v('lm')}="Direito","${b}","")),"")`,z.lm==='Esquerdo'?a:z.lm==='Direito'?b:''),x:(k,t)=>q(`IFERROR(IF(${v(k)}="${t}","X",""),"")`,z[k]===t?'X':'')}}
  function xs(L){return L.map(a=>`${a}="X"`).join(',')}
  function altF(fs,w,min,max){return Math.round(Math.min(max,Math.max(min,...fs.map(f=>f&&img.get(f)).filter(Boolean).map(m=>((w-8)*m.h/m.w+8)*.75))))}
  /* sem condição de avaliar entra na observação, com o motivo */
  function obsDe(d){const L=[];if(d.v?.av==='n')L.push(`Sem condições de avaliar${d.v.mot?`: ${d.v.mot.toLowerCase()}`:''}.`);else if(!d.v&&d.x.est)L.push(`Estado informado: ${d.x.est}.`);if(m1&&d.ok)V.locs(d.x).forEach(([k,,t])=>{if(d.v[k].s==='nv')L.push(`${t}: sem condições de avaliar.`)});if(ve.ob&&d.x.obs)L.push(String(d.x.obs).trim());return L.join(' ')}
  function altO(t,c){return Math.max(26,Math.min(320,(t||'').split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil((l.length+6)/c)),0)*12+4))}
  function fotoP(F,r,c,w,d,j,s){const f=d.ft[j],m=f&&img.get(f);F.un(r,c,w,m?null:f?'Foto não disponível nesta cópia':'Sem foto',s);if(m)F.foto(r,c,w,1,m,`${d.nome} ${tF(d,j).toLowerCase()}`)}
  function tF(d,j){return d.loc?d.cx&&!j?'FOTO DA CAIXA':j?'OUTRA VISTA':'FOTO DO LOCAL':j?'JUSANTE':'MONTANTE'}

  /* ================= modelo 1: ficha de cadastro ================= */
  function ficha(F,d){
    const z=d.z,ES_='92D050',CL='B7FBC2',g={f:ES_,b:1},lb=st({z:8.5,b:1}),vl=st({z:9}),vlc=st({z:9,h:'center'}),cx=st({z:10,b:1,f:CL,h:'center',bd:'lrtb'}),bd=st({z:9,h:'center',bd:'lrtb',...g}),esq=st({z:10,...g}),esM=st({z:9,w:1,...g}),cen=st({z:8.5,h:'center'}),cenB=st({z:8.5,b:1,h:'center'}),lg=st({z:11,b:1,h:'center',w:1,fm:';;;@'}),vz=st({h:'center',c:'8A8A8A'}),{v,tx,fx,comp,dim,esc,est,pto,lado,x:mX}=busca('$D$3',z),H=(r,h=14)=>F.H[r]=h;
    [1,2,3].forEach(r=>H(r,20));logo(F,1,0,3,'org',lg,3);F.un(1,3,7,'CADASTRO DE OBRAS DE ARTE\nCORRENTES EXISTENTES',st({z:13,b:1,h:'center',w:1,f:CL}),{h:2});F.un(3,3,7,d.nome,st({z:12,b:1,h:'center',f:CL}));logo(F,1,10,2,'emp',lg,3);F.liga('D3',`Bueiros!A${5+Q.indexOf(d)}`,'Ir para a linha deste bueiro');
    const h4=String(DVl.sub).length>50?26:16;[[4,'RODOVIA:',DTx('rod'),'SUBTRECHO:',DTx('sub'),h4],[5,'ESTACA:',est(),'Nº BACIA:',tx('ba'),16]].forEach(([r,a,b,c,e,h])=>{H(r,h);F.un(r,0,1,a,esq);F.un(r,1,3,b,esM);F.un(r,4,2,c,esq);F.un(r,6,6,e,esM)});
    const par=(r,t,val,w=3,e=vl,h=14)=>{H(r,h);F.un(r,0,w,t,lb);F.un(r,w,6-w,val,e)},dois=(r,a,b,c,e)=>{H(r);F.un(r,0,2,a,st({z:8,b:1}));F.un(r,2,1,b,vlc);F.un(r,3,2,c,st({z:8,b:1}));F.un(r,5,1,e,vlc)};
    const tpo=/ /.test(z.sg)||z.sg===z.ds?z.ds:`${z.sg} · ${z.ds}`;par(6,'TIPO DA OBRA:',q(`IFERROR(IF(OR(${v('sg')}=${v('ds')},ISNUMBER(FIND(" ",${v('sg')}))),${v('ds')}&"",${v('sg')}&" · "&${v('ds')}),"–")`,tpo||'–'),2,...(tpo.length>46?[st({z:8,w:1}),24]:[]));
    par(7,'DIMENSÃO (m):',dim(),2);H(8);F.un(8,0,1,'TIPO:',lb);F.un(8,1,1,mX('gr','Greide'),cx);F.un(8,2,2,'GREIDE',vl);F.un(8,4,1,mX('gr','Grota'),cx);F.un(8,5,1,'GROTA',vl);
    par(9,'ATERRO SOBRE A OBRA (m):',fx('Ae',2));par(10,'COTA DO EIXO DA PISTA (m):',fx('Ex'));H(11);F.un(11,0,3,'LADO MONTANTE',lb);F.un(11,3,2,'ESCONSIDADE:',lb);F.un(11,5,1,esc(),vl);H(12);F.un(12,0,1,'D',cen);F.un(12,1,1,mX('lm','Direito'),cx);F.un(12,2,2,'E',cen);F.un(12,4,1,mX('lm','Esquerdo'),cx);
    par(13,'COMP. TOTAL DA OBRA (m):',comp());const rj=eN(z.me)&&eN(z.Lm)?z.me-Math.round(z.Lm):null;dois(14,'COMP. MONTANTE (m):',fx('Lm',0),'COMP. JUSANTE (m):',q(`IFERROR(${v('me')}-ROUND(${v('Lm')},0)&"","–")`,rj==null?'–':String(rj)));
    dois(15,'COTA FUNDO MONT.:',fx('Fm'),'COTA FUNDO JUS.:',fx('Fj'));dois(16,'COTA TOPO MONT.:',fx('Tm'),'COTA TOPO JUS.:',fx('Tj'));dois(17,'COTA BORDO MONT.:',fx('Bm'),'COTA BORDO JUS.:',fx('Bj'));par(18,'DECLIVIDADE DA OBRA (%):',fx('de',2));
    /* corpo */
    const C=d.ok&&ve.es?d.v.c:null,c=marcas(C),visto=!!C&&(C.s==='bom'||c.k.length>0),as=!visto?'Não avaliado':c.p||'Limpo',ou=c.k.filter(k=>!PCT[k]&&M1.cMarca[k]==null),ouR=ou.some(k=>V.PROB[k][1]===2),tOu=ou.map(V.nomeO).join(', '),tem=k=>c.k.some(x=>M1.cMarca[x]===k);
    H(19);F.un(19,0,3,'ASSOREAMENTO (%):',lb);F.un(19,3,3,as,st({z:9,f:CL,bd:'lrtb',ind:1}));H(20);F.un(20,0,6,'ESTADO DE CONSERVAÇÃO DO CORPO DA OBRA',bd);M1.corpo.forEach((t,i)=>{H(21+i);F.un(21+i,0,4,t,lb);F.un(21+i,4,1,tem(i)?'X':'',cx);F.un(21+i,5,1,'',vl)});
    H(26,tOu.length>27?Math.ceil(tOu.length/27)*11+4:14);F.un(26,0,1,'OUTRO:',lb);F.un(26,1,3,tOu,st({z:8.5,w:1}));F.un(26,4,1,ou.length?'X':'',cx);F.un(26,5,1,ou.length?ouR?'Ruim':'Regular':'',st({z:8.5,f:CL,h:'center',bd:'lrtb'}));
    [[27,'PERDA DE GALVANIZAÇÃO'],[29,'CORROSÃO']].forEach(([r,t])=>{H(r);F.un(r,0,6,t,bd);H(r+1);F.un(r+1,0,1,'EM CIMA',cen);F.un(r+1,1,1,'',cx);F.un(r+1,2,2,'NO FUNDO',cen);F.un(r+1,4,1,'',cx)});
    const nota3=(r,k,ru,re,bo,R,G,O)=>{H(r,16);F.un(r,k,1,'BOM',cenB);F.un(r,k+2,1,'REGULAR',cenB);F.un(r,k+4,1,'RUIM',cenB);const a=`${col(k+5)}${r}`,b=`${col(k+3)}${r}`;F.un(r,k+5,1,q(`IF(OR(${ru}),"X","")`,R?'X':''),cx);F.un(r,k+3,1,q(`IF(AND(${a}<>"X",OR(${re})),"X","")`,!R&&G?'X':''),cx);F.un(r,k+1,1,q(`IF(AND(${a}<>"X",${b}<>"X",${bo}),"X","")`,!R&&!G&&O?'X':''),cx);return R?'Ruim':G?'Regular':O?'Bom':''};
    H(31);F.un(31,0,6,'CLASSIFICAÇÃO FINAL DO CORPO',bd);const nC=nota3(32,0,`${xs(['E21','E23','E24','E25'])},AND(E26="X",F26="Ruim"),$D$19="Acima de 50%"`,`${xs(['E22','E26','B28','E28','B30','E30'])},$D$19="Até 25%",$D$19="25% a 50%"`,'$D$19<>"Não avaliado",$D$19<>""',[0,2,3,4].some(tem)||ouR||c.p===PCT.as3,tem(1)||ou.length>0||!!c.p,visto);
    /* croqui */
    F.un(6,6,6,'CROQUIS',cenB);F.un(7,6,6,'POSIÇÃO EM RELAÇÃO À RODOVIA E SENTIDO DA OBRA CORRENTE',st({z:7.5,h:'center'}));[[8,'CIDADE',DTx('c1'),DTx('c2')],[9,'RODOVIA',DTx('rod'),DTx('rod')]].forEach(([r,a,b,e])=>{F.un(r,6,1,a,lb);F.un(r,7,2,b,vl);F.un(r,9,1,a,lb);F.un(r,10,2,e,vl)});
    const az=st({z:9,b:1,c:'1F4E9E',h:'center'}),ld=st({z:7.5,c:'555555'}),se=st({z:15,b:1,c:'1F4E9E',h:'center'});F.un(12,6,6,lado('MONTANTE','JUSANTE'),az);F.un(15,6,3,'LADO ESQUERDO',ld);F.un(22,6,3,'LADO DIREITO',ld);F.un(25,6,6,lado('JUSANTE','MONTANTE'),az);F.un(28,6,6,"SENTIDO DO ESCOAMENTO DO CURSO D'ÁGUA",st({z:8,b:1,c:'1F4E9E',h:'center'}));for(let r=16;r<22;r++)F.un(r,6,6,'',st({f:'ADAAA9'}));
    F.un(13,6,6,lado('','▲'),se);F.un(24,6,6,lado('▼',''),se);F.forma(16,6,6,6,{cor:'FFC000',nome:'Eixo'},0,.485,1,.03);
    /* o tubo só entra no croqui quando se sabe onde estão os dois lados */
    if(d.cr){const A=65.3*7,Hh=10*18.7,az_=z.ec==='Paralelo'?null:(eN(z.ec)?z.ec:0)*(d.cr?.ang<0?-1:1),t=18;if(az_==null)F.forma(14,6,6,10,{cor:'4472C4',lin:'1F4E9E',nome:'Bueiro'},.2,.04,.6,.09);else if(!az_)F.forma(14,6,6,10,{cor:'4472C4',lin:'1F4E9E',nome:'Bueiro'},.48,0,.04,1);
      else{const ra=Math.abs(az_)*Math.PI/180,tw=Math.min(40,t/Math.cos(ra)),dx=Math.min(A*.92-tw,Hh*Math.tan(ra)),w=(dx+tw)/A,k=tw/(dx+tw);F.forma(14,6,6,10,{cor:'4472C4',lin:'1F4E9E',nome:'Bueiro',pol:az_>0?[[0,0],[k,0],[1,1],[1-k,1]]:[[1-k,0],[1,0],[k,1],[0,1]]},.5-w/2,0,w,1)}}
    F.forma(13,6,6,1,{geo:'leftArrow',cor:'000000',nome:'Seta'},.03,.1,.13,.8);F.forma(13,6,6,1,{geo:'rightArrow',cor:'000000',nome:'Seta'},.84,.1,.13,.8);
    /* dispositivos, fotos e pontos */
    const nE=M1.est.length,r0=34,rE=r0+3,rN=rE+nE,rFt=rN+3,hF=altF(d.ft,457,200,300),nD=[];
    [['MONTANTE','Esquerdo','Direito',0],['JUSANTE','Direito','Esquerdo',6]].forEach(([t,a,b,k],j)=>{
      const P=!d.ok||!ve.es||d.cx&&j?null:d.v[d.cx?'a':j?(d.v.l1==='jus'?'a':'b'):(d.v.l1==='jus'?'b':'a')],m=marcas(P),ne=P?.s==='ne',on=new Set();if(P&&V.cond(P)){on.add(ne?2:d.cx?1:0);m.m.forEach(x=>{if(M1.dMarca[x]!=null)on.add(3+M1.dMarca[x])})}
      H(33);F.un(33,k,6,q(`IFERROR("LADO ${t}"&IF(${v('lm')}="${a}"," (ESQUERDO)",IF(${v('lm')}="${b}"," (DIREITO)","")),"LADO ${t}")`,`LADO ${t}${z.lm===a?' (ESQUERDO)':z.lm===b?' (DIREITO)':''}`),bd);
      [...M1.tipo,...M1.est].forEach((n_,i)=>{const r=r0+i;H(r);F.un(r,k,4,n_,lb);F.un(r,k+4,1,on.has(i)?'X':'',cx);F.un(r,k+5,1,i===3+7?m.p:'',vl)});
      const X_=L=>xs(L.map(i=>`${col(k+4)}${rE+i}`)),rA=`${col(k+4)}${rE+7}="X"`,pA=`${col(k+5)}${rE+7}="Acima de 50%"`,tm=L=>L.some(i=>on.has(3+i));H(rN);F.un(rN,k,6,'CLASSIFICAÇÃO FINAL DO DISPOSITIVO',bd);
      nD.push(nota3(rN+1,k,`${X_(M1.dRuim)},AND(${rA},${pA})`,`${col(k+4)}${r0+2}="X",${X_(M1.dReg)}`,`${col(k+4)}${rE}="X"`,tm(M1.dRuim)||on.has(10)&&m.p===PCT.as3,on.has(2)||tm(M1.dReg),on.has(3)));
      H(rN+2);F.un(rN+2,k,6,d.loc?tF(d,j):`FOTO ${t} DA OBRA`,bd);F.H[rFt]=hF;fotoP(F,rFt,k,6,d,j,vz);const p=j?'q':'p',w=j?'j':'m';[['PONTO:',pto(p+'f')],['UTM (N):',fx('N'+w)],['UTM (E):',fx('E'+w)]].forEach(([n_,val],i)=>{H(rFt+1+i);F.un(rFt+1+i,k,1,n_,st({z:9,...g}));F.un(rFt+1+i,k+1,5,val,st({z:9,...g}))})});
    const rO=rFt+4,ob=obsDe(d);F.H[rO]=altO(ob,118);F.un(rO,0,12,`OBS.: ${ob}`,st({z:9,w:1,v:'top'}));H(rO+1,24);F.un(rO+1,0,6,q(`IFERROR("Vistoriado por: "&${v('op')},"")`,`Vistoriado por: ${z.op}`),st({z:8.5,h:'center',v:'bottom'}));F.un(rO+1,6,6,resp(),st({z:8.5,h:'center',v:'bottom'}));H(rO+2,12);F.un(rO+2,0,12,'AS ÁREAS VERDES DEVEM SER MARCADAS COM UM "X" NOS CASOS APLICÁVEIS. A CLASSIFICAÇÃO SAI SOZINHA.',st({z:7.5,i:1}));
    [[1,0,3,2],[1,3,3,9],[1,10,3,11],[4,0,5,11],[6,0,32,5],[6,6,32,11],[33,0,rN+1,5],[33,6,rN+1,11],[rN+2,0,rFt+3,5],[rN+2,6,rFt+3,11],[rO,0,rO,11],[rO+1,0,rO+1,5],[rO+1,6,rO+1,11]].forEach(a=>F.moldura(...a));
    F.lista(`E21:E26 B28 E28 B30 E30 E${r0}:E${rN-1} K${r0}:K${rN-1}`,'"X"',0);F.lista('D19',`"Limpo,${LP},Não avaliado"`,0);F.lista('F26','"Regular,Ruim"',0);F.lista(`F${rE+7} L${rE+7}`,`"${LP}"`,0);
    const s=asp(d.nome)+'!',ou3=(k)=>`OR(${[`${s}$${k}$32`,`${s}$${k}$${rN+1}`,`${s}$${col('ABCDEF'.indexOf(k)+6)}$${rN+1}`].map(a=>a+'="X"').join(',')})`,T3=[nC,...nD];
    return{cl:q(`IF(${ou3('F')},"Ruim",IF(${ou3('D')},"Regular",IF(${ou3('B')},"Bom","–")))`,T3.includes('Ruim')?'Ruim':T3.includes('Regular')?'Regular':T3.includes('Bom')?'Bom':'–')}}
  function resp(){return q(`"Responsável técnico: "&${DD.rt}&IF(${DD.reg}="",""," · "&${DD.reg})`,`Responsável técnico: ${[DVl.rt,DVl.reg].filter(Boolean).join(' · ')}`)}

  /* ================= modelo 2: relatório fotográfico ================= */
  function relatorio(F,d){
    const z=d.z,AZ='1F62B8',g8={bc:'8A8A8A'},faixa=st({z:9,b:1,c:'FFFFFF',f:AZ,h:'center'}),sub=st({z:8.5,b:1,f:'E9ECEF',h:'center'}),Rt=st({z:8,b:1,bd:'tbl',...g8}),Vv=st({z:9,bd:'tbr',...g8}),bx=st({z:9,b:1,c:AZ,h:'center',bd:'lrtb',bc:'555555'}),op=st({z:8}),rc=st({z:7.5,b:1,bd:'lrt',...g8}),vc=st({z:9,bd:'lrb',...g8}),vcP=st({z:8,bd:'lrb',...g8}),nt=st({z:9,b:1,h:'center',bd:'lrtb',...g8}),lg=st({z:11,b:1,h:'center',w:1,fm:';;;@'}),vz=st({h:'center',c:'8A8A8A'}),{v,tx,fx,comp,dim,esc,est,pto,lado}=busca('$G$3',z),H=(r,h)=>F.H[r]=h;
    [1,2,3].forEach(r=>H(r,20));logo(F,1,0,6,'org',lg,3);F.un(1,6,12,'CADASTRO DE OBRA DE ARTE CORRENTE\nRELATÓRIO FOTOGRÁFICO DE BUEIRO',st({z:12,b:1,h:'center',w:1}),{h:2});F.un(3,6,12,d.nome,st({z:12,b:1,c:AZ,h:'center'}));logo(F,1,18,6,'emp',lg,3);F.liga('G3',`Bueiros!A${5+Q.indexOf(d)}`,'Ir para a linha deste bueiro');
    H(4,12);H(5,String(DVl.sub).length>42||String(DVl.rod).length>26?26:15);const vcW=st({z:9,bd:'lrb',w:1,...g8}),dt=eN(z.dt)?new Date((z.dt-25569)*864e5).toLocaleDateString('pt-BR',{timeZone:'UTC'}):'–';
    [[0,5,'RODOVIA',DTx('rod')],[5,8,'SUBTRECHO',DTx('sub')],[13,3,'ESTACA',est()],[16,3,'ODÔMETRO',q(`IFERROR(IF(${v('es')}="","–",FIXED((${v('es')}*20+N(${v('em')}))/1000,3)&" km"),"–")`,'–')],[19,5,'DATA DO LEVANTAMENTO',q(`IFERROR(IF(${v('dt')}="","–",RIGHT("0"&DAY(${v('dt')}),2)&"/"&RIGHT("0"&MONTH(${v('dt')}),2)&"/"&YEAR(${v('dt')})),"–")`,dt)]].forEach(([c,w,t,val])=>{F.un(4,c,w,t,rc);F.un(5,c,w,val,vcW)});
    const ln=(r,L,h=15)=>{H(r,h);L.forEach(([c,a,t,b,val])=>{F.un(r,c,a,t,Rt);F.un(r,c+a,b,val,Vv)})};H(6,15);F.un(6,0,24,'CARACTERÍSTICAS',faixa);
    ln(7,[[0,4,'TIPO DA OBRA:',4,tx('sg')],[8,4,'DESCRIÇÃO:',12,tx('ds')]]);ln(8,[[0,4,'Nº DE LINHAS:',4,tx('li')],[8,4,'COMPRIMENTO:',4,comp(' m')],[16,4,'L × H / Ø:',4,dim()]]);ln(9,[[0,4,'FINALIDADE:',4,tx('fi')],[8,4,'LADO MONTANTE:',4,tx('lm')],[16,4,'ESCONSIDADE:',4,esc()]]);ln(10,[[0,4,'COTA EIXO PISTA:',4,fx('Ex',3,' m')],[8,4,'ATERRO NO EIXO:',4,fx('Ae',2,' m')],[16,4,'DECLIVIDADE:',4,fx('de',2,' %')]]);
    H(11,14);F.un(11,0,12,'MONTANTE',sub);F.un(11,12,12,'JUSANTE',sub);[['COTA DO BORDO:','Bm','Bj',3],['ALTURA DO ATERRO:','Am','Aj',2],['COTA DO TOPO:','Tm','Tj',3],['COTA DO FUNDO:','Fm','Fj',3]].forEach(([t,a,b,k],i)=>ln(12+i,[[0,5,t,7,fx(a,k,' m')],[12,5,t,7,fx(b,k,' m')]],14));
    const caixas=(r,c,L,on,p)=>L.forEach((t,i)=>{H(r+i,13.5);F.un(r+i,c,1,on.has(i)?'X':'',bx);if(t.includes('(%)')){F.un(r+i,c+1,5,t,op);F.un(r+i,c+6,6,on.has(i)?p:'',st({z:8.5,b:1,c:AZ}))}else F.un(r+i,c+1,11,t,op)});
    /* Ruim se tiver um item grave ou mais da metade assoreado; Regular se só tiver item leve */
    const cls=(ru,re,bo,R,G,O)=>q(`IF(OR(${ru}),"Ruim",IF(OR(${re}),"Regular",IF(${bo}="X","Bom","–")))`,R?'Ruim':G?'Regular':O?'Bom':'–'),rea=(a,t)=>q(`IF(${a}="Ruim","A avaliar",IF(${a}="–","–","Sim"))`,t==='Ruim'?'A avaliar':t==='–'?'–':'Sim');
    const todos=d.v?.av==='n'&&ve.es,C=d.ok&&ve.es?d.v.c:null,c=marcas(C),on=new Set(c.m.map(k=>M2.cMarca[k]).filter(k=>k!=null));if(todos)on.add(1);
    H(16,15);F.un(16,0,24,'ESTADO DE CONSERVAÇÃO DO CORPO DO BUEIRO',faixa);const nE=M2.e.length;caixas(17,0,M2.e,on,c.p);caixas(17,12,M2.d,new Set([...on].filter(k=>k>=nE).map(k=>k-nE)),'');const cC=i=>i<nE?`$A$${17+i}`:`$M$${17+i-nE}`,tm=(S,L)=>L.some(i=>S.has(i));
    const nC=cls(`${xs(M2.cRuim.map(cC))},AND($A$19="X",$G$19="Acima de 50%")`,xs(M2.cReg.map(cC)),'$A$17',tm(on,M2.cRuim)||c.p===PCT.as3,tm(on,M2.cReg),on.has(0));H(24,16);F.un(24,0,7,'CLASSIFICAÇÃO FINAL DO CORPO:',Rt);F.un(24,7,5,nC,nt);F.un(24,12,8,'EM CONDIÇÕES DE REAPROVEITAMENTO:',Rt);F.un(24,20,4,rea('$H$24',nC.v),nt);
    const nD=M2.disp.length,rC=28+nD,hF=altF(d.ft,420,200,350),T3=[nC.v],SD=[];H(25,14);H(26,11);H(27,14);
    [['MONTANTE','Esquerdo','Direito',0],['JUSANTE','Direito','Esquerdo',12]].forEach(([t,a,b,k],j)=>{
      const P=!d.ok||!ve.es||d.cx&&j?null:d.v[d.cx?'a':j?(d.v.l1==='jus'?'a':'b'):(d.v.l1==='jus'?'b':'a')],m=marcas(P),s=new Set();if(P&&V.cond(P)){s.add(P.s==='ne'?2:d.cx?1:0);m.m.forEach(x=>{if(M2.dMarca[x]!=null)s.add(M2.dMarca[x])})}if(todos)s.add(4);SD.push(s);
      F.un(25,k,12,q(`IFERROR("DISPOSITIVO DE ${t}"&IF(${v('lm')}="${a}"," (LADO ESQUERDO)",IF(${v('lm')}="${b}"," (LADO DIREITO)","")),"DISPOSITIVO DE ${t}")`,`DISPOSITIVO DE ${t}${z.lm===a?' (LADO ESQUERDO)':z.lm===b?' (LADO DIREITO)':''}`),sub);
      const p=j?'qf':'pf',w=j?'j':'m',pv=pto(p);[[0,3,'PONTO',pv,pv.v.length>10?st({z:7,bd:'lrb',w:1,...g8}):vcP],[3,5,'COORDENADA NORTE (m)',fx('N'+w),vc],[8,4,'COORDENADA ESTE (m)',fx('E'+w),vc]].forEach(([cc,l,n_,val,e])=>{F.un(26,k+cc,l,n_,st({z:7,b:1,bd:'lrt',...g8}));F.un(27,k+cc,l,val,e)});if(pv.v.length>10)H(27,20);
      caixas(28,k,M2.disp,s,m.p);const cD=i=>`$${col(k)}$${28+i}`,nn=cls(`${xs(M2.dRuim.map(cD))},AND(${cD(6)}="X",$${col(k+6)}$34="Acima de 50%")`,xs(M2.dReg.map(cD)),cD(3),tm(s,M2.dRuim)||s.has(6)&&m.p===PCT.as3,tm(s,M2.dReg),s.has(3));T3.push(nn.v);
      H(rC,16);F.un(rC,k,4,'CLASSIFICAÇÃO:',Rt);F.un(rC,k+4,3,nn,nt);F.un(rC,k+7,3,'REAPROVEIT.:',Rt);F.un(rC,k+10,2,rea(`$${col(k+4)}$${rC}`,nn.v),st({z:8,b:1,h:'center',bd:'lrtb',...g8}));
      H(rC+2,13);F.un(rC+2,k,12,d.loc?tF(d,j):q(`"${t} · PONTO "&${pv.f}`,`${t} · PONTO ${pv.v}`),sub);H(rC+3,hF);fotoP(F,rC+3,k,12,d,j,vz)});
    H(rC+1,15);F.un(rC+1,0,24,'REGISTRO FOTOGRÁFICO',faixa);const f=rC+4,NC=['$H$24',`$E$${rC}`,`$Q$${rC}`],tem=t=>`OR(${NC.map(a=>`${a}="${t}"`).join(',')})`,cl=T3.includes('Ruim')?'Ruim':T3.includes('Regular')?'Regular':T3.includes('Bom')?'Bom':'–';
    H(f,18);F.un(f,0,7,'CLASSIFICAÇÃO FINAL DO BUEIRO:',Rt);F.un(f,7,5,q(`IF(${tem('Ruim')},"Ruim",IF(${tem('Regular')},"Regular",IF(${tem('Bom')},"Bom","–")))`,cl),st({z:11,b:1,h:'center',bd:'lrtb',...g8}));
    /* solução: pelo que está marcado, no corpo e nos dois dispositivos */
    const dL=[5,6,11],dR=[2,7,8,9,10],cL=[2,3,11],cR=[4,5,9,10,12],cX=[6,7,8,13],ce=(L,M)=>xs([...L.map(cC),...['A','M'].flatMap(k=>M.map(i=>`$${k}$${28+i}`))]),h2=(L,M)=>tm(on,L)||SD.some(s=>tm(s,M)),xR=tm(on,cX),xL=h2(cL,dL),xP=h2(cR,dR),so=cl==='–'?'–':xR?'Reconstruir':xP?xL?'Limpar e reparar':'Reparar':xL?'Limpar':'Manter';
    F.un(f,12,4,'SOLUÇÃO:',Rt);const fs=q(`IF($H$${f}="–","–",IF(OR(${xs(cX.map(cC))}),"Reconstruir",IF(OR(${ce(cR,dR)}),IF(OR(${ce(cL,dL)}),"Limpar e reparar","Reparar"),IF(OR(${ce(cL,dL)}),"Limpar","Manter"))))`,so);F.un(f,16,8,ve.ac?fs:'',nt);
    const ob=obsDe(d);F.H[f+1]=altO(ob,125);F.un(f+1,0,24,`OBS.: ${ob}`,st({z:9,w:1,v:'top'}));H(f+2,26);F.un(f+2,0,12,q(`IFERROR("Vistoriado por: "&${v('op')},"")`,`Vistoriado por: ${z.op}`),st({z:8.5,h:'center',v:'bottom'}));F.un(f+2,12,12,resp(),st({z:8.5,h:'center',v:'bottom'}));
    [[1,0,3,5],[1,6,3,17],[1,18,3,23],[4,0,5,23],[6,0,15,23],[16,0,24,23],[25,0,rC,11],[25,12,rC,23],[rC+1,0,rC+3,11],[rC+1,12,rC+3,23],[f,0,f,23],[f+1,0,f+1,23],[f+2,0,f+2,11],[f+2,12,f+2,23]].forEach(a=>F.moldura(...a));
    F.cond(`H24 E${rC} Q${rC} H${f}`,NOTAS);F.lista(`A17:A23 M17:M23 A28:A${rC-1} M28:M${rC-1}`,'"X"',0);F.lista('G19 G34 S34',`"${LP}"`,0);const s=asp(d.nome)+'!';return{cl:q(`${s}$H$${f}`,cl),so:q(`${s}$Q$${f}&""`,ve.ac?so:'')}}

  const nomeS=String(o.serv||'').replace(/[\/\\:*?"<>|]/g,'').trim(),blob=B.fecha([['_xlnm.Print_Titles',W,`Bueiros!$A:$A,Bueiros!$3:$4`],['_xlnm.Print_Titles',P,'Pontos!$4:$4']]);
  return{nome:`${m1?'Ficha de cadastro de bueiros':'Relatório de bueiros'} - ${nomeS||'serviço'}.xlsx`,blob,faltou,n,celular:nCel}}
window.BUE={planilha};
})();
