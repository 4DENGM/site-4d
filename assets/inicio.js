/* Prancha da página inicial: o mesmo terreno (fictício) em quatro trabalhos.
   Áreas, distâncias, azimutes, desnível e volumes são calculados a partir do desenho. */
{
const $=s=>document.querySelector(s);
const {nf,fbm,rng,shoe,plen,march}=window.__4d;
const fig=$('#prancha'),svg=fig.querySelector('svg'),cv=fig.querySelector('canvas'),area=fig.querySelector('.area');

/* ---------- terreno, em metros: x para leste, y para sul ---------- */
const P=[[-290,-150],[-120,-205],[95,-180],[285,-95],[300,90],[150,185],[-60,200],[-250,130],[-320,-10]];
const corr=x=>95+38*Math.sin(x/110)+.12*x;                       // córrego
const eixo=x=>-20+35*Math.sin(x/130);                            // eixo da rua projetada
const dCorr=(x,y)=>Math.abs(y-corr(x))/Math.hypot(1,.345*Math.cos(x/110)+.12);
const cota=(x,y)=>524+64*(fbm((x+900)*.0034,(y+900)*.0034,31)-.5)+5*(fbm((x+900)*.016,(y+900)*.016,47,3)-.5)-y*.022-7*Math.exp(-((dCorr(x,y)/36)**2));
const dentro=(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const EDIF=[[-168,-72,30,20,-14],[-118,-98,44,22,-14],[-150,-112,16,12,-14]];
const ARV=[];{const r=rng(9);while(ARV.length<70){const x=-330+r()*660,y=corr(x)+(r()<.5?-1:1)*(9+r()*30);if(dentro(x,y))ARV.push([x,y,4+r()*4.5])}}

/* eixo da rua com distância acumulada */
const RUA=[];for(let x=-262;x<=262;x+=4)RUA.push([x,eixo(x)]);
const AC=[0];for(let i=1;i<RUA.length;i++)AC.push(AC[i-1]+Math.hypot(RUA[i][0]-RUA[i-1][0],RUA[i][1]-RUA[i-1][1]));
const EXT=AC.at(-1);
const em=(s,o=0)=>{let i=1;while(i<AC.length-1&&AC[i]<s)i++;const a=RUA[i-1],b=RUA[i],l=AC[i]-AC[i-1],t=(s-AC[i-1])/l,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-uy*o,a[1]+(b[1]-a[1])*t+ux*o]};
const LOTES=[];for(let s=40;s+20<=EXT-40;s+=20)LOTES.push([em(s,9),em(s+20,9),em(s+20,39),em(s,39)]);

/* platô: cota média do terreno, com corte e aterro calculados em malha de 2 m */
const PL={x:70,y:-108,w:126,h:66,a:5};
const gira=(x,y,a,cx,cy)=>{const r=a*Math.PI/180;return[cx+x*Math.cos(r)-y*Math.sin(r),cy+x*Math.sin(r)+y*Math.cos(r)]};
const canto=(b,o=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>gira(i*(b.w/2+o),j*(b.h/2+o),b.a,b.x,b.y));
{const z=[];for(let i=-PL.w/2+1;i<PL.w/2;i+=2)for(let j=-PL.h/2+1;j<PL.h/2;j+=2)z.push(cota(...gira(i,j,PL.a,PL.x,PL.y)));
 PL.z=Math.round(z.reduce((a,b)=>a+b,0)/z.length*10)/10;PL.corte=PL.aterro=0;z.forEach(v=>{const d=(v-PL.z)*4;d>0?PL.corte+=d:PL.aterro-=d})}
const HA=shoe(P)/1e4;
const DESN=(()=>{let a=1e9,b=-1e9;for(let x=-320;x<=300;x+=10)for(let y=-205;y<=200;y+=10)if(dentro(x,y)){const z=cota(x,y);a=Math.min(a,z);b=Math.max(b,z)}return b-a})();

/* ---------- desenho ---------- */
let w=0,h=0,k=1,modo='levantamentos';
const X=x=>+(w/2+(x+10)*k).toFixed(1),Y=y=>+(h/2+(y+2)*k).toFixed(1);
const lin=(L,f)=>'M'+L.map(p=>X(p[0])+' '+Y(p[1])).join('L')+(f?'Z':'');
const tx=(x,y,t,c='',e='')=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${c}" ${e}>${t}</text>`;
const faixaX=(f,o=0)=>{const L=[];for(let x=-460;x<=460;x+=8)L.push([x,f(x)+o]);return L};

function fundo(){ // relevo sombreado; no modo drone, com as cores de uma imagem aérea
 const s=w<500?1.5:2,W=Math.ceil(w/s),H=Math.ceil(h/s),c=cv.getContext('2d');cv.width=W;cv.height=H;
 if(modo!=='levantamentos'&&modo!=='drone'){c.fillStyle='#fbfaf7';c.fillRect(0,0,W,H);return}
 const mx=i=>(i*s-w/2)/k-10,my=j=>(j*s-h/2)/k-2,Z=new Float32Array((W+1)*(H+1)),d=c.createImageData(W,H),e=s/k,drone=modo==='drone';
 for(let j=0;j<=H;j++)for(let i=0;i<=W;i++)Z[j*(W+1)+i]=cota(mx(i),my(j));
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=j*(W+1)+i,gx=(Z[q+1]-Z[q])/e,gy=(Z[q+W+1]-Z[q])/e,x=mx(i),y=my(j);
  const n=1/Math.hypot(gx*2.6,gy*2.6,1),l=(gx*2.6*.55+gy*2.6*.55+.63)*n;let r,g,b;
  if(!drone){const v=Math.min(1,.5+l*.8);r=251*v+4;g=250*v+4;b=247*v+4;const t=.55;r=r*t+251*(1-t);g=g*t+250*(1-t);b=b*t+247*(1-t)}
  else{const m=fbm(x*.05+50,y*.05+50,71,3),mata=dCorr(x,y)<20+m*32,ta=x>20&&y<eixo(x)-14,in_=dentro(x,y);
   if(mata){[r,g,b]=[58,78,44];const f=.75+.6*fbm(x*.16+9,y*.16+9,88,2);r*=f;g*=f;b*=f}
   else if(ta){const f=.94+.1*Math.sin((x*.35+y)*.62);[r,g,b]=[140*f,152*f,84*f]}
   else if(x>40){const f=.95+.08*Math.sin((x-y*.25)*.5);[r,g,b]=[186*f,158*f,116*f]}
   else{[r,g,b]=[150,150,98]}
   const f=(.82+.32*m)*(.42+l*.92)*(in_?1:.72);r*=f;g*=f;b*=f}
  const o=(j*W+i)*4;d.data[o]=r;d.data[o+1]=g;d.data[o+2]=b;d.data[o+3]=255}
 c.putImageData(d,0,0)}

