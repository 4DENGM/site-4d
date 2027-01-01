/* Desenho para CAD: DXF (formato 2000, que AutoCAD, Civil 3D e QGIS abrem) e arquivo de pontos PNEZD para COGO Points.
   Tudo roda no navegador de quem usa. Recebe os dados prontos e devolve texto; quem junta os dados é o Gerenciador. */
{
/* camada: [nome, cor do AutoCAD] */
const CAM={lev:['4D_Levantamento',7],tex:['4D_Levantamento_Texto',8],bu:['4D_Bueiros',4],ft:['4D_Foto',30],mar:['4D_Marcos_Geodesicos',1]};
const sem=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,''),br=(v,d=3)=>v.toFixed(d).replace('.',','),num=v=>{const s=(+v).toFixed(4);return s==='-0.0000'?'0.0000':s};
/* texto do desenho: acento vira \U+00E1, que todo CAD entende; sem caracteres que o DXF lê como comando */
const tx=(s,n=120)=>{let o='';for(const c of String(s??'').replace(/[\u0000-\u001f\u007f\\^{}]/g,' ').replace(/%%+/g,'%').replace(/\s+/g,' ').trim().slice(0,n)){const k=c.codePointAt(0);o+=k<127?c:k<65536?`\\U+${k.toString(16).toUpperCase().padStart(4,'0')}`:'?'}return o};
/* caminho da foto dentro do ZIP: sem acento, para o link não quebrar em nenhum computador */
const nomeArq=s=>sem(s).replace(/[^\w .()\-]/g,' ').replace(/\s+/g,' ').replace(/^[ .\-]+|[ .]+$/g,'').slice(0,70).replace(/^(con|prn|aux|nul|com\d|lpt\d)$/i,'$1_')||'foto';

