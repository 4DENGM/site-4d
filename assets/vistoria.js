/* Vistoria visual de bueiros e galerias: listas de escolha, regras e planilha Excel.
   O mesmo arquivo serve ao app de campo (app/vistoria.js), ao Gerenciador e à função "nuvem" do servidor: altere em assets/ e copie. */
(()=>{
const SEM='Sem condições de avaliar';
const MOT=['Não localizado (só há sinais)','Coberto por terra ou mato','Submerso','Sem acesso','Risco para a equipe','Outro motivo'];
const COND=['Bom','Regular','Ruim',SEM];
const AGUA=['Seco','Água parada','Água corrente'];
const ACAO=['Nenhuma','Limpeza necessária','Reparo necessário','Limpeza e reparo','Substituição','Intervenção urgente'];
/* problema: [nome, gravidade (1 = Regular, 2 = Ruim), ação: l = limpeza | r = reparo | s = substituição | u = urgente]. Quebrado no corpo ou no tubo pede substituição (acaoDe) */
const PROB={as1:['Assoreado até 25%',1,'l'],as2:['Assoreado de 25% a 50%',1,'l'],as3:['Assoreado acima de 50%',2,'l'],so:['Soterrado',2,'l'],ob:['Obstruído',2,'l'],se:['Selado',2,'s'],es:['Estrangulado',2,'s'],tr:['Trincado',1,'r'],qu:['Quebrado',2,'r'],er:['Erosão',2,'r'],de:['Desalinhado',2,'r'],ju:['Juntas abertas',2,'r'],fe:['Ferragem exposta',2,'r'],co:['Corrosão',1,'r'],af:['Aterro afundado',2,'u'],ve:['Necessidade de limpeza',1,'l']};
const NP=['Assoreado','Soterrado','Obstruído','Selado','Estrangulado','Trincado','Quebrado','Erosão','Desalinhado','Juntas abertas','Ferragem exposta','Corrosão','Aterro afundado','Necessidade de limpeza'];
const O_LADO=['as1','as2','as3','so','ob','tr','qu','er','fe','ve'],O_CORPO=['ob','se','as1','as2','as3','es','tr','qu','de','ju','fe','co','af','ve'],O_CAIXA=['as1','as2','as3','so','ob','tr','qu','fe','ve'];
const caixa=t=>t==='Boca de lobo'||t==='Caixa coletora';
/* pt = nome do ponto da coletora na foto deste lado */
const local=()=>({s:'',pr:{}});
/* ponto da coletora como aparece nas planilhas: o do item ou o de cada lado */
const ponto=x=>x.pc||(e(x)&&x.vis.v===2?['a','b'].map(k=>[x.vis[k]?.pt,x.vis.l1?(x.vis.l1==='mon')===(k==='a')?'montante':'jusante':'']).filter(p=>p[0]).map(p=>p[1]&&!caixa(x.tipo)?`${p[0]} (${p[1]})`:p[0]).join(', '):'');
/* a = primeiro lado visitado, b = o outro, c = corpo; l1 diz se o primeiro é montante ou jusante. Trocar o lado só muda l1. */
const novo=()=>({v:2,av:'',mot:'',l1:'',a:local(),b:local(),c:local(),agua:'',acao:''});
const e=x=>!!(x&&x.modo==='v'&&x.vis);
/* cadastro simples: entra na planilha com os dados e as fotos, sem avaliação */
const CAD='Cadastro simples',ficha=x=>e(x)||x.cat==='bu',daFicha=x=>e(x)?n2(x):{...x,modo:'v',vis:{...novo(),av:'c',mot:x.est||'Não informado'}};
/* vistoria gravada na primeira versão (partes separadas) → formato atual */
function n2(x){
  if(!e(x)||x.vis.v===2)return x;
  const o=x.vis,V=novo(),cx=caixa(x.tipo),rp={},pt=o.pt||{};
  V.av=/^Sem/.test(o.sit)?'n':o.sit?'s':'';V.mot=({'Mato alto':MOT[1],'Propriedade fechada':MOT[3]})[o.mot]||o.mot||'';V.l1=cx?'':'mon';V.agua=o.agua||'';V.acao=({Limpeza:ACAO[1],Reparo:ACAO[2]})[o.acao]||o.acao||'';
  const pior=(...L)=>['Ruim','Regular','Bom'].find(c=>L.some(k=>(pt[k]==='Crítico'?'Ruim':pt[k])===c))||'';
  if(cx)V.a.g=pior('gr','cx');else{V.a.g=pior('mb','ma','mc');V.b.g=pior('jb','ja','jc')}V.c.g=pior('co');
  if(o.sit==='Soterrado')(cx?['a']:['a','b']).forEach(k=>V[k].pr.so={u:1});
  for(const k in o.pr||{}){const p=o.pr[k],nk=k==='as'?({'Até 25%':'as1','25% a 50%':'as2','':'as2'})[p.p||'']||'as3':k,on=cx?['a']:({Montante:['a'],Jusante:['b'],'Montante e jusante':['a','b']})[p.o]||['c'];on.forEach((l,i)=>V[l].pr[nk]=i?{u:1}:{});rp[k]=on[0]+'.'+nk}
  const _r=r=>({mon:'a',jus:'b'})[r]||rp[r]||r;
  return{...x,vis:V,_r,fotos:Array.isArray(x.fotos)?x.fotos.map(f=>f.r?{...f,r:_r(f.r)}:f):x.fotos};
}
/* locais avaliados, na ordem: [chave, nome curto, título] */
function locs(x){
  if(caixa(x.tipo))return[['a','Caixa','Grelha e caixa'],['c','Tubo','Tubo de ligação']];
  const l=x.vis.l1,A=l==='jus'?'Jusante':l==='mon'?'Montante':'1º lado',B=l==='jus'?'Montante':l==='mon'?'Jusante':'2º lado';
  return[['a',A,`Boca e ala · ${A}`],['b',B,`Boca e ala · ${B}`],['c','Corpo',x.tipo==='Galeria'?'Corpo da galeria':'Corpo do bueiro']];
}
/* o material do corpo tira o que não existe nele: ferragem só em concreto, corrosão só em metálico. Sem material informado, mostra os dois */
const foraMat=x=>caixa(x.tipo)||!x.mat||x.mat==='Outro'?[]:x.mat==='Concreto'?['co']:/^Met/.test(x.mat)?['fe']:['fe','co'];
/* o que dá para marcar em cada parte, na ordem da tela */
const opcoes=(x,k)=>['bom',...(k==='c'?O_CORPO.filter(p=>x.vis.c.pr[p]||!foraMat(x).includes(p)):caixa(x.tipo)?O_CAIXA:O_LADO),...(k==='c'||caixa(x.tipo)?[]:['ne']),'nv'],SIT={bom:'Bom estado',ne:'Sem boca e ala',nv:SEM},nomeO=p=>PROB[p]?PROB[p][0]:SIT[p];
/* duas marcas que não podem ficar juntas na mesma parte */
const contra=(p,q)=>{const t=(...L)=>L.includes(p)||L.includes(q),d=(a,L)=>p===a&&L.includes(q)||q===a&&L.includes(p);
  return p!==q&&(t('bom','nv','so')||t('se')&&!t('af')||d('ne',['tr','qu','fe'])||d('tr',['qu'])||/^as/.test(p)&&/^as/.test(q))};
/* marca ou desmarca p em L e devolve o que saiu por não combinar */
function marca(L,p){
  delete L.g;delete L.auto;if(L.pr[p]){delete L.pr[p];return[]}if(L.s===p){L.s='';return[]}
  const sai=[...(L.s?[L.s]:[]),...probs(L)].filter(q=>contra(p,q));
  sai.forEach(q=>{if(L.s===q)L.s='';else delete L.pr[q]});if(PROB[p])L.pr[p]={};else L.s=p;return sai}
/* ligação entre as partes: os dois lados soterrados não deixam ver o corpo; selado não tem água corrente */
function ajusta(x){
  const v=x.vis,c=v.c,so=!caixa(x.tipo)&&v.a.pr.so&&v.b.pr.so;
  if(so&&!cond(c)){c.s='nv';c.auto=1}else if(!so&&c.auto){c.s='';delete c.auto}
  if(c.pr.se&&v.agua===AGUA[2])v.agua=''}
const aguas=x=>x.vis.c.pr.se?AGUA.slice(0,2):AGUA;
const probs=L=>Object.keys(PROB).filter(k=>L.pr[k]);
const cond=L=>{const n=Math.max(L.g==='Ruim'?2:L.g==='Regular'?1:0,L.s==='ne'?1:0,...probs(L).map(k=>PROB[k][1]));return n===2?'Ruim':n===1?'Regular':L.s==='nv'?SEM:L.s==='bom'||L.g==='Bom'?'Bom':''};
const texto=L=>L.s==='bom'?'Bom estado':L.s==='nv'?SEM:[...(L.s==='ne'?['Sem boca e ala']:[]),...probs(L).map(k=>PROB[k][0])].join(', ');
const temFoto=(x,r)=>Array.isArray(x.fotos)&&x.fotos.some(f=>f.r===r);
const visto=(x,k)=>!!cond(x.vis[k])||temFoto(x,k);
/* estado final: Bom, Regular ou Ruim, o pior entre os locais. O que não dá para avaliar não conta; se falta olhar alguma parte, é Parcial */
function geral(x){x=n2(x);const v=x.vis;if(v.av==='n')return SEM;if(v.av==='c')return CAD;const L=locs(x).map(l=>cond(v[l[0]]));return L.includes('Ruim')?'Ruim':L.includes('Regular')?'Regular':L.every(c=>c===SEM)?SEM:L.every(c=>c==='Bom'||c===SEM)?'Bom':'Parcial'}
const acaoDe=(k,p)=>p==='qu'&&k==='c'?'s':PROB[p][2];
/* vale a ação mais séria: urgente, substituição, reparo, limpeza; limpeza com reparo viram uma só */
function acaoAuto(x){x=n2(x);const v=x.vis;if(v.av!=='s')return'';const T=new Set();locs(x).forEach(([k])=>{probs(v[k]).forEach(p=>T.add(acaoDe(k,p)));if(v[k].s==='ne')T.add('r')});return T.has('u')?ACAO[5]:T.has('s')?ACAO[4]:T.has('l')&&T.has('r')?ACAO[3]:T.has('r')?ACAO[2]:T.has('l')?ACAO[1]:geral(x)==='Bom'?ACAO[0]:''}
const acao=x=>{x=n2(x);return x.vis.acao||acaoAuto(x)};
/* corpo bom e serviço só na boca e ala */
const soBoca=x=>{x=n2(x);return x.vis.av==='s'&&!caixa(x.tipo)&&cond(x.vis.c)==='Bom'&&['Ruim','Regular'].includes(geral(x))};
function resumo(x){
  x=n2(x);const v=x.vis,g=geral(x);if(v.av==='n')return g+(v.mot?`: ${v.mot.toLowerCase()}`:'');
  const P=locs(x).filter(([k])=>probs(v[k]).length||v[k].s==='ne'||v[k].s==='nv').map(([k,t])=>`${t.toLowerCase()} (${texto(v[k]).toLowerCase()})`),F=locs(x).filter(([k])=>!visto(x,k)).map(l=>'falta '+l[1].toLowerCase());
  return g+([...P,...F].length?`: ${[...P,...F].join('; ')}`:'');
}
function nomeFoto(x,f){x=n2(x);const r=(x._r?x._r(f.r):f.r)||'',[k,p]=r.split('.'),l=locs(x).find(q=>q[0]===k);return l?l[1]+(p&&PROB[p]?` · ${PROB[p][0].toLowerCase()}`:''):'Complementar'}
/* o que falta: lista de [etapa, campo, aviso]. A foto da boca e ala é obrigatória (dá a posição e a metragem); a de cada problema, só quando precisar */
function faltas(x){
  x=n2(x);const v=x.vis,R=[];if(!v.av)return[[0,'av','Escolha se dá para avaliar']];if(v.av==='n')return R;
  locs(x).forEach(([k,t,tt],i)=>{const L=v[k],s=i+1;
    if(k==='a'&&!caixa(x.tipo)&&!v.l1)R.push([s,'l1','Marque se este lado é montante ou jusante']);
    if(k!=='c'&&L.s!=='nv'&&!temFoto(x,k))R.push([s,'ph-'+k,`Tire a foto: ${t.toLowerCase()}`]);
    if(!cond(L))R.push([s,'st-'+k,`Marque como está: ${tt.toLowerCase()}`]);
    if(k==='c'&&!v.agua&&L.s!=='nv')R.push([s,'agua','Escolha a situação da água'])});
  return R;
}
/* só um dos lados foi visitado: devolve a chave do que falta */
const outroLado=x=>{if(!e(x))return'';x=n2(x);if(x.vis.av!=='s'||caixa(x.tipo))return'';const a=visto(x,'a'),b=visto(x,'b');return a&&!b?'b':b&&!a?'a':''};

/* ---------- Excel (.xlsx montado aqui mesmo, sem programa de fora) ---------- */
const COR='1F5A66',CLARO='DCEAEC',LINHA='A9BDC1',EDITA='FFF8E1',NOTA={Bom:['D5EBD8','1E5B2A'],Regular:['FFF0C2','6B4E00'],Ruim:['F4C1BE','8C1610'],Parcial:['DCE6F5','1F4377'],[SEM]:['E1E3E8','3E4350'],[CAD]:['F1F3F4','3E4350']};
const CRC=Uint32Array.from({length:256},(_,i)=>{for(let k=8;k--;)i=i&1?i>>>1^0xEDB88320:i>>>1;return i>>>0});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^c>>>8;return~c>>>0};
function zip(arqs){
  const E=new TextEncoder(),P=[],D=[];let pos=0,tam=0;const H=(n,f)=>{const d=new DataView(new ArrayBuffer(n));let p=0;f((v,b)=>{b===2?d.setUint16(p,v,true):d.setUint32(p,v,true);p+=b});return new Uint8Array(d.buffer)};
  const h=new Date(),dt=(h.getFullYear()-1980)<<9|h.getMonth()+1<<5|h.getDate(),hr=h.getHours()<<11|h.getMinutes()<<5;
  for(const[n,t]of arqs){const N=E.encode(n),B=typeof t==='string'?E.encode(t):t,c=crc(B),meio=w=>{w(20,2);w(0x800,2);w(0,2);w(hr,2);w(dt,2);w(c,4);w(B.length,4);w(B.length,4);w(N.length,2);w(0,2)};
    P.push(H(30,w=>{w(0x04034b50,4);meio(w)}),N,B);const p=pos;D.push(H(46,w=>{w(0x02014b50,4);w(20,2);meio(w);w(0,2);w(0,2);w(0,2);w(0,4);w(p,4)}),N);pos+=30+N.length+B.length;tam+=46+N.length}
  return new Blob([...P,...D,H(22,w=>{w(0x06054b50,4);w(0,2);w(0,2);w(arqs.length,2);w(arqs.length,2);w(tam,4);w(pos,4);w(0,2)})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>{let s='';for(i++;i;i=(i-1)/26|0)s=String.fromCharCode(65+(i-1)%26)+s;return s};
const CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',NS='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"',RL='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='http://schemas.openxmlformats.org/package/2006/relationships';
function estilos(){
  const F=['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'],P=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],B=['<border><left/><right/><top/><bottom/><diagonal/></border>'],NF=[],XF=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const id=(L,x)=>{let i=L.indexOf(x);if(i<0)i=L.push(x)-1;return i},lado=n=>`<${n} style="thin"><color rgb="FF${LINHA}"/></${n}>`;
  const st=({b=0,z=10,c='1B2326',f='',n='',h='left',v='center',w=1,bd=1,i=0}={})=>id(XF,`<xf numFmtId="${n?164+id(NF,n):0}" fontId="${id(F,`<font>${b?'<b/>':''}${i?'<i/>':''}<sz val="${z}"/><color rgb="FF${c}"/><name val="Calibri"/><family val="2"/></font>`)}" fillId="${f?id(P,`<fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor indexed="64"/></patternFill></fill>`):0}" borderId="${bd?id(B,`<border>${['left','right','top','bottom'].map(lado).join('')}<diagonal/></border>`):0}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="${v}"${w?' wrapText="1"':''}/></xf>`);
  const xml=()=>`${CAB}<styleSheet ${NS}>${NF.length?`<numFmts count="${NF.length}">${NF.map((x,i)=>`<numFmt numFmtId="${164+i}" formatCode="${X(x)}"/>`).join('')}</numFmts>`:''}<fonts count="${F.length}">${F.join('')}</fonts><fills count="${P.length}">${P.join('')}</fills><borders count="${B.length}">${B.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${XF.length}">${XF.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles><dxfs count="${Object.keys(NOTA).length}">${Object.values(NOTA).map(([f,c])=>`<dxf><font><b/><color rgb="FF${c}"/></font><fill><patternFill patternType="solid"><fgColor rgb="FF${f}"/><bgColor rgb="FF${f}"/></patternFill></fill></dxf>`).join('')}</dxfs></styleSheet>`;
  return{st,xml};
}
function folha(px){
  const R=[],H=[],M=[],I=[],Q=[],CF=[],DV=[],HL=[];
  const cel=(r,c,v,s,fx)=>{const a=`r="${col(c)}${r}" s="${s}"`,nu=typeof v==='number'&&isFinite(v);(R[r]||(R[r]=[]))[c]=fx?`<c ${a}${nu?'':' t="str"'}><f>${X(fx)}</f><v>${nu?v:X(v??'')}</v></c>`:v==null||v===''?`<c ${a}/>`:nu?`<c ${a}><v>${v}</v></c>`:`<c ${a} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`};
  const une=(r,c,n,v,s,fx,l=1)=>{for(let y=0;y<l;y++)for(let k=0;k<n;k++)cel(r+y,c+k,null,s);cel(r,c,v,s,fx);if(n>1||l>1)M.push(`${col(c)}${r}:${col(c+n-1)}${r+l-1}`)};
  /* imagem k dentro da célula, no meio dela */
  const rica=(r,c,s,k)=>{R[r][c]=`<c r="${col(c)}${r}" s="${s}" t="e" vm="${k}"><v>#VALUE!</v></c>`};
  /* foto dentro de uma caixa de c0 a c0+n colunas na linha r, inteira e centralizada */
  const foto=(r,c0,n,img,txt,l=1)=>{const bw=px.slice(c0,c0+n).reduce((a,b)=>a+b)-16,bh=H.slice(r,r+l).reduce((a,b)=>a+b)/.75-8,k=Math.min(bw/img.w,bh/img.h),w=img.w*k,h=img.h*k;let x=(bw-w)/2+13,c=c0;while(x>=px[c])x-=px[c++];
    I.push({r:r-1,c,x:Math.round(x*9525),y:Math.round(((bh-h)/2+4)*9525),w:Math.round(w*9525),h:Math.round(h*9525),img,txt})};
  const cond=ref=>CF.push(`<conditionalFormatting sqref="${ref}">${Object.keys(NOTA).map((n,i)=>`<cfRule type="cellIs" dxfId="${i}" priority="${CF.length*10+i+1}" operator="equal"><formula>"${X(n)}"</formula></cfRule>`).join('')}</conditionalFormatting>`);
  const lista=(ref,L)=>DV.push(`<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Opção fora da lista" error="Escolha uma das opções da lista." sqref="${ref}"><formula1>"${X(L.join(','))}"</formula1></dataValidation>`);
  const liga=(ref,onde,dica)=>HL.push(`<hyperlink ref="${ref}" location="${X(onde)}" tooltip="${X(dica)}"/>`);
  const xml=({paisagem=0,escala=0,cabe=0,vista='',filtro='',rodape=''}={})=>`${CAB}<worksheet ${NS} xmlns:r="${RL}">${escala?'':'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'}<sheetViews><sheetView showGridLines="0" workbookViewId="0">${vista}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${px.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${(w/7).toFixed(4)}" customWidth="1"/>`).join('')}</cols><sheetData>${R.map((L,r)=>`<row r="${r}"${H[r]?` ht="${H[r]}" customHeight="1"`:''}>${L.filter(Boolean).join('')}</row>`).filter(Boolean).join('')}</sheetData>${filtro?`<autoFilter ref="${filtro}"/>`:''}${M.length?`<mergeCells count="${M.length}">${M.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${CF.join('')}${DV.length?`<dataValidations count="${DV.length}">${DV.join('')}</dataValidations>`:''}${HL.length?`<hyperlinks>${HL.join('')}</hyperlinks>`:''}<printOptions horizontalCentered="1"/><pageMargins left="0.35" right="0.35" top="0.4" bottom="0.5" header="0.2" footer="0.25"/><pageSetup paperSize="${paisagem?8:9}" ${escala?`scale="${escala}"`:cabe?'fitToWidth="1" fitToHeight="1"':'fitToWidth="2" fitToHeight="0"'} orientation="${paisagem?'landscape':'portrait'}"/><headerFooter><oddFooter>&amp;L&amp;8${X(rodape.replace(/&/g,'&&'))}&amp;R&amp;8Página &amp;P de &amp;N</oddFooter></headerFooter>${Q.length?`<rowBreaks count="${Q.length}" manualBreakCount="${Q.length}">${Q.map(r=>`<brk id="${r}" max="16383" man="1"/>`).join('')}</rowBreaks>`:''}${I.length?'<drawing r:id="rId1"/>':''}</worksheet>`;
  return{H,I,Q,cel,une,rica,foto,cond,lista,liga,xml};
}
/* imagem dentro da célula (Excel 365). A = caminhos das imagens; L = [qual imagem, origem: 5 posta na célula, 4 trazida por fórmula] */
function naCelula(A,L){
  const RD='http://schemas.microsoft.com/office/spreadsheetml/2017/richdata',MS='http://schemas.microsoft.com/office/2017/06/relationships/',VE='application/vnd.ms-excel.',n=L.length,B=f=>L.map((_,i)=>f(i)).join('');
  return[['xl/metadata.xml','application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml',RL+'/sheetMetadata',`${CAB}<metadata ${NS} xmlns:xlrd="${RD}"><metadataTypes count="1"><metadataType name="XLRICHVALUE" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1"/></metadataTypes><futureMetadata name="XLRICHVALUE" count="${n}">${B(i=>`<bk><extLst><ext uri="{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}"><xlrd:rvb i="${i}"/></ext></extLst></bk>`)}</futureMetadata><valueMetadata count="${n}">${B(i=>`<bk><rc t="1" v="${i}"/></bk>`)}</valueMetadata></metadata>`],
    ['xl/richData/richValueRel.xml',VE+'richvaluerel+xml','http://schemas.microsoft.com/office/2022/10/relationships/richValueRel',`${CAB}<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="${RL}">${A.map((_,i)=>`<rel r:id="rId${i+1}"/>`).join('')}</richValueRels>`],
    ['xl/richData/_rels/richValueRel.xml.rels','','',`${CAB}<Relationships xmlns="${PR}">${A.map((a,i)=>`<Relationship Id="rId${i+1}" Type="${RL}/image" Target="../media/${a}"/>`).join('')}</Relationships>`],
    ['xl/richData/rdrichvalue.xml',VE+'rdrichvalue+xml',MS+'rdRichValue',`${CAB}<rvData xmlns="${RD}" count="${n}">${L.map(([i,k])=>`<rv s="0"><v>${i}</v><v>${k}</v></rv>`).join('')}</rvData>`],
    ['xl/richData/rdrichvaluestructure.xml',VE+'rdrichvaluestructure+xml',MS+'rdRichValueStructure',`${CAB}<rvStructures xmlns="${RD}" count="1"><s t="_localImage"><k n="_rvRel:LocalImageIdentifier" t="i"/><k n="CalcOrigin" t="i"/></s></rvStructures>`],
    ['xl/richData/rdRichValueTypes.xml',VE+'rdrichvaluetypes+xml',MS+'rdRichValueTypes',`${CAB}<rvTypesInfo xmlns="${RD}2"><global><keyFlags>${['_Self','_DisplayString','_Flags','_Format','_SubLabel','_Attribution','_Icon','_Display','_CanonicalPropertyNames','_ClassificationId'].map((k,i)=>`<key name="${k}">${i?'':'<flag name="ExcludeFromFile" value="1"/>'}<flag name="ExcludeFromCalcComparison" value="1"/></key>`).join('')}</keyFlags></global></rvTypesInfo>`]]}
/* foto menor para o arquivo não pesar */
async function reduz(b){
  const m=await createImageBitmap(b),k=Math.min(1,1000/Math.max(m.width,m.height)),w=Math.round(m.width*k),h=Math.round(m.height*k),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(m,0,0,w,h);m.close();
  const j=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8));return{w,h,u:new Uint8Array(await j.arrayBuffer())};
}
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null};
/* tz: fuso das datas; vazio = o do aparelho */
const serial=(t,tz)=>t?+(Date.parse(new Date(t).toLocaleString('sv-SE',{timeZone:tz}).replace(' ','T')+'Z')/864e5+25569).toFixed(6):null;
const m2=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const dia=(t,tz)=>new Date(t).toLocaleDateString('pt-BR',{timeZone:tz});