function curvas(forte){const p=w<500?2:1,r=march((x,y)=>cota((x-w/2)/k-10,(y-h/2)/k-2),w,h,Math.round(w/8),Math.round(h/8),p,p*5);
 return `<g class="${forte?'cv':'cv fraca'}"><path class="mi" d="${r.mi}"/><path class="ma" d="${r.ma}"/></g>`+(forte?r.labs.filter(l=>l.x>60&&l.x<w-60&&l.y>40&&l.y<h-30).map(l=>tx(l.x,l.y+4,l.L,'lc')).join(''):'')}
function malha(){let s='',t='';const p=w<500?200:100;for(let x=-600;x<=600;x+=p)for(let y=-600;y<=600;y+=p){const a=X(x),b=Y(y);if(a>8&&a<w-8&&b>8&&b<h-8)s+=`M${a-5} ${b}h10M${a} ${b-5}v10`}
 for(let x=-600;x<=600;x+=200){const a=X(x);if(a>40&&a<w-50)t+=tx(a,15,nf(750000+x,0)+' E','co')}
 if(w>=500)for(let y=-600;y<=600;y+=200){const b=Y(y);if(b>50&&b<h-40)t+=tx(0,0,nf(7730000-y,0)+' N','co',`transform="translate(14 ${b}) rotate(-90)"`)}
 return `<path class="ma-lha" d="${s}"/>${t}`}
