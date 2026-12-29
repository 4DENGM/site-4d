/* 4D Agrimensor: croqui de cada marco para o relatório, com a imagem de satélite. Só o Gerenciador usa.
   O desenho segue o modelo da 4D: imagem larga, norte para cima, triângulo com ponto vermelho, nome, N, E e cota. */
(()=>{
const W=1400,H=490,LAD=256; // a proporção da célula do croqui na ficha impressa
const ABERTO=400,PAR=650; // metros na largura: um marco só; até quanto abre para caber o marco vizinho
const FONTE='Arial, Helvetica, sans-serif',CREDITO='Imagem: © Esri, Vantor, Earthstar Geographics · Powered by Esri';
/* mercator em metros do equador; k = quantos deles cabem em 1 m no terreno */
const R=6378137,rd=Math.PI/180,mx=lo=>R*lo*rd,my=la=>R*Math.asinh(Math.tan(la*rd)),k_=la=>1/Math.cos(la*rd);
const nf=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:3,maximumFractionDigits:3,useGrouping:true});
const soma=t=>{let h=0x811c9dc5;for(const c of t){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)}return(h>>>0).toString(36)};

/* L: marcos com coordenada [{n,la,lo,N,E,z}], z = cota ou null. Devolve Map do nome → {id,cx,cy,k,m:[…]}.
   O marco fica no centro; com um vizinho perto, os dois entram na mesma imagem, como no modelo */
function quadros(L){
  /* id: só o que está escrito na imagem. Mudar o desenho aqui não troca o croqui das planilhas que já existem */
  const P=L.map(m=>({...m,x:mx(m.lo),y:my(m.la)})),Q=new Map();
  for(const m of P){const k=k_(m.la);let v=null;
    for(const o of P){if(o===m)continue;const dx=Math.abs(o.x-m.x)/k,dy=Math.abs(o.y-m.y)/k,w=Math.max(ABERTO,dx/.6,dy*W/H/.42);if(w<=PAR&&(!v||Math.hypot(dx,dy)<v.d))v={d:Math.hypot(dx,dy),w,o}}
    const cx=v?(m.x+v.o.x)/2:m.x,cy=v?(m.y+v.o.y)/2:m.y,e=W/((v?v.w:ABERTO)*k),em=o=>[W/2+(o.x-cx)*e,H/2-(o.y-cy)*e];
    /* quem mais aparece na imagem também é marcado; o próprio marco vem primeiro */
    const D=[m,...P.filter(o=>o!==m)].map(o=>({n:o.n,N:o.N,E:o.E,z:o.z,p:em(o)})).filter(({p:[x,y]})=>x>24&&x<W-24&&y>30&&y<H-24);
    Q.set(m.n,{cx,cy,e,m:D,id:soma('1|'+D.map(d=>[d.n,d.N,d.E,d.z].join()).sort().join('|'))})}
  return Q}

/* quadros da imagem no maior detalhe que existir ali: na cidade chega mais perto, na área rural para antes */
const MEM=new Map(),pega=u=>{if(!MEM.has(u)){if(MEM.size>120)MEM.clear();MEM.set(u,(async()=>{const r=await fetch(u,{signal:AbortSignal.timeout?.(2e4)});if(r.status===404)return null;if(!r.ok)throw new Error('imagem '+r.status);return createImageBitmap(await r.blob())})().catch(e=>{MEM.delete(u);throw e}))}return MEM.get(u)};
async function fundo(x,q,sat){
  const T=2*Math.PI*R,url=(z,a,b)=>sat.replace('{z}',z).replace('{x}',a).replace('{y}',b);
  for(let z=19;z>=14;z--){const n=2**z,l=T/n,col=v=>(v+T/2)/l,lin=v=>(T/2-v)/l,x0=col(q.cx-W/2/q.e),x1=col(q.cx+W/2/q.e),y0=lin(q.cy+H/2/q.e),y1=lin(q.cy-H/2/q.e);
    if(!await pega(url(z,Math.floor((x0+x1)/2),Math.floor((y0+y1)/2))))continue;
    const F=[];for(let a=Math.floor(x0);a<x1;a++)for(let b=Math.floor(y0);b<y1;b++)F.push([a,b]);let i=0;const I=[];
    await Promise.all([0,1,2,3].map(async()=>{while(i<F.length){const j=i++;I[j]=await pega(url(z,...F[j]))}}));if(I.some(m=>!m))continue;
    /* junta no tamanho original e só depois amplia: não aparece risco entre os quadros */
    const c=document.createElement('canvas'),a0=Math.floor(x0),b0=Math.floor(y0);c.width=(Math.floor(x1)-a0+1)*LAD;c.height=(Math.floor(y1)-b0+1)*LAD;const g=c.getContext('2d');F.forEach(([a,b],j)=>g.drawImage(I[j],(a-a0)*LAD,(b-b0)*LAD,LAD,LAD));
    x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(c,(x0-a0)*LAD,(y0-b0)*LAD,(x1-x0)*LAD,(y1-y0)*LAD,0,0,W,H);return z}
  throw new Error('sem imagem')}