/* nome do dispositivo como sai em projeto: BSTC, BDTC, BSCC. Só com linhas e material conhecidos; sem eles, o tipo por extenso */
const LIN=['Simples','Duplo','Triplo','Quádruplo'],TUB='Bueiro tubular',OAC=[TUB,'Bueiro celular','Galeria'];
const disp=(ti,li,ma,di,la,al)=>!ti?'':(LIN.includes(li)&&/^(Con|Met)/.test(ma||'')&&OAC.includes(ti)?`B${li[0]}${ti===TUB?'T':'C'}${ma[0]}`:ti)+(di!=null?` Ø ${m2(di)} m`:la!=null&&al!=null?` ${m2(la)} × ${m2(al)} m`:'');
/* medida da coletora no item (x.rk): {o:'r' RTK ou 'p' pós-processado, h: tipo da altura, só para a conta, mon e jus:{E,N,t topo,f fundo medido,c fundo do tubo}, i declividade, esc, lon} */
const ORIG={r:'RTK',p:'Pós-processado'},CEL='GPS do celular',PAR='Paralelo à pista';

/* o = {itens, serv, mun, cli, fuso, tz, foto(x,f) → Blob, foto pronta {w,h,u} ou nada, anda(feitas,total), nota(faltou) → aviso no Resumo}; cada item leva o nome do operador em x.quem.
   Opcionais: tre, rt, reg (dados do serviço já preenchidos), arq (começo do nome do arquivo), cab {org e emp: {nome, w, h, u, x}} (logos no topo de cada folha),
   ve {co cotas, ca fundo do tubo, es estado, ac ação, ob observação: 0 não mostra}, so2:0 tira a folha das fotos de problemas e complementares */