function dxf(D){
 const O=[],g=(...a)=>{for(let i=0;i<a.length;i+=2)O.push(a[i],a[i+1])};let hs=0x100;const H=()=>(hs++).toString(16).toUpperCase(),mm=(D.escala||500)/1000;
 const MS=H(),PS=H(),BF=H(),BM=H(),PD=H(),PN=H(),EST='4D',E=[];let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;const ve=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y};
 /* ---------- entidades ---------- */
 const url=f=>f?[1001,'PE_URL',1000,'Fotos/'+f,1002,'{',1000,'Abrir a foto',1002,'{',1071,1,1002,'}',1002,'}']:[];
 const ent=(t,cam,sub,...r)=>E.push(0,t,5,H(),330,MS,100,'AcDbEntity',8,CAM[cam][0],100,sub,...r);
 const pt=(cam,p,f)=>{ve(p.E,p.N);ent('POINT',cam,'AcDbPoint',10,num(p.E),20,num(p.N),30,num(p.z??0),...url(f))};
 /* h em milímetros de papel; al 0 esquerda, 1 meio, 2 direita; rot em radianos */
 const texto=(cam,x,y,h,s,{al=0,rot=0,f}={})=>{s=tx(s);if(!s)return;ve(x,y);const a=((rot*180/Math.PI)%360+360)%360;ent('TEXT',cam,'AcDbText',10,num(x),20,num(y),30,'0.0',40,num(h*mm),1,s,50,a.toFixed(4),7,EST,72,al,...(al?[11,num(x),21,num(y),31,'0.0']:[]),100,'AcDbText',...url(f))};
 const linha=(cam,a,b)=>{ve(a.E,a.N);ve(b.E,b.N);ent('LINE',cam,'AcDbLine',10,num(a.E),20,num(a.N),30,num(a.z??0),11,num(b.E),21,num(b.N),31,num(b.z??0))};
 const simb=(cam,bl,x,y,esc,rot,f)=>ent('INSERT',cam,'AcDbBlockReference',2,bl,10,num(x),20,num(y),30,'0.0',41,num(esc),42,num(esc),43,num(esc),50,(rot*180/Math.PI).toFixed(4),...url(f));
 const seta=(cam,x,y,c,s,t)=>{ent('LWPOLYLINE',cam,'AcDbPolyline',90,2,70,0,10,num(x-c*t),20,num(y-s*t),40,num(t*.9),41,'0.0',10,num(x+c*t),20,num(y+s*t),40,'0.0',41,'0.0')};
 /* foto: ponto na boca, máquina fotográfica e nome do lado de fora, seguindo o bueiro. ux,uy = direção da leitura; d = para que lado fica */
 const foto=(p,t,f,ux=1,uy=0,d=1)=>{pt('ft',p,f);const a=Math.atan2(uy,ux),k=3.2*mm,cx=p.E+ux*d*k,cy=p.N+uy*d*k;simb('ft','4D_SIMB_FOTO',cx,cy,mm,a,f);const q=2.4*mm,b=.9*mm;texto('ft',cx+ux*d*q+uy*b,cy+uy*d*q-ux*b,1.8,t,{al:d>0?0:2,rot:a,f})};
 const rotulo=p=>[p.n,p.c,p.z==null?'sem cota':br(p.z)].filter(Boolean).join('  ');
 D.bueiros.forEach(b=>{
  const[A,B]=b.lados,dois=A&&B;let ux=1,uy=0,inv=false;if(dois){const dx=B.E-A.E,dy=B.N-A.N,L=Math.hypot(dx,dy)||1;ux=dx/L;uy=dy/L;if(ux<-1e-6||Math.abs(ux)<=1e-6&&uy<0){ux=-ux;uy=-uy;inv=true}}const rot=Math.atan2(uy,ux),vx=-uy,vy=ux;
  b.eixos.forEach(([a,c])=>{linha('bu',a,c);const L=Math.hypot(c.E-a.E,c.N-a.N);if(L>1)seta('bu',(a.E+c.E)/2,(a.N+c.N)/2,(c.E-a.E)/L,(c.N-a.N)/L,Math.min(1.1*mm,L/6))});
  if(dois){const mx=(A.E+B.E)/2,my=(A.N+B.N)/2,la=Math.max(0,...b.eixos.flat().map(p=>Math.abs((p.E-mx)*vx+(p.N-my)*vy)));texto('bu',mx+vx*(la+1.6*mm),my+vy*(la+1.6*mm),2.5,b.t1,{al:1,rot});texto('bu',mx-vx*(la+3.4*mm),my-vy*(la+3.4*mm),1.8,b.t2,{al:1,rot})}
  b.lados.forEach((l,i)=>{if(!l)return;const d=dois?(i===0)!==inv?-1:1:1;
   l.P.forEach(p=>pt('lev',p));
   /* nomes e cotas empilhados, do lado de fora da boca */
   l.P.slice(0,12).forEach((p,j)=>{const o=(2+j*2)*mm;texto('tex',l.E+ux*d*1.2*mm+vx*o,l.N+uy*d*1.2*mm+vy*o,1.4,rotulo(p),{al:d>0?0:2,rot})});
   if(!dois)texto('bu',l.E+ux*1.2*mm-vx*6*mm,l.N+uy*1.2*mm-vy*6*mm,2.5,b.t1,{rot});
   if(l.foto)foto({E:l.E,N:l.N,z:l.z},`${b.id}${l.nome?' '+l.nome:''}`,l.foto.arq,ux,uy,d)})});
 D.pontos.forEach(p=>{pt('lev',p);texto('tex',p.E+.8*mm,p.N+.5*mm,1.4,[p.n,p.c].filter(Boolean).join('  '));texto('tex',p.E+.8*mm,p.N-1.9*mm,1.4,p.z==null?'sem cota':br(p.z))});
 D.fotos.forEach(f=>foto(f,f.t,f.foto?.arq));
 D.marcos.forEach(m=>{pt('mar',m);simb('mar','4D_SIMB_MARCO',m.E,m.N,mm,0);texto('mar',m.E+2.6*mm,m.N+.5*mm,2.5,m.n);texto('mar',m.E+2.6*mm,m.N-2.4*mm,1.8,m.z==null?'sem cota':br(m.z)+(m.h?' geom\u00e9trica':''))});
 if(!isFinite(x0)){x0=y0=0;x1=y1=100}const fo=Math.max(20*mm,(x1-x0)*.04,(y1-y0)*.04);x0-=fo;y0-=fo;x1+=fo;y1+=fo;
 /* ---------- cabeçalho, tabelas e blocos ---------- */
 const tab=(n,q,f)=>{const h=H();g(0,'TABLE',2,n,5,h,330,0,100,'AcDbSymbolTable',70,q);if(n==='DIMSTYLE')g(100,'AcDbDimStyleTable');f(h);g(0,'ENDTAB')},reg=(t,p,sub,nome,...r)=>g(0,t,t==='DIMSTYLE'?105:5,H(),330,p,100,'AcDbSymbolTableRecord',100,sub,2,nome,70,0,...r);
 g(0,'SECTION',2,'CLASSES',0,'CLASS',1,'ACDBDICTIONARYWDFLT',2,'AcDbDictionaryWithDefault',3,'ObjectDBX Classes',90,0,280,0,281,0,0,'CLASS',1,'ACDBPLACEHOLDER',2,'AcDbPlaceHolder',3,'ObjectDBX Classes',90,0,280,0,281,0,0,'ENDSEC',0,'SECTION',2,'TABLES');
 tab('VPORT',1,p=>reg('VPORT',p,'AcDbViewportTableRecord','*Active',10,'0.0',20,'0.0',11,'1.0',21,'1.0',12,num((x0+x1)/2),22,num((y0+y1)/2),13,'0.0',23,'0.0',14,'10.0',24,'10.0',15,'10.0',25,'10.0',16,'0.0',26,'0.0',36,'1.0',17,'0.0',27,'0.0',37,'0.0',40,num(Math.max(y1-y0,(x1-x0)/1.8)),41,'1.8',42,'50.0',43,'0.0',44,'0.0',50,'0.0',51,'0.0',71,0,72,1000,73,1,74,3,75,0,76,0,77,0,78,0));
 tab('LTYPE',3,p=>['ByBlock','ByLayer','Continuous'].forEach(n=>reg('LTYPE',p,'AcDbLinetypeTableRecord',n,3,n==='Continuous'?'Solid line':'',72,65,73,0,40,'0.0')));
 tab('LAYER',6,p=>[['0',7],...Object.values(CAM)].forEach(([n,c])=>reg('LAYER',p,'AcDbLayerTableRecord',n,62,c,6,'Continuous',370,n==='4D_Bueiros'?30:-3,390,PN)));
 tab('STYLE',2,p=>['Standard',EST].forEach(n=>reg('STYLE',p,'AcDbTextStyleTableRecord',n,40,'0.0',41,'1.0',50,'0.0',71,0,42,'2.5',3,n===EST?'arial.ttf':'txt',4,'')));
 tab('VIEW',0,()=>{});tab('UCS',0,()=>{});
 tab('APPID',2,p=>['ACAD','PE_URL'].forEach(n=>reg('APPID',p,'AcDbRegAppTableRecord',n)));
 tab('DIMSTYLE',1,p=>reg('DIMSTYLE',p,'AcDbDimStyleTableRecord','Standard'));
 const BL=[[MS,'*Model_Space'],[PS,'*Paper_Space'],[BF,'4D_SIMB_FOTO'],[BM,'4D_SIMB_MARCO']];
 tab('BLOCK_RECORD',BL.length,p=>BL.forEach(([h,n])=>g(0,'BLOCK_RECORD',5,h,330,p,100,'AcDbSymbolTableRecord',100,'AcDbBlockTableRecord',2,n)));
 g(0,'ENDSEC',0,'SECTION',2,'BLOCKS');
 const po=(pai,V)=>{g(0,'LWPOLYLINE',5,H(),330,pai,100,'AcDbEntity',8,'0',100,'AcDbPolyline',90,V.length,70,1);V.forEach(([a,b])=>g(10,num(a),20,num(b)))},circ=(pai,x,y,r)=>g(0,'CIRCLE',5,H(),330,pai,100,'AcDbEntity',8,'0',100,'AcDbCircle',10,num(x),20,num(y),30,'0.0',40,num(r));
 BL.forEach(([h,n])=>{g(0,'BLOCK',5,H(),330,h,100,'AcDbEntity',8,'0',100,'AcDbBlockBegin',2,n,70,0,10,'0.0',20,'0.0',30,'0.0',3,n,1,'');
  /* medidas em milímetros de papel: máquina fotográfica e triângulo de marco */
  if(h===BF){po(h,[[-1.8,-1.2],[1.8,-1.2],[1.8,1],[.9,1],[.5,1.5],[-.5,1.5],[-.9,1],[-1.8,1]]);circ(h,0,-.1,.75)}if(h===BM){po(h,[[-1.5,-.87],[1.5,-.87],[0,1.73]]);circ(h,0,0,.25)}
  g(0,'ENDBLK',5,H(),330,h,100,'AcDbEntity',8,'0',100,'AcDbBlockEnd')});
 g(0,'ENDSEC',0,'SECTION',2,'ENTITIES');const meio=O.length;
 /* o AutoCAD não abre camada sem estilo de plotagem: por isso o ACAD_PLOTSTYLENAME */
 const R=H(),G=H(),fim=[0,'ENDSEC',0,'SECTION',2,'OBJECTS',0,'DICTIONARY',5,R,330,0,100,'AcDbDictionary',281,1,3,'ACAD_GROUP',350,G,3,'ACAD_PLOTSTYLENAME',350,PD,0,'DICTIONARY',5,G,330,R,100,'AcDbDictionary',281,1,0,'ACDBDICTIONARYWDFLT',5,PD,330,R,100,'AcDbDictionary',281,1,3,'Normal',350,PN,100,'AcDbDictionaryWithDefault',340,PN,0,'ACDBPLACEHOLDER',5,PN,330,PD,0,'ENDSEC',0,'EOF'];
 const cab=[0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$DWGCODEPAGE',3,'ANSI_1252',9,'$HANDSEED',5,(hs+16).toString(16).toUpperCase(),9,'$INSUNITS',70,6,9,'$MEASUREMENT',70,1,9,'$LUNITS',70,2,9,'$LUPREC',70,3,9,'$PDMODE',70,3,9,'$PDSIZE',40,num(1*mm),9,'$TEXTSTYLE',7,EST,9,'$TEXTSIZE',40,num(1.8*mm),9,'$CLAYER',8,'0',9,'$EXTMIN',10,num(x0),20,num(y0),30,'0.0',9,'$EXTMAX',10,num(x1),20,num(y1),30,'0.0',9,'$LIMMIN',10,num(x0),20,num(y0),9,'$LIMMAX',10,num(x1),20,num(y1),0,'ENDSEC'];
 return[...[cab,O.slice(0,meio),E,fim].map(L=>{const s=[];for(let i=0;i<L.length;i+=2)s.push(String(L[i]).padStart(3),L[i+1]);return s.join('\r\n')}).filter(Boolean),''].join('\r\n')}