const TAM=29,LIN=35,corta=t=>t.length>18?t.slice(0,17)+'…':t;
function marcas(x,q){
  const cruza=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  const OC=[[W-88,8,W-8,88],[W-660,H-34,W,H],...q.m.map(({p:[a,b]})=>[a-24,b-28,a+24,b+20])];
  x.font=`bold ${TAM}px ${FONTE}`;x.lineJoin='round';x.textBaseline='alphabetic';x.textAlign='left';
  const sombra=(t,a,b,l=7)=>{x.lineWidth=l;x.strokeStyle='#000';x.strokeText(t,a,b);x.fillStyle='#fff';x.fillText(t,a,b)};
  /* o texto fica acima do marco, como no modelo; se bater em outro ou sair da imagem, procura outro lado */
  const TX=q.m.map(m=>{const T=[corta(m.n),`N ${nf(m.N)}`,`E ${nf(m.E)}`,...(m.z==null?[]:[`Cota ${nf(m.z)}`])],w=Math.max(...T.map(t=>x.measureText(t).width))+8,h=T.length*LIN,[a,b]=m.p;
    const L=[[a+20,b-34-h],[a+34,b-h/2],[a-20-w,b-34-h],[a-34-w,b-h/2],[a+20,b+26],[a-20-w,b+26]].map(([l,t],i)=>{const r=[l,t,l+w,t+h],fora=w*h-cruza(r,[10,10,W-10,H-10]);return{r,n:fora*3+OC.reduce((s,o)=>s+cruza(r,o),0)+i}}).sort((a,b)=>a.n-b.n)[0].r;OC.push(L);return[T,L]});
  q.m.forEach(({p:[a,b]})=>{x.lineWidth=2.5;x.strokeStyle='#000';x.fillStyle='#fff';x.beginPath();x.moveTo(a,b-25);x.lineTo(a+22,b+14);x.lineTo(a-22,b+14);x.closePath();x.fill();x.stroke();x.fillStyle='#d40000';x.beginPath();x.arc(a,b,8,0,7);x.fill()});
  TX.forEach(([T,[l,t]])=>T.forEach((s,i)=>sombra(s,l+4,t+(i+1)*LIN-8)));
  /* norte */
  const a=W-48,b=48;x.lineWidth=2.5;x.strokeStyle='#000';x.fillStyle='#fff';x.beginPath();x.arc(a,b,33,0,7);x.fill();x.stroke();x.fillStyle='#000';x.beginPath();x.moveTo(a,b-9);x.lineTo(a+13,b+22);x.lineTo(a,b+14);x.lineTo(a-13,b+22);x.closePath();x.fill();x.fillStyle='#d40000';x.font=`bold 20px ${FONTE}`;x.textAlign='center';x.fillText('N',a,b-13);
  /* a licença da imagem pede o crédito escrito nela */
  x.font=`17px ${FONTE}`;x.textAlign='right';sombra(CREDITO,W-10,H-11,4)}
async function desenha(q,sat){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');await fundo(x,q,sat);marcas(x,q);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('croqui')),'image/jpeg',.86))}
window.CROQUI={quadros,desenha};
})();