const casas=c=>EDIF.map(([x,y,a,b,g])=>`<path class="${c}" d="${lin(canto({x,y,w:a,h:b,a:g}),1)}"/>`).join('');
const agua=()=>`<path class="agua" d="${lin(faixaX(corr))}"/>`;
const divisa=c=>`<path class="${c}" d="${lin(P,1)}"/>`;
const marcos=(rot=1)=>P.map(([x,y],i)=>{const a=X(x),b=Y(y),l=Math.hypot(x,y),dx=x/l,dy=y/l;return `<circle class="mk" cx="${a}" cy="${b}" r="5"/><circle cx="${a}" cy="${b}" r="1.6" fill="#17181a"/>`+(rot?tx(a+dx*20,b+dy*17+4,'M-0'+(i+1),'b'):'')}).join('');
const CEN={
 levantamentos(){let s=agua()+`<path class="via" d="${lin([[-40,-330],[-52,-215],[-78,-150],[-128,-60]])}"/>`+casas('ed')+ARV.map(([x,y,r])=>`<circle class="arv" cx="${X(x)}" cy="${Y(y)}" r="${Math.max(2,r*k).toFixed(1)}"/>`).join('')+divisa('cerca');
  [[-235,-105],[-20,-150],[150,-110],[225,10],[20,10],[-90,20],[110,120],[-190,70]].forEach(([x,y],i)=>{if(w<500&&i%2)return;const a=X(x),b=Y(y);s+=`<path class="pc" d="M${a-4} ${b-4}l8 8M${a+4} ${b-4}l-8 8"/>`+tx(a+8,b+4,nf(cota(x,y),2),'pt')});
  return curvas(1)+s},
 regularizacao(){let s=agua()+casas('ed fraca')+divisa('lote');
  P.forEach((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);let az=Math.atan2(dx,-dy)*180/Math.PI;az=(az+360)%360;let gr=Math.floor(az),mi=Math.round((az-gr)*60);if(mi===60){gr++;mi=0}
   let r=Math.atan2(dy,dx)*180/Math.PI;const vira=r>90||r<-90;if(vira)r+=180;const o=vira?-9:17,mx=X((p[0]+q[0])/2),my=Y((p[1]+q[1])/2);
   s+=tx(0,o,(l*k>150?`${gr}°${String(mi).padStart(2,'0')}' · `:'')+nf(l)+' m','ds',`transform="translate(${mx} ${my}) rotate(${r.toFixed(1)})"`)});
  return curvas(0)+s+marcos()+tx(X(0),Y(0)-4,'Imóvel do exemplo','gr')+tx(X(0),Y(0)+17,nf(HA)+' ha','md')},
 'projetos-obras'(){let s=agua()+divisa('cerca');
  const T=[],a=canto(PL),b=canto(PL,13);for(let i=0;i<4;i++){const j=(i+1)%4,n=i%2?9:16;for(let t=0;t<=n;t++){const f=t/n,e=t%2?.5:1,p=[a[i][0]+(a[j][0]-a[i][0])*f,a[i][1]+(a[j][1]-a[i][1])*f],q=[b[i][0]+(b[j][0]-b[i][0])*f,b[i][1]+(b[j][1]-b[i][1])*f];T.push(lin([p,[p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e]]))}}
  s+=`<path class="talude" d="${T.join('')}"/><path class="plato" d="${lin(a,1)}"/>`+tx(X(PL.x),Y(PL.y)+(w<500?4:-2),'Plataforma','b')+(w<500?'':tx(X(PL.x),Y(PL.y)+15,'cota '+nf(PL.z),'pt md'));
  const bd=o=>{const L=[];for(let t=0;t<=EXT;t+=6)L.push(em(t,o));return L};
  s+=`<path class="rua" d="${lin([...bd(-6),...bd(6).reverse()],1)}"/>`+LOTES.map(l=>`<path class="lt" d="${lin(l,1)}"/>`).join('')+`<path class="eixo" d="${lin(RUA)}"/>`;
  let e='';for(let t=0;t<=EXT;t+=20){const g=t%100===0?11:7;e+=lin([em(t,-g),em(t,g)]);if(g===11&&t){const q=em(t,-22);s+=tx(X(q[0]),Y(q[1])+4,'E '+t/20,'b')}}
  return curvas(0)+s+`<path class="est" d="${e}"/>`},
 drone(){let s=casas('teto')+`<path class="terra" style="stroke-width:${(7*k).toFixed(1)}" d="${lin([[-40,-330],[-52,-215],[-78,-150],[-128,-60]])}"/>`+divisa('limite'),L=[],i=0;
  for(let y=-190;y<=190;y+=54,i++){const q=[[-330,y],[318,y]];L.push(...(i%2?q.reverse():q))}
  s+=`<path class="voo" d="${lin(L)}"/>`;
  [[-262,-118],[245,-70],[232,95],[-30,165],[-15,-28]].forEach(([x,y],n)=>{const a=X(x),b=Y(y);s+=`<g transform="translate(${a} ${b})"><circle r="8" fill="#fff"/><path d="M0 0V-8A8 8 0 0 1 8 0ZM0 0V8A8 8 0 0 1 -8 0Z" style="fill:#111"/><circle r="8" fill="none" stroke="#111"/></g>`+tx(a,b-14,'PC-'+(n+1),'b cl')});
  return s}};