async function planilha(o){
  const dma=t=>dia(t,o.tz),ve={co:1,ca:1,es:1,ac:1,ob:1,...o.ve},com2=o.so2!==0;
  const IT=o.itens.filter(ficha).map(daFicha),n=IT.length,temCad=IT.some(x=>x.vis.av==='c'),soCad=IT.every(x=>x.vis.av==='c'),temRk=IT.some(x=>x.rk),temC=temRk&&!!ve.co,temT=temC&&!!ve.ca,{st,xml:estXml}=estilos(),midia=[];let faltou=0,feitas=0;
  /* só as fotos que vão aparecer: sem a segunda folha, uma de cada lado */
  const km=x=>x.vis.l1==='jus'?'b':'a',vaga=x=>{const ok=x.vis.av==='s',cx=caixa(x.tipo),PF=!ok?[['','Foto do local'],['','Outra vista']]:cx?[['a','Visão geral'],['','Detalhe']]:[[km(x),'Montante'],[km(x)==='a'?'b':'a','Jusante']],us=PF.map(([k])=>k?x.fotos.find(f=>f.r===k):null);us.forEach((f,j)=>{if(!f&&(cx||!ok))us[j]=x.fotos.find(f=>!us.includes(f)&&(!f.r||!ok))||null});return{PF,us}};
  const img=new Map(),TF=IT.flatMap(x=>(com2?x.fotos:vaga(x).us.filter(Boolean)).map(f=>[x,f])),total=TF.length;let pf=0;
  await Promise.all([0,1,2,3].map(async()=>{while(pf<TF.length){const[x,f]=TF[pf++];let b=null;try{b=await o.foto(x,f);if(b){const m=b.u?{...b}:await reduz(b);m.n=midia.push(m);img.set(f,m)}}catch(er){console.warn('foto',er);b=null}if(!b)faltou++;o.anda?.(++feitas,total)}}));
  const S={tit:st({b:1,z:15,c:'FFFFFF',f:COR,h:'left'}),titD:st({b:1,z:13,c:'FFFFFF',f:COR,h:'right'}),sec:st({b:1,z:10,c:COR,f:CLARO}),rot:st({z:9,c:'54666A'}),val:st({b:1}),valC:st({b:1,h:'center'}),cabC:st({b:1,z:9,c:'FFFFFF',f:COR,h:'center'}),n2:st({b:1,n:'#,##0.00'}),n0:st({b:1,n:'0" m"'}),dt:st({b:1,n:'dd/mm/yyyy hh:mm'}),cx:st({h:'center',c:'8A979A'}),leg:st({z:9,h:'center',c:'54666A'}),obs:st({v:'top'}),tx:st({}),nota:st({z:8.5,c:'54666A',bd:0,i:1}),ass:st({z:9,h:'center',v:'bottom',c:'54666A'}),
    ed:st({b:1,f:EDITA}),l:st({z:9}),lc:st({z:9,h:'center'}),lb:st({z:9,b:1,h:'center'}),l2:st({z:9,n:'#,##0.00',h:'right'}),l3:st({z:9,n:'#,##0.000',h:'right'}),l0:st({z:9,n:'0',h:'center'}),lg:st({z:9,n:'0.000000',h:'right'}),ld:st({z:9,n:'dd/mm/yyyy hh:mm',h:'center'}),q:st({b:1,h:'center',n:'0;-0;"–"'}),qm:st({b:1,h:'center',n:'General;-General;"–"'}),me:st({z:9,b:1,h:'center',f:EDITA}),id:st({z:9,b:1,h:'center',c:'0B5CAD'}),
    c2:st({b:1,h:'center',n:'#,##0.00'}),c3:st({b:1,h:'center',n:'#,##0.000'}),pc:st({b:1,n:'0.00" %"'}),gr:st({b:1,n:'0"°"'}),cap:st({z:7.5,h:'center',v:'top',c:'7A888B',bd:0}),lgT:st({b:1,z:14,h:'center',c:COR,bd:0}),topT:st({b:1,z:13,h:'center',v:'bottom',c:COR,bd:0}),topS:st({z:9.5,h:'center',v:'top',c:'54666A',bd:0}),
    tot:st({b:1,f:CLARO}),totQ:st({b:1,h:'center',f:CLARO,n:'0'}),totM:st({b:1,h:'center',f:CLARO}),g0:st({b:1,z:20,h:'center',n:'0'}),...Object.fromEntries(['Bom','Regular','Ruim'].map(g=>['g'+g,st({b:1,z:20,h:'center',n:'0',f:NOTA[g][0],c:NOTA[g][1]})]))};
  const TT=o.cab?'RELATÓRIO DE BUEIROS E GALERIAS':`RELATÓRIO GERAL · ${soCad?'CADASTRO':'VISTORIA VISUAL'} DE BUEIROS E GALERIAS`;
  const LC=[],LG=o.cab&&['org','emp'].map(k=>{const L=o.cab[k];if(!L)return null;let m=null;if(L.u){m={w:L.w,h:L.h,u:L.u,x:L.x};m.n=midia.push(m);m.k=LC.push(m)}return{t:L.nome||'',m}});
  /* logos no topo, dentro da célula: contratante à esquerda e empresa à direita, com o nome do serviço no meio. Sem imagem, entra o nome */
  const topo=(F,fx)=>{if(!LG)return 1;F.H[1]=28;F.H[2]=26;F.H[3]=13;[[0,LG[0],'Contratante'],[9,LG[1],'Elaborado por']].forEach(([c,L,t])=>{F.une(1,c,3,L&&!L.m?L.t:null,S.lgT,'',2);if(L?.m)F.rica(1,c,S.lgT,L.m.k);F.une(3,c,3,L?t:null,S.cap)});
    F.une(1,3,6,TT,S.topT);F.une(2,3,6,[o.serv,o.tre].filter(Boolean).join(' · '),S.topS,fx,2);return 4};

  /* uma aba por bueiro, com o nome do item; se dois operadores usaram o mesmo número, entram as iniciais */
  const RG="'Relatório geral'!",usados=new Set(['relatório geral','lista']),ABA=IT.map((x,i)=>{
    const b=String(x.id||'').replace(/[\[\]:*?\/\\']/g,'').trim().slice(0,22)||`Item ${i+1}`,ini=String(x.quem||'').split(/\s+/).filter(Boolean).map(p=>p[0].toUpperCase()).join('').replace(/[^A-ZÀ-Ý]/g,'').slice(0,3),p=IT.filter(y=>y.id===x.id).length>1&&ini?`${b}-${ini}`:b;
    let n=p,k=2;while(usados.has(n.toLowerCase()))n=`${p} (${k++})`;usados.add(n.toLowerCase());return n});

  /* ---- Lista: uma linha por dispositivo, com listas de escolha para o ajuste no escritório ---- */
  const temCx=IT.some(x=>caixa(x.tipo)),temBu=IT.some(x=>!caixa(x.tipo)),PT=!ve.es?[]:[...(temBu?[['mon','Boca e ala montante'],['jus','Boca e ala jusante']]:[]),...(temCx?[['cx','Grelha e caixa']]:[]),['co',temBu?'Corpo do bueiro':'Tubo de ligação']];
  /* montante, jusante, caixa ou corpo → local gravado; vazio quando não se aplica ao tipo */
  const onde=(x,q)=>x.vis.av!=='s'?'':q==='co'?'c':caixa(x.tipo)?(q==='cx'?'a':''):q==='cx'?'':(x.vis.l1==='jus')===(q==='mon')?'b':'a';
  /* a posição de cada boca é a da coletora; sem ela, a da foto */
  const lc=(x,q)=>{const k=onde(x,q);return k?x.vis[k]:null},pos=(x,q,c)=>{if(x.rk?.[q])return x.rk[q][c];const k=onde(x,q),f=k&&x.fotos.find(f=>f.r===k);return f&&f[c]!=null?f[c]:null},da=(x,v)=>x.vis.av==='n'&&!x.rk?'':v,rk=(x,q,c)=>x.rk?.[q]?.[c]??null;
  /* metragem linear: distância entre as duas bocas, em metro inteiro; o escritório escreve por cima */
  const reta=x=>{const p=[['mon','E'],['jus','E'],['mon','N'],['jus','N']].map(([q,c])=>pos(x,q,c));return p.some(v=>v==null)?null:Math.hypot(p[0]-p[1],p[2]-p[3])},met=x=>Math.round(reta(x)??0)||null,semMet=x=>caixa(x.tipo)||x.vis.av==='n'&&!x.rk?'':'A informar',GPS='Estimada pelo GPS',ESC='Informada no escritório',duas=x=>x.rk?.mon&&x.rk?.jus,orM=x=>duas(x)?x.rk.o==='p'?'Medida pós-processada':'Medida com RTK':GPS;
  const orC=x=>{const c=x.acc==null||x.acc===''?CEL:`${CEL}, ± ${x.acc} m`;if(!x.rk)return x.E==null?'':c;if(x.rk.um)return`${ORIG[x.rk.o]}, uma boca só`;const q=x.rk.mon?'jus':'mon',N={mon:'montante',jus:'jusante'};return duas(x)||pos(x,q,'E')==null?ORIG[x.rk.o]:`${ORIG[x.rk.o]} na ${N[q==='jus'?'mon':'jus']}, celular na ${N[q]}`};
  /* fundo do tubo: o medido, se está limpo; com assoreamento, topo menos diâmetro. A conta vai na planilha quando dá o mesmo valor da coletora */
  const DI=x=>x.tipo===TUB?num(x.dia==='Outro'?x.diaO:x.dia):null,LA=x=>x.tipo===TUB?null:num(x.lar),AL=x=>x.tipo===TUB?null:num(x.alt),fundo=(x,q)=>{const t=rk(x,q,'t'),f=rk(x,q,'f'),d=DI(x)??AL(x);return t!=null&&d!=null?f==null||f-(t-d)>.05?t-d:f:f};
  const dec=x=>{const d=reta(x),a=rk(x,'mon','c'),b=rk(x,'jus','c');return x.rk?.i==null||d==null||d<=1||a==null||b==null?x.rk?.i??null:+((a-b)/d*100).toFixed(2)};
  const sN=x=>x.rk?'l3':'l2',G=(t,L)=>{L=L.filter(Boolean);if(L.length)L[0][5]=t;return L};
  const COL=[
    ...G('IDENTIFICAÇÃO',[['fi','Ficha',46,'lb',(x,i)=>i+1],['id','Item',62,'id',x=>x.id],['sg','Dispositivo',132,'lc',x=>da(x,disp(x.tipo,x.lin,x.mat,DI(x),LA(x),AL(x)))],['dt','Data e hora',104,'ld',x=>serial(x.t,o.tz)],['ti','Tipo',104,'l',x=>da(x,x.tipo)],['li','Linhas',62,'lc',x=>da(x,x.lin)],
      ['di','Diâmetro (m)',66,'l2',x=>da(x,DI(x))],['la','Largura (m)',60,'l2',x=>da(x,LA(x))],['al','Altura (m)',60,'l2',x=>da(x,AL(x))],['ma','Material',84,'lc',x=>da(x,x.mat)]]),
    ...G('LOCALIZAÇÃO',[['E','E (m)',86,sN,x=>x.E??null],['N','N (m)',96,sN,x=>x.N??null],['lat','Latitude',80,'lg',x=>x.la==null?null:+x.la.toFixed(7)],['lon','Longitude',80,'lg',x=>x.lo==null?null:+x.lo.toFixed(7)],['or','Origem da coordenada',130,'lc',orC],
      ...(temBu?[['Em','E montante (m)',86,sN,x=>pos(x,'mon','E')],['Nm','N montante (m)',96,sN,x=>pos(x,'mon','N')],['Ej','E jusante (m)',86,sN,x=>pos(x,'jus','E')],['Nj','N jusante (m)',96,sN,x=>pos(x,'jus','N')]]:[])]),
    ...G('COTAS',temC?[['Tm','Topo montante (m)',78,'l3',x=>rk(x,'mon','t')],['Fm','Fundo medido montante (m)',78,'l3',x=>rk(x,'mon','f')],temT&&['Cm','Fundo do tubo montante (m)',78,'l3',x=>rk(x,'mon','c')],['Tj','Topo jusante (m)',78,'l3',x=>rk(x,'jus','t')],['Fj','Fundo medido jusante (m)',78,'l3',x=>rk(x,'jus','f')],temT&&['Cj','Fundo do tubo jusante (m)',78,'l3',x=>rk(x,'jus','c')]]:[]),
    ...G('MEDIDAS',[['me','Metragem linear (m)',84,'me',met],['om','Origem da metragem',150,'lc',x=>met(x)==null?semMet(x):orM(x)],temRk&&['de','Declividade (%)',84,'l2',dec],temRk&&['es','Esconsidade (graus)',96,'lc',x=>x.rk?.lon?PAR:x.rk?.esc??null]]),
    ...G('AVALIAÇÃO',ve.es?[['si','Situação',150,'lc',x=>x.vis.av==='n'?SEM:x.vis.av==='c'?CAD:'Avaliado'],['mo',temCad?'Motivo ou estado informado':'Motivo',150,'lc',x=>x.vis.av==='s'?'':x.vis.mot],...PT.map(([k,t])=>['p_'+k,t,146,'lc',x=>{const L=lc(x,k);return L?cond(L):''}]),['ge','Estado final',150,'lb',geral]]:[]),
    ...G('O QUE FOI VISTO',PT.map(([k,t])=>['t_'+k,(k==='co'?'Visto no ':'Visto na ')+t.toLowerCase(),170,'l',x=>{const L=lc(x,k);return L?texto(L):''}])),
    ...G('CONCLUSÃO',[ve.es&&['ag','Água',84,'lc',x=>x.vis.av==='s'?x.vis.agua:''],ve.ac&&['ac','Ação sugerida',130,'lc',acao],ve.ob&&['ob','Observação',240,'l',x=>x.obs],['op','Vistoriado por',104,'l',x=>x.quem],['po','Ponto da coletora',74,'lc',ponto],com2&&['fo','Fotos',50,'l0',x=>x.fotos.length]])];
  const K=Object.fromEntries(COL.map((c,i)=>[c[0],col(i)])),L1=3,L2=n+2,W=folha(COL.map(c=>c[2])),faixa=k=>`${K[k]}${L1}:${K[k]}${L2}`;
  W.H[1]=18;W.H[2]=40;COL.forEach((c,i)=>{if(c[5]){let j=i+1;while(j<COL.length&&!COL[j][5])j++;W.une(1,i,j-i,c[5],S.sec)}W.cel(2,i,c[1],S.cabC)});
  const p0=ve.es?K['p_'+PT[0][0]]:'',p1=ve.es?K['p_'+PT[PT.length-1][0]]:'';
  IT.forEach((x,i)=>{const r=L1+i,tm=Math.max(ve.ob?String(x.obs||'').length/44:0,...PT.map(([k])=>{const L=lc(x,k);return L?texto(L).length/30:0}));W.H[r]=Math.max(18,Math.min(120,Math.ceil(tm)*12.5+4));
    const P=`${p0}${r}:${p1}${r}`,q=locs(x).length,c=k=>K[k]+r,dd=`SQRT((${c('Em')}-${c('Ej')})^2+(${c('Nm')}-${c('Nj')})^2)`,bu=temBu&&!caixa(x.tipo);
    const fundoFx=(q,C,T,F)=>{const v=rk(x,q,'c'),j=fundo(x,q);return x.rk&&v!=null&&j!=null&&Math.abs(v-j)<.002?(D=>`IF(AND(ISNUMBER(${c(T)}),ISNUMBER(${D})),IF(OR(NOT(ISNUMBER(${c(F)})),${c(F)}-(${c(T)}-${D})>0.05),${c(T)}-${D},${c(F)}),IF(ISNUMBER(${c(F)}),${c(F)},""))`)(c(x.tipo===TUB?'di':'al')):''};
    const FX={ge:()=>`IF(${c('si')}<>"Avaliado",${c('si')},IF(COUNTIF(${P},"Ruim")>0,"Ruim",IF(COUNTIF(${P},"Regular")>0,"Regular",IF(COUNTIF(${P},"${SEM}")=${q},"${SEM}",IF(COUNTIF(${P},"Bom")+COUNTIF(${P},"${SEM}")=${q},"Bom","Parcial")))))`,
      me:()=>bu?`IF(COUNT(${c('Em')}:${c('Nj')})=4,IF(ROUND(${dd},0)>0,ROUND(${dd},0),""),"")`:'',
      om:()=>`IF(${c('me')}="","${semMet(x)}",IF(_xlfn.ISFORMULA(${c('me')}),"${orM(x)}","${ESC}"))`,
      sg:()=>x.vis.av==='n'&&!x.rk?'':`IF(AND(OR(${LIN.map(l=>`${c('li')}="${l}"`).join(',')}),OR(LEFT(${c('ma')},3)="Con",LEFT(${c('ma')},3)="Met"),OR(${OAC.map(t=>`${c('ti')}="${t}"`).join(',')})),"B"&LEFT(${c('li')},1)&IF(${c('ti')}="${TUB}","T","C")&LEFT(${c('ma')},1),${c('ti')}&"")&IF(ISNUMBER(${c('di')})," Ø "&FIXED(${c('di')},2)&" m",IF(AND(ISNUMBER(${c('la')}),ISNUMBER(${c('al')}))," "&FIXED(${c('la')},2)&" × "&FIXED(${c('al')},2)&" m",""))`,
      Cm:()=>fundoFx('mon','Cm','Tm','Fm'),Cj:()=>fundoFx('jus','Cj','Tj','Fj'),
      de:()=>temT&&bu&&dec(x)!=null&&duas(x)&&rk(x,'mon','c')!=null&&rk(x,'jus','c')!=null?`IF(AND(COUNT(${c('Em')}:${c('Nj')})=4,COUNT(${c('Cm')},${c('Cj')})=2),IF(${dd}>1,ROUND((${c('Cm')}-${c('Cj')})/${dd}*100,2),""),"")`:''};
    COL.forEach((k,j)=>W.cel(r,j,k[4](x,i),S[typeof k[3]==='function'?k[3](x):k[3]],FX[k[0]]?.()||''));W.liga(c('id'),`'${ABA[i]}'!A1`,'Abrir a aba deste item')});
  if(ve.es){W.lista(faixa('si'),['Avaliado',SEM,...(temCad?[CAD]:[])]);if(!temCad)W.lista(faixa('mo'),MOT);W.lista(`${p0}${L1}:${p1}${L2}`,COND);W.lista(faixa('ag'),AGUA)}
  if(ve.ac)W.lista(faixa('ac'),ACAO);W.lista(faixa('li'),LIN);W.lista(faixa('ma'),['Concreto','PEAD','Metálico (chapa)','Alvenaria','Outro']);if(temRk)W.lista(faixa('es'),[0,15,30,45,60,PAR]);
  if(ve.es){W.cond(`${p0}${L1}:${p1}${L2}`);W.cond(faixa('ge'));W.cond(faixa('si'))}

  /* ---- Relatório geral: dados do serviço, preenchidos uma vez, quantidades e metragem ---- */
  const A=folha(Array(12).fill(60)),D={},Li=k=>`Lista!$${K[k]}$${L1}:$${K[k]}$${L2}`;let r=topo(A,'$D$5&IF($D$6="",""," · "&$D$6)');
  if(!LG){A.H[r]=30;A.une(r++,0,12,TT,S.tit)}
  A.une(r++,0,12,'DADOS DO SERVIÇO',S.sec);
  const ts=IT.map(x=>x.t).filter(Boolean),a0=ts.length?dma(Math.min(...ts)):'',a1=ts.length?dma(Math.max(...ts)):'';
  [['serv','Serviço',o.serv],['tre','Trecho',o.tre||''],['mun','Município',o.mun],['cli','Contratante',o.cli],['per','Período da vistoria',a0===a1?a0:`${a0} a ${a1}`],['eq','Vistoriado por',[...new Set(IT.map(x=>x.quem).filter(Boolean))].join(', ')],['rt','Responsável técnico',o.rt||''],['reg','Registro profissional',o.reg||''],['ref','Referencial',`SIRGAS 2000 / UTM, fuso ${o.fuso||21}S`]].forEach(([k,t,v])=>{A.H[r]=18;A.une(r,0,3,t,S.rot);A.une(r,3,9,v,S.ed);D[k]=[`${RG}$D$${r}`,v||''];r++});
  const fxS=`${D.serv[0]}&IF(${D.tre[0]}="",""," · "&${D.tre[0]})`;

  const quantos=g=>IT.filter(x=>geral(x)===g).length,conta=(t,v,fx)=>{A.H[r]=16;A.une(r,0,9,t,S.rot);A.une(r++,9,3,v,S.q,fx)};
  r++;
  if(ve.es){A.une(r++,0,12,'QUANTIDADE DE BUEIROS LEVANTADOS',S.sec);
  [['Total',n,`COUNT(${Li('fi')})`,'g0'],...[['Bons','Bom'],['Regulares','Regular'],['Ruins','Ruim']].map(([t,g])=>[t,quantos(g),`COUNTIF(${Li('ge')},"${g}")`,'g'+g])].forEach(([t,v,fx,s],i)=>{A.une(r,i*3,3,t,S.cabC);A.une(r+1,i*3,3,v,S[s],fx)});A.H[r]=18;A.H[r+1]=36;r+=2;
  [['Avaliação parcial (falta ver alguma parte)','Parcial'],[SEM,SEM],...(temCad?[['Cadastro simples, sem avaliação',CAD]]:[])].forEach(([t,g])=>conta(t,quantos(g),`COUNTIF(${Li('ge')},"${g}")`));r++}

  /* uma linha por diâmetro ou seção; o que o escritório mudar para outra medida cai na linha "Outra medida" */
  A.une(r++,0,12,'QUANTIDADE E METRAGEM POR DIÂMETRO OU SEÇÃO',S.sec);A.H[r]=18;A.une(r,0,6,'Bueiro',S.cabC);A.une(r,6,3,'Quantidade',S.cabC);A.une(r++,9,3,'Metragem linear (m)',S.cabC);
  const vCol=(x,k)=>COL.find(c=>c[0]===k)[4](x,0),MD=IT.map(x=>({ti:vCol(x,'ti'),di:vCol(x,'di'),la:vCol(x,'la'),al:vCol(x,'al'),me:met(x)||0})),tub=MD.some(m=>m.ti===TUB),soma=L=>L.reduce((a,m)=>a+m.me,0),as=t=>String(t).replace(/"/g,'""');
  const GR=[...(tub?[...new Set([.3,.4,.6,.8,1,1.2,1.5,2,...MD.map(m=>m.di).filter(d=>typeof d==='number')])].sort((a,b)=>a-b).map(d=>[`Bueiro tubular Ø ${m2(d)} m`,m=>m.di===d,[['di',d]]]):[]),
    ...[...new Map(MD.filter(m=>m.ti&&typeof m.la==='number'&&typeof m.al==='number').map(m=>[`${m.ti}|${m.la}|${m.al}`,m])).values()].sort((a,b)=>a.ti<b.ti?-1:a.ti>b.ti?1:a.la-b.la||a.al-b.al).map(g=>[`${g.ti} ${m2(g.la)} × ${m2(g.al)} m`,m=>m.ti===g.ti&&m.la===g.la&&m.al===g.al,[['ti',`"${as(g.ti)}"`],['la',g.la],['al',g.al]]])];
  const g0=r;let gq=0,gm=0;
  GR.forEach(([t,f,C])=>{const L=MD.filter(f),cr=C.map(([k,v])=>`${Li(k)},${v}`).join(',');gq+=L.length;gm+=soma(L);A.H[r]=16;A.une(r,0,6,t,S.rot);A.une(r,6,3,L.length,S.q,`COUNTIFS(${cr})`);A.une(r++,9,3,soma(L),S.qm,`SUMIFS(${Li('me')},${cr})`)});
  const menos=c=>r>g0?`-SUM(${c}${g0}:${c}${r-1})`:'';
  A.H[r]=16;A.une(r,0,6,'Outra medida ou medida não informada',S.rot);A.une(r,6,3,n-gq,S.q,`G${r+1}${menos('G')}`);A.une(r,9,3,soma(MD)-gm,S.qm,`J${r+1}${menos('J')}`);r++;
  A.H[r]=18;A.une(r,0,6,'Total',S.tot);A.une(r,6,3,n,S.totQ,`COUNT(${Li('fi')})`);A.une(r++,9,3,soma(MD),S.totM,`SUM(${Li('me')})`);
  const nGps=IT.filter(x=>met(x)!=null&&!duas(x)).length;
  conta('Bueiros com metragem ainda estimada pelo GPS do celular',nGps,`COUNTIF(${Li('om')},"${GPS}")`);
  conta('Bueiros sem metragem, a informar no escritório',IT.filter(x=>met(x)==null&&semMet(x)).length,`COUNTIF(${Li('om')},"A informar")`);

  const meio=NP.length/2,tudo=x=>PT.map(([k])=>{const L=lc(x,k);return L?texto(L):''}).join('|').toLowerCase();
  if(ve.ac){r++;A.une(r++,0,12,'AÇÃO SUGERIDA (quantidade de bueiros)',S.sec);
  for(let i=0;i<3;i++){A.H[r]=16;[0,6].forEach((c,j)=>{const a=ACAO[i+j*3];A.une(r,c,4,a,S.rot);A.une(r,c+4,2,IT.filter(x=>acao(x)===a).length,S.q,`COUNTIF(${Li('ac')},"${a}")`)});r++}}
  if(ve.es){if(temBu)conta('Corpo do bueiro bom, com serviço só na boca e ala',IT.filter(x=>soBoca(x)||(caixa(x.tipo)&&cond(x.vis.c)==='Bom'&&['Ruim','Regular'].includes(geral(x)))).length,`COUNTIFS(${Li('ge')},"Ruim",${Li('p_co')},"Bom")+COUNTIFS(${Li('ge')},"Regular",${Li('p_co')},"Bom")`);
  r++;A.une(r++,0,12,'PROBLEMAS ENCONTRADOS (quantidade de bueiros)',S.sec);
  for(let i=0;i<meio;i++){A.H[r]=16;[0,6].forEach((c,j)=>{const t=NP[i+j*meio];A.une(r,c,4,t,S.rot);A.une(r,c+4,2,IT.filter(x=>tudo(x).includes(t.toLowerCase())).length,S.q,`SUMPRODUCT(--ISNUMBER(SEARCH("${t}",${PT.map(p=>Li('t_'+p[0])).join('&"|"&')})))`)});r++}}
  const nRk=IT.filter(x=>x.rk).length;
  r++;[(nGps||!temRk)&&'Metragem linear: enquanto não for corrigida, é a distância entre as fotos de montante e jusante, com o GPS do celular, em metro inteiro. Não use para medição. Corrija na aba Lista, coluna Metragem linear: a aba do bueiro e este relatório mudam sozinhos.',temRk&&`Comprimento em metro inteiro, entre as duas bocas.${ve.co?' A declividade usa a distância exata.':''} Correções na aba Lista mudam a aba do bueiro e este relatório.`,
    temT&&`Fundo do tubo: é o fundo medido quando está limpo; com assoreamento, é a cota do topo menos o diâmetro.${IT.some(x=>x.rk?.lin>1)?' Com mais de uma linha, a cota é a média das linhas.':''}`,ve.es&&'Vistoria visual de campo, sem ensaios e sem cálculo estrutural. Não substitui a inspeção de engenharia.',
    !temRk?'Coordenadas obtidas com o celular, na precisão indicada em cada ficha, e por isso sem cota. Para projeto, use o ponto medido com GNSS e processado.':nRk<n?`${nRk} de ${n} com coordenada medida com GNSS. Nos demais, a coordenada é do celular, na precisão indicada na ficha, e por isso sem cota.`:'',
    ve.es&&'O estado final é o pior entre boca e ala montante, boca e ala jusante e corpo. O que não deu para avaliar não entra na conta. Parcial: está bom no que foi visto, mas falta olhar alguma parte.',o.nota?.(faltou)].filter(Boolean).forEach(t=>{A.H[r]=t.length>230?38:26;A.une(r++,0,12,t,S.nota)});

  const nomeS=String(o.serv||'').replace(/[\/\\:*?"<>|]/g,'').trim(),rod=`${o.cab?'Relatório de bueiros':soCad?'Cadastro':'Vistoria visual'} · ${nomeS}`;

  /* ---- Fichas: uma aba por bueiro, ligada à Lista pelo número da ficha ---- */
  const abas=IT.map((x,i)=>{
    const F=folha(Array(12).fill(60)),fora=[];r=topo(F,fxS);
    const v=x.vis,ok=v.av==='s',cad=v.av==='c',cx=caixa(x.tipo),tem=ok||cad||x.rk,chave=`$L$${r}`,ax=k=>`INDEX(${Li(k)},MATCH(${chave},${Li('fi')},0))`,cm=Object.fromEntries(COL.map(c=>[c[0],c[4](x,i)]));
    const puxa=(rr,c,w,k,s)=>{if(!K[k])return F.une(rr,c,w,'–',s||S.val);const q=cm[k];F.une(rr,c,w,q==null||q===''?'–':q,s||S.val,`IFERROR(IF(${ax(k)}="","–",${ax(k)}),"–")`)},par=(rr,c,t,k,s,a=2,b=4)=>{F.une(rr,c,a,t,S.rot);puxa(rr,c+a,b,k,s)},sec=t=>{F.H[r]=16;F.une(r++,0,12,t,S.sec)};
    const doResumo=(rr,c,t,k)=>{F.une(rr,c,2,t,S.rot);F.une(rr,c+2,4,D[k][1]||'–',S.val,`IF(${D[k][0]}="","–",${D[k][0]})`)};let ns=1;
    F.H[r]=28;F.une(r,0,9,[x.id,cm.sg].filter(Boolean).join(' · '),S.tit,`IFERROR(${ax('id')}&IF(${ax('sg')}="",""," · "&${ax('sg')}),"–")`);F.une(r,9,2,'Ficha nº',S.titD);F.cel(r,11,i+1,S.titD);F.liga(`A${r}`,`Lista!A${L1+i}`,'Ir para a linha deste bueiro na Lista');r++;
    sec(`${ns++}. IDENTIFICAÇÃO`);doResumo(r,0,'Serviço','serv');doResumo(r++,6,'Trecho','tre');doResumo(r,0,'Município','mun');doResumo(r++,6,'Contratante','cli');par(r,0,'Data e hora','dt',S.dt);par(r++,6,'Ponto coletora','po');
    if(tem){sec(`${ns++}. CARACTERÍSTICAS`);par(r,0,'Tipo','ti');par(r++,6,'Material','ma');par(r,0,'Linhas','li');const a=cm.di,b=cm.la,c=cm.al,num2=k=>`ISNUMBER(${ax(k)})`;
      F.une(r,6,2,x.tipo===TUB?'Diâmetro':'Seção (L × A)',S.rot);F.une(r++,8,4,a!=null&&a!==''?`${m2(a)} m`:b!=null&&b!==''&&c!=null&&c!==''?`${m2(b)} × ${m2(c)} m`:'–',S.val,`IFERROR(IF(${num2('di')},FIXED(${ax('di')},2)&" m",IF(AND(${num2('la')},${num2('al')}),FIXED(${ax('la')},2)&" × "&FIXED(${ax('al')},2)&" m","–")),"–")`);
      if(!cx){par(r,0,'Comprimento','me',S.n0);if(temRk){par(r++,6,'Declividade','de',S.pc);par(r,0,'Esconsidade','es',S.gr)}par(r++,6,'Medição','om')}}
    /* posição de cada boca e, com a coletora, as cotas */
    sec(`${ns++}. LOCALIZAÇÃO${temC?' E COTAS':''}`);const LD=x.rk?.um?[['Boca medida','m','mon']]:!cx&&(ok||x.rk)?[['Montante','m','mon'],['Jusante','j','jus']]:[['Local','','']],lar=temT?[2,2,2,2,2,2]:temC?[2,3,3,2,2]:[2,5,5],cab=['','Este (m)','Norte (m)',...(temC?['Cota de topo (m)','Fundo medido (m)',...(temT?['Fundo do tubo (m)']:[])]:[])],c0=j=>lar.slice(0,j).reduce((a,b)=>a+b,0);
    F.H[r]=16;cab.forEach((t,j)=>F.une(r,c0(j),lar[j],t,S.cabC));r++;const lc={};LD.forEach(([t,l,q])=>{if(q)lc[q]=r;F.H[r]=17;const s3=x.rk&&(!q||x.rk[q])?S.c3:S.c2;F.une(r,0,2,t,S.rot);(l?['E'+l,'N'+l,'T'+l,'F'+l,'C'+l]:['E','N','-','-','-']).slice(0,lar.length-1).forEach((k,j)=>puxa(r,c0(j+1),lar[j+1],k,j<2?s3:S.c3));r++});
    F.H[r]=cm.or.length>26?26:15;par(r,0,'Coordenadas','or');F.une(r,6,2,'Referencial',S.rot);F.une(r++,8,4,D.ref[1],S.val,D.ref[0]);
    /* montante à esquerda e jusante à direita; vaga sem foto recebe uma complementar */
    const{PF,us}=vaga(x);
    const dep=[];let rf=0;if(ok||us.some(Boolean)){sec(`${ns++}. REGISTRO FOTOGRÁFICO`);rf=r;F.H[r]=204;[0,1].forEach(j=>{const f=us[j],m=f&&img.get(f),t=f&&ok&&!f.r?'Complementar':PF[j][1];F.une(r,j*6,6,m?null:f?'Foto não disponível nesta cópia':'Sem foto',S.cx);if(m)dep.push([m,j,`${x.id} ${t}`]);const q=['mon','jus'][j],l='mj'[j],e=cm['E'+l],n=cm['N'+l],cN={2:'E',3:'F',5:'H'}[lar[1]],rt=f&&f.r&&x.rk?.[q]&&!x.rk.um&&lc[q]&&+e&&+n;if(rt){const m3=v=>(+v).toLocaleString('pt-BR',{minimumFractionDigits:3,maximumFractionDigits:3});F.une(r+1,j*6,6,`${t} · E ${m3(e)} · N ${m3(n)}`,S.leg,`IFERROR("${t} · E "&FIXED(C${lc[q]},3)&" · N "&FIXED(${cN}${lc[q]},3),"${t}")`)}else F.une(r+1,j*6,6,t,S.leg)});r+=2}
    if(com2)x.fotos.filter(f=>!us.includes(f)).forEach(f=>fora.push(f));
    if(ve.es){sec(`${ns++}. AVALIAÇÃO`);
    if(ok){F.une(r,0,3,'Local',S.cabC);F.une(r,3,3,'Condição',S.cabC);F.une(r++,6,6,'O que foi visto',S.cabC);const p2=r;
      (cx?[['cx','Grelha e caixa'],['co','Tubo de ligação']]:[['mon','Boca e ala montante'],['jus','Boca e ala jusante'],['co',locs(x)[2][2]]]).forEach(([k,t])=>{F.H[r]=Math.max(18,Math.ceil(String(cm['t_'+k]||'').length/50)*13+5);F.une(r,0,3,t,S.rot);puxa(r,3,3,'p_'+k,S.valC);puxa(r++,6,6,'t_'+k,S.tx)});F.cond(`D${p2}:F${r-1}`)}
    else{F.une(r,0,3,cad?'Estado informado':'Motivo',S.rot);puxa(r++,3,9,'mo')}}
    if(ve.es||ve.ac&&ok||ve.ob)sec(`${ns++}. CONCLUSÃO`);
    if(ve.es){F.H[r]=20;F.une(r,0,3,'Estado final',S.rot);puxa(r,3,ok?3:9,'ge',S.valC);F.cond(`D${r}:${ok?'F':'L'}${r}`);if(ok){F.une(r,6,2,'Água',S.rot);puxa(r,8,4,'ag')}r++}
    if(ok&&ve.ac){F.une(r,0,3,'Ação sugerida',S.rot);puxa(r++,3,9,'ac')}if(ve.ob){F.H[r]=Math.max(30,Math.min(300,String(x.obs||'').split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/80)),0)*13+8));F.une(r,0,3,'Observação',S.rot);puxa(r++,3,9,'ob',S.obs)}
    F.H[r]=40;F.une(r,0,6,`Vistoriado por: ${x.quem||''}`,S.ass,`IFERROR("Vistoriado por: "&${ax('op')},"–")`);F.une(r,6,6,`Responsável técnico: ${[D.rt[1],D.reg[1]].filter(Boolean).join(' · ')}`,S.ass,`"Responsável técnico: "&${D.rt[0]}&IF(${D.reg[0]}="",""," · "&${D.reg[0]})`);
    /* a ficha cabe sempre em uma folha */
    let alt=0;for(let k=1;k<=r;k++)alt+=F.H[k]||15;if(dep.length){const q=Math.max(...dep.map(([m])=>258*m.h/m.w+8)),h=Math.round(Math.max(204,Math.min(q,204+840-alt,330)));alt+=h-204;F.H[rf]=h;dep.forEach(([m,j,t])=>F.foto(rf,j*6,6,m,t))}const escala=Math.max(50,Math.min(88,Math.floor(74000/alt)));
    /* segunda página: comprovação de cada problema e fotos complementares */
    if(fora.length){F.Q.push(r);r++;F.H[r]=28;F.une(r++,0,12,`${x.id} · FOTOS DOS PROBLEMAS E COMPLEMENTARES`,S.tit);let nq=0;
      for(let q=0;q<fora.length;q+=2){F.H[r]=204;F.H[r+1]=28;[0,1].forEach(j=>{const f=fora[q+j];if(!f)return;const m=img.get(f),t=nomeFoto(x,f);F.une(r,j*6,6,m?null:'Foto não disponível nesta cópia',S.cx);if(m)F.foto(r,j*6,6,m,`${x.id} ${t}`);
        F.une(r+1,j*6,6,`${t}\n${dma(f.t)}${f.E==null?'':` · E ${m2(f.E)} · N ${m2(f.N)}`}`,S.leg)});r+=2;if(++nq%3===0&&q+2<fora.length)F.Q.push(r-1)}}
    return[ABA[i],F,{...(fora.length?{escala}:{cabe:1}),rodape:`${rod} · ${ABA[i]}`}];
  });

  const FS=[['Relatório geral',A,{cabe:1,rodape:rod}],['Lista',W,{paisagem:1,filtro:`A2:${col(COL.length-1)}${L2}`,vista:'<pane xSplit="2" ySplit="2" topLeftCell="C3" activePane="bottomRight" state="frozen"/>',rodape:rod}],...abas];
  const CT='application/vnd.openxmlformats-officedocument.',arqs=[],tipos=[],arqM=m=>`foto${m.n}.${m.x==='png'?'png':'jpg'}`;let nd=0;
  const REL=L=>`${CAB}<Relationships xmlns="${PR}">${L.map(([i,t,a])=>`<Relationship Id="${i}" Type="${/^http/.test(t)?t:RL+'/'+t}" Target="${a}"/>`).join('')}</Relationships>`,RC=LC.length?naCelula(LC.map(arqM),LC.map((_,i)=>[i,5])):[];
  FS.forEach(([,f,op],i)=>{arqs.push([`xl/worksheets/sheet${i+1}.xml`,f.xml(op)]);tipos.push([`/xl/worksheets/sheet${i+1}.xml`,CT+'spreadsheetml.worksheet+xml']);
    if(!f.I.length)return;nd++;arqs.push([`xl/worksheets/_rels/sheet${i+1}.xml.rels`,REL([['rId1','drawing',`../drawings/drawing${nd}.xml`]])],[`xl/drawings/_rels/drawing${nd}.xml.rels`,REL(f.I.map((q,k)=>[`rId${k+1}`,'image',`../media/${arqM(q.img)}`]))]);tipos.push([`/xl/drawings/drawing${nd}.xml`,CT+'drawing+xml']);
    arqs.push([`xl/drawings/drawing${nd}.xml`,`${CAB}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${RL}">${f.I.map((q,k)=>`<xdr:oneCellAnchor><xdr:from><xdr:col>${q.c}</xdr:col><xdr:colOff>${q.x}</xdr:colOff><xdr:row>${q.r}</xdr:row><xdr:rowOff>${q.y}</xdr:rowOff></xdr:from><xdr:ext cx="${q.w}" cy="${q.h}"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${k+2}" name="Foto ${k+1}" descr="${X(q.txt)}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${k+1}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${q.w}" cy="${q.h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>`).join('')}</xdr:wsDr>`])});
  midia.forEach(m=>arqs.push([`xl/media/${arqM(m)}`,m.u]));RC.forEach(([p,t,,x])=>{arqs.push([p,x]);if(t)tipos.push(['/'+p,t])});
  const iL=FS.findIndex(f=>f[0]==='Lista');
  arqs.unshift(['[Content_Types].xml',`${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/>${midia.some(m=>m.x==='png')?'<Default Extension="png" ContentType="image/png"/>':''}<Override PartName="/xl/workbook.xml" ContentType="${CT}spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}spreadsheetml.styles+xml"/>${tipos.map(([p,t])=>`<Override PartName="${p}" ContentType="${t}"/>`).join('')}</Types>`],
    ['_rels/.rels',REL([['rId1','officeDocument','xl/workbook.xml']])],
    ['xl/workbook.xml',`${CAB}<workbook ${NS} xmlns:r="${RL}"><sheets>${FS.map(([t],i)=>`<sheet name="${X(t)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="${iL}" hidden="1">Lista!$A$2:$${col(COL.length-1)}$${L2}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="${iL}">Lista!$A:$B,Lista!$1:$2</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels',REL([...FS.map((_,i)=>[`rId${i+1}`,'worksheet',`worksheets/sheet${i+1}.xml`]),['rId9999','styles','styles.xml'],...RC.filter(x=>x[1]).map(([p,,t],i)=>[`rId${9990+i}`,t,p.slice(3)])])],['xl/styles.xml',estXml()]);
  return{nome:`${o.arq||(soCad?'Cadastro':'Vistoria')} - ${nomeS||'bueiros'}.xlsx`,blob:zip(arqs),faltou,n};
}
globalThis.VIS={ficha,disp,SEM,MOT,AGUA,ACAO,PROB,caixa,local,novo,e,n2,locs,opcoes,nomeO,contra,marca,ajusta,aguas,foraMat,probs,cond,texto,visto,geral,acaoAuto,acao,soBoca,resumo,nomeFoto,faltas,outroLado,ponto,planilha,zip,reduz,naCelula};
})();