/* número,Norte,Este,cota,descrição. O número é o nome da coletora quando ele é um número livre; senão, o sistema dá um número e o nome vai na descrição */
function pnezd(D){
 const de=(...a)=>sem(a.filter(Boolean).join(' ')).toUpperCase().replace(/[^\w .\-+/]/g,' ').replace(/\s+/g,' ').trim().slice(0,80),L=[];
 D.bueiros.forEach(b=>b.lados.forEach(l=>{if(!l)return;l.P.forEach(p=>L.push([p.n,p,[p.c||'BU',b.id,l.nome]]));if(l.foto)L.push(['',{...l},['FOTO',b.id,l.nome]])}));
 D.pontos.forEach(p=>L.push([p.n,p,[p.c||'SEM TIPO']]));D.marcos.forEach(m=>L.push(['',m,['MG',m.n]]));
 const us=new Set(),livre=n=>/^\d{1,8}$/.test(n)&&+n>0&&!us.has(+n);L.forEach(l=>{if(livre(l[0])){l[3]=+l[0];us.add(l[3])}});
 let k=1000;us.forEach(n=>{if(n>=k)k=n+1});k=Math.ceil(k/1000)*1000;L.forEach(l=>{if(!l[3]){l[3]=++k;if(l[0])l[2].push(l[0])}});
 return L.sort((a,b)=>a[3]-b[3]).map(([,p,d,n])=>`${n},${p.N.toFixed(4)},${p.E.toFixed(4)},${p.z==null?'':p.z.toFixed(4)},${de(...d)}\r\n`).join('')}
globalThis.DES4D={dxf,pnezd,nomeArq,CAM};
}