const FICHA={
 levantamentos:['Levantamento planialtimétrico cadastral',()=>[['Área',nf(HA)+' ha'],['Desnível',nf(DESN,1)+' m'],['Equidistância',(w<500?2:1)+' m']]],
 regularizacao:['Georreferenciamento de imóvel rural',()=>[['Área',nf(HA)+' ha'],['Perímetro',nf(plen(P,true))+' m'],['Vértices',P.length+' marcos']]],
 'projetos-obras':['Projeto geométrico e de terraplenagem',()=>[['Eixo projetado',nf(EXT,0)+' m'],['Corte',nf(PL.corte,0)+' m³'],['Aterro',nf(PL.aterro,0)+' m³']]],
 drone:['Levantamento aerofotogramétrico',()=>[['Área',nf(HA)+' ha'],['Faixas de voo','8'],['Pontos de controle','5']]]};

function desenha(){
 w=area.clientWidth;if(!w)return;h=Math.round(w*(w<500?.92:.7));k=Math.min((w-(w<500?84:124))/620,(h-70)/405);
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);area.style.cssText=`aspect-ratio:auto;height:${h}px`;area.classList.toggle('foto',modo==='drone');fundo();
 const e=w<500?100:200,nx=w-26,ny=34;
 svg.innerHTML=malha()+CEN[modo]()+`<g class="esc" transform="translate(${w-e*k-18} ${h-16})"><path d="M0 -5V0H${e*k}V-5M${e*k/2} -5V0"/>${tx(e*k/2,-9,e+' m','md')}</g><g class="nor" transform="translate(${nx} ${ny})"><path d="M0 -20L6 0L0 -4L-6 0Z"/>${tx(0,15,'N','md')}</g>`;
 const [t,f]=FICHA[modo];$('#pr-t').textContent=t;$('#pr-d').innerHTML=f().map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
 svg.setAttribute('aria-label',`${t} de um terreno fictício, com ${f().map(x=>x.join(' ')).join(', ')}`)}

/* ---------- escolha do serviço ---------- */
const itens=[...document.querySelectorAll('.srv')];
const abre=id=>{modo=id;itens.forEach(i=>{const o=i.dataset.id===id;i.classList.toggle('on',o);i.querySelector('button').setAttribute('aria-expanded',o)});desenha()};
document.querySelector('.srvs').classList.add('js');
itens.forEach(i=>i.querySelector('button').addEventListener('click',()=>abre(i.dataset.id)));
abre('levantamentos');
let lw=area.clientWidth,tm;const ro=new ResizeObserver(()=>{if(area.clientWidth===lw)return;clearTimeout(tm);tm=setTimeout(()=>{lw=area.clientWidth;desenha()},120)});ro.observe(area);
}
