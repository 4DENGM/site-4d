/* Gerador da Planilha de Marcos Geodésicos
   Tudo roda no navegador de quem usa: os arquivos não são enviados nem guardados.
   Entrada: ZIP do IBGE-PPP (fechado) e/ou CSV do programa de processamento. Saída: Excel. */
{
const {esc}=window.__4d,$=s=>document.querySelector(s);
/* leitura dos arquivos, UTM e malha do geoide: assets/processado.js, o mesmo do Gerenciador */
const {utm,geo,mcDe,fusoDe,geoide,carregaMalha,leCSV,leIBGE,leArquivos,resolve,gms,ms}=window.PROC4D,junta=n=>window.PROC4D.junta(itens,n);
const br=(v,d=3)=>v==null||!isFinite(v)?'–':v.toFixed(d).replace('.',',');


/* ---------- 4. Estado da tela ---------- */
let itens=[],erros=[],exemplo=false,ocupado=false;
const nat=new Intl.Collator('pt-BR',{numeric:true,sensitivity:'base'});
const EX='ID;Latitude;Longitude;Altitude geométrica;Erro norte;Erro este;Erro altura\r\nM-01;"-15°30\'12,48150""";"-55°18\'40,20630""";412,356;0,002;0,003;0,006\r\nM-02;"-15°30\'25,90210""";"-55°18\'22,75480""";415,873;0,006;0,006;0,011\r\nM-03;"-15°31\'02,33720""";"-55°17\'51,06940""";428,104;0,002;0,002;0,005\r\nM-04;"-15°31\'20,71850""";"-55°17\'30,55210""";431,662;0,007;0,006;0,012\r\n';

async function recebe(files){
 if(ocupado||!files.length)return;ocupado=true;erros=[];if(exemplo){itens=[];exemplo=false}
 $('#g-status').textContent=`Lendo ${files.length===1?'o arquivo':files.length+' arquivos'}…`;$('#g-solta').classList.add('lendo');
 erros=await leArquivos(files,itens);
 ocupado=false;$('#g-solta').classList.remove('lendo');$('#g-arq').value='';await mostra(true)}

/* ---------- 5. Cálculo de cada linha ---------- */
let linhas=[];
async function calcula(){
 let G=null;if(itens.some(e=>e.g==null))G=await carregaMalha();
 const mcs=itens.filter(e=>e.lat!=null).map(e=>isFinite(e.mc)?e.mc:mcDe(e.lon)),fx=$('#g-fuso').value;
 const mcP=fx?+fx:mcs.length&&mcs.every(m=>m===mcs[0])?mcs[0]:null,fator=$('#g-prec').value==='68'?1.96:1;
 linhas=itens.map(e=>resolve(e,{G,mc:mcP,escolhido:!!fx,fator}));
 linhas.sort((a,b)=>nat.compare(a.id,b.id)||nat.compare(b.e.src,a.e.src));
 linhas.forEach((r,i)=>{r.dup=linhas.some((x,j)=>j!==i&&nat.compare(x.id,r.id)===0)})}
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
const dt=s=>s.replace(/^(\d{4})\/(\d\d)\/(\d\d) (\d\d:\d\d).*/,'$3/$2/$1 $4');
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
