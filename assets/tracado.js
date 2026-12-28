/* Voos de uma estrada, organizados por base: divide o traçado, faz os voos das estradas de ligação e os extras, numera V-001, V-002… e escreve os KML.
   Só o Gerenciador usa. Entram [longitude, latitude] em graus; as medidas saem em metros, no elipsoide GRS80. */
(()=>{
const TOTAL=30000,LINHAS=300,DESVIO=10; // o que cabe sem travar o computador nem o celular da equipe
const grau=la=>{const e2=.00669438002290,r=Math.PI/180,s=1-e2*Math.sin(la*r)**2;return[6378137/Math.sqrt(s)*Math.cos(la*r)*r,6378137*(1-e2)/s**1.5*r]};
const dist=(p,q)=>{const k=grau((p[1]+q[1])/2);return Math.hypot((q[0]-p[0])*k[0],(q[1]-p[1])*k[1])};
const fimDe=l=>l[l.length-1],r7=p=>[+p[0].toFixed(7),+p[1].toFixed(7)];
/* tira pontos repetidos (menos de 0,5 m), sem mexer nas pontas */
function limpa(l){const o=[l[0]];for(let i=1;i<l.length-1;i++)if(dist(fimDe(o),l[i])>=.5)o.push(l[i]);const f=fimDe(l);if(o.length>1&&dist(fimDe(o),f)<.5)o.pop();o.push(f);return o}
/* emenda os pedaços que se encostam (até 50 m) */
function emenda(T){const L=T.filter(l=>l.length>1).map(l=>[...l]);
  for(let k=0;k<L.length;k++)for(let j=k+1;j<L.length;j++){const a=L[k],b=L[j];let n=null;
    if(dist(fimDe(a),b[0])<50)n=[...a,...b];else if(dist(fimDe(b),a[0])<50)n=[...b,...a];else if(dist(fimDe(a),fimDe(b))<50)n=[...a,...b.reverse()];else if(dist(a[0],b[0])<50)n=[...b.reverse(),...a];
    if(n){L[k]=n;L.splice(j,1);j=k}}
  return L.map(limpa).filter(l=>l.length>2||dist(l[0],l[1])>=1)}
/* a ordem da contagem: começa na ponta mais perto do lugar escolhido e segue sempre para o pedaço mais próximo */
function ordena(T,ini){const R=emenda(T),O=[];let p=ini||null;
  while(R.length){let k=0,v=false;if(p){let m=1/0;R.forEach((l,i)=>[[l[0],false],[fimDe(l),true]].forEach(([q,x])=>{const d=dist(p,q);if(d<m-1e-6){m=d;k=i;v=x}}))}
    const [l]=R.splice(k,1);if(v)l.reverse();O.push(l);p=fimDe(l)}
  return O}
/* a linha P com exatamente n vértices. Faltando, os trechos mais longos ganham pontos no meio; sobrando, ficam os que mais seguram a curva.
   fica: índices que não podem sair (com as pontas). desvio = quanto, em metros, a linha nova se afasta da original */
function vertices(P,n,fica){const m=P.length,k=grau((P[0][1]+P[m-1][1])/2),X=P.map(p=>[(p[0]-P[0][0])*k[0],(p[1]-P[0][1])*k[1]]);
  if(n<m){const pior=(a,b)=>{let d=-1,i=-1;for(let j=a+1;j<b;j++){const e=longe(X[j],X[a],X[b]);if(e>d){d=e;i=j}}return{a,b,d,i}};
    const F=fica||[0,m-1],S=F.slice(1).map((b,i)=>pior(F[i],b));while(S.length<n-1){let w=-1;S.forEach((s,i)=>{if(s.i>=0&&(w<0||s.d>S[w].d))w=i});const s=S[w];S.splice(w,1,pior(s.a,s.i),pior(s.i,s.b))}
    return{g:[P[0],...S.map(s=>P[s.b])],desvio:Math.max(0,...S.map(s=>s.d))}}
  let falta=n-m;if(!falta)return{g:P,desvio:0};
  const c=X.slice(1).map((x,i)=>Math.hypot(x[0]-X[i][0],x[1]-X[i][1])),q=c.map(()=>0),pede=d=>c.reduce((t,v)=>t+Math.max(0,Math.ceil(v/d-1e-9)-1),0);
  let a=0,b=Math.max(...c);for(let i=0;i<60;i++){const d=(a+b)/2;if(pede(d)<=falta)b=d;else a=d}
  c.forEach((v,i)=>{q[i]=Math.max(0,Math.ceil(v/b-1e-9)-1);falta-=q[i]});while(falta-->0){let w=0;c.forEach((v,i)=>{if(v/(q[i]+1)>c[w]/(q[w]+1))w=i});q[w]++}
  const g=[P[0]];for(let i=1;i<m;i++){for(let j=1;j<=q[i-1];j++){const f=j/(q[i-1]+1);g.push([P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f])}g.push(P[i])}
  return{g,desvio:0}}
/* distância do ponto p ao trecho reto a–b, em metros */
const longe=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy,x=p[0]-a[0],y=p[1]-a[1],t=q?Math.max(0,Math.min(1,(x*dx+y*dy)/q)):0;return Math.hypot(x-t*dx,y-t*dy)};
/* correção inteligente: a menor quantidade de vértices que não deixa a linha sair mais de DESVIO metros do traçado. Se n já basta, ficam n */
function certa(P,n){if(P.length>160)P=vertices(P,160).g;const m=P.length,k=grau(P[0][1]),X=P.map(p=>[(p[0]-P[0][0])*k[0],(p[1]-P[0][1])*k[1]]),c=Array(m).fill(1/0),de=Array(m).fill(0);c[0]=1;
  for(let a=0;a<m-1;a++)for(let b=a+1;b<m;b++){if(c[a]+1>=c[b])continue;let ok=true;for(let j=a+1;j<b;j++)if(longe(X[j],X[a],X[b])>DESVIO){ok=false;break}if(ok){c[b]=c[a]+1;de[b]=a}}
  const F=[m-1];while(F[0])F.unshift(de[F[0]]);let q=Math.max(n,F.length),v=vertices(P,q,F);while(v.desvio>DESVIO&&q<m)v=vertices(P,++q,F);return v}
/* quanto a linha g, ajustada à mão, se afasta do traçado P */
function desvio(P,g){const k=grau(P[0][1]),X=l=>l.map(p=>[(p[0]-P[0][0])*k[0],(p[1]-P[0][1])*k[1]]),A=X(P),B=X(g),f=(U,V)=>U.reduce((t,p)=>{let d=1/0;for(let i=1;i<V.length;i++)d=Math.min(d,longe(p,V[i-1],V[i]));return Math.max(t,d)},0);return Math.max(f(A,B),f(B,A))}
/* uma linha medida: f = comprimento, onde(d) = ponto a d metros do início, corta(a,b) = pedaço entre a e b */
function regua(l){const D=[0];for(let i=1;i<l.length;i++)D.push(D[i-1]+dist(l[i-1],l[i]));const f=fimDe(D),
  onde=d=>{let a=0,b=D.length-1;while(b-a>1){const m=a+b>>1;if(D[m]<=d)a=m;else b=m}const t=(d-D[a])/(D[b]-D[a]||1);return[l[a][0]+(l[b][0]-l[a][0])*t,l[a][1]+(l[b][1]-l[a][1])*t]};
  return{l,D,f,onde,corta:(a,b)=>[onde(a),...l.filter((_,i)=>D[i]>a+.5&&D[i]<b-.5),onde(b)],
    /* o lugar da linha mais perto do ponto p: {d: distância, s: metros desde o início, q: o ponto na linha} */
    perto(p){const k=grau(p[1]);let r={d:1/0};for(let i=1;i<l.length;i++){const a=[(l[i-1][0]-p[0])*k[0],(l[i-1][1]-p[1])*k[1]],b=[(l[i][0]-p[0])*k[0],(l[i][1]-p[1])*k[1]],dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/q)):0,d=Math.hypot(a[0]+t*dx,a[1]+t*dy);if(d<r.d)r={d,s:D[i-1]+(D[i]-D[i-1])*t,q:[l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t]}}return r}}}
const maisPerto=(E,p)=>E.reduce((r,x,e)=>{const y=x.perto(p);return y.d<r.d?{...y,e}:r},{d:1/0});
/* onde a estrada de ligação w encosta no traçado: cruzamentos e pontas a até 60 m. [{e: pedaço, s: metros no traçado, c: metros na ligação, p: ponto}] */
function encontros(E,w){const O=[],poe=x=>{if(!O.some(y=>y.e===x.e&&Math.abs(y.s-x.s)<100&&Math.abs(y.c-x.c)<100))O.push(x)};
  E.forEach((x,e)=>{const k=grau(x.l[0][1]);for(let i=1;i<x.l.length;i++){const a=x.l[i-1],b=x.l[i],x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
      for(let j=1;j<w.l.length;j++){const c=w.l[j-1],d=w.l[j];if(Math.max(c[0],d[0])<x0||Math.min(c[0],d[0])>x1||Math.max(c[1],d[1])<y0||Math.min(c[1],d[1])>y1)continue;
        const rx=(b[0]-a[0])*k[0],ry=(b[1]-a[1])*k[1],sx=(d[0]-c[0])*k[0],sy=(d[1]-c[1])*k[1],z=rx*sy-ry*sx;if(!z)continue;const qx=(c[0]-a[0])*k[0],qy=(c[1]-a[1])*k[1],t=(qx*sy-qy*sx)/z,u=(qx*ry-qy*rx)/z;
        if(t>=0&&t<=1&&u>=0&&u<=1)poe({e,s:x.D[i-1]+(x.D[i]-x.D[i-1])*t,c:w.D[j-1]+(w.D[j]-w.D[j-1])*u,p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]})}}
    for(const c of [0,w.f]){const r=x.perto(w.onde(c));if(r.d<=60)poe({e,s:r.s,c,p:r.q})}
    for(const s of [0,x.f]){const p=x.onde(s),r=w.perto(p);if(r.d<=60)poe({e,s,c:r.s,p})}});
  return O.sort((a,b)=>a.c-b.c)}
/* de que lado do traçado (rumo da contagem) a ligação sai */
function lado(x,s,w,c,v){const a=x.onde(Math.max(0,s-60)),b=x.onde(Math.min(x.f,s+60)),p=w.onde(c),q=w.onde(Math.max(0,Math.min(w.f,c+v*200))),k=grau(a[1]),mx=(b[0]-a[0])*k[0],my=(b[1]-a[1])*k[1],vx=(q[0]-p[0])*k[0],vy=(q[1]-p[1])*k[1],g=Math.atan2(mx*vy-my*vx,mx*vx+my*vy)*180/Math.PI;
  return Math.abs(g)<25?['em frente',1]:Math.abs(g)>155?['para trás',2]:g<0?['direita',0]:['esquerda',3]}
const letra=i=>i<26?String.fromCharCode(65+i):letra(Math.floor(i/26)-1)+letra(i%26);
const kmT=(a,b)=>[a,b].map(v=>(v/1000).toFixed(2).replace('.',',')).join(' a ')+' km';
/* T: linhas do projeto; vi: ligações [{i,g}]; ex: voos extras [{i,g,b: ponto da base escolhida}].
   o: {k: km entre divisas, s: sobreposição em metros, n: vértices por linha, c: 1 com a correção inteligente, i: de onde começa a contagem,
       pt: marcas [[lo,la] divisa | [lo,la,1] base], nv: {voo: vértices só dele}, gm: {voo: linha ajustada à mão}, fo: {voo tirado: 1}}.
   Cada base serve o trecho de trás e o da frente; no encontro com uma ligação sempre há base. Todo voo começa na ponta da base, e a sobreposição fica metade para cada lado da divisa.
   Sai {L: [{k: código, n: nome, b: número da base, t: o que é, m: metros, P: caminho, g: vértices, d: desvio, mao, nv}], B: [{n,p}], S: sobreposições, V: divisas sem base, soltas: ligações que não encostam, F, eixo, ini} ou {erro} */
function plano(T,vi,ex,o){const k=+o.k*1000,s=+o.s,n=+o.n,h=s/2,E=ordena(T,o.i).map(regua),F=E.reduce((t,x)=>t+x.f,0),R=x=>({F,ini:E[0]?.l[0],eixo:E.map(x=>x.l),L:[],B:[],S:[],V:[],soltas:[],...x});
  if(!E.length)return R({erro:'eixo'});if(!(k>=100&&k<=50000))return R({erro:'km'});if(!(s>=0&&s<k))return R({erro:'sob'});if(!Number.isInteger(n)||n<2)return R({erro:'vert'});
  if(F/k>LINHAS*2)return R({erro:'linhas'});
  const min=Math.max(s,20),W=vi.map(v=>regua(limpa(v.g))),C=W.map(w=>encontros(E,w)),soltas=C.map((c,i)=>c.length?0:letra(i)).filter(Boolean),M=(o.pt||[]).map(p=>({...maisPerto(E,p),b:p[2]?1:0})),B=[],L=[],S=[],V=[];let antes=0;
  const voo=(b,ord,t,k,P)=>L.push({b,ord,t,k,P}),pt=p=>r7(p).map(v=>v.toFixed(5)).join(',');
  E.forEach((x,e)=>{const N=[{s:0},{s:x.f}],fixa=(s,b,p,v)=>{const j=N.find(y=>Math.abs(y.s-s)<min);if(j){if(b&&!j.b){j.b=1;j.p=p}return}N.push({s,b,p})};
    C.flat().filter(c=>c.e===e).forEach(c=>fixa(c.s,1,c.p));M.filter(m=>m.e===e).sort((a,b)=>b.b-a.b).forEach(m=>fixa(m.s,m.b,m.q));
    N.sort((a,b)=>a.s-b.s);const Q=[N[0]];for(let j=1;j<N.length;j++){const a0=N[j-1].s,G=[];for(let a=a0+k;N[j].s-a>=min;a+=k)G.push(a);const u=G.length;if(u&&N[j].s-G[u-1]<k/2)G[u-1]=((u>1?G[u-2]:a0)+N[j].s)/2; // sobra curta: os dois últimos trechos ficam iguais
      G.forEach(s=>Q.push({s}));Q.push(N[j])}
    const z=Q.length-1,vai=[];for(let j=0;j<z;j++){if(Q[j].b)vai.push(1);else if(j===z-1&&!Q[z].b){Q[j].b=1;vai.push(1)}else{Q[j+1].b=1;vai.push(0)}}
    Q.forEach((q,j)=>{q.p=q.p||x.onde(q.s);if(q.b){q.B=B.length;B.push({p:q.p,e,s:q.s})}else if(j&&j<z)V.push(r7(q.p));if(j&&j<z&&h)S.push(x.corta(Math.max(0,q.s-h),Math.min(x.f,q.s+h)).map(r7))});
    vai.forEach((f,j)=>{const a=j?Math.max(0,Q[j].s-h):0,b=j===z-1?x.f:Math.min(x.f,Q[j+1].s+h),P=x.corta(a,b);if(!f)P.reverse();voo(f?Q[j].B:Q[j+1].B,f?200:100,kmT(antes+a,antes+b),`p${pt(P[0])};${pt(fimDe(P))}`,P)});antes+=x.f});
  const daBase=p=>B.reduce((r,b,i)=>{const d=dist(p,b.p);return d<r.d?{d,i}:r},{d:1/0,i:0});
  W.forEach((w,i)=>C[i].forEach((c,j,J)=>{const b=daBase(c.p).i,x=E[c.e],faz=(a,z,v)=>{const P=w.corta(Math.max(0,a),Math.min(w.f,z));if(v<0)P.reverse();const [t,q]=lado(x,c.s,w,c.c,v);voo(b,i/50+q/1000,`Estrada ${letra(i)}, ${t}`,`w${vi[i].i};${pt(P[0])};${pt(fimDe(P))}`,P)};
    const y=J[j+1],u=J[j-1],G=y?y.c-c.c:0,H=u?c.c-u.c:0;let dois=0;
    if(!y){if(w.f-c.c>=min){faz(c.c-h,c.c+k,1);dois++}}else if(G>=min)faz(c.c-h,G<=k+min?y.c+h:G<2*k?c.c+G/2+h:c.c+k,1),dois++;
    if(!u){if(c.c>=min){faz(c.c-k,c.c+h,-1);dois++}}else if(H>k+min)faz(H<2*k?c.c-H/2-h:c.c-k,c.c+h,-1),dois++;
    if(dois&&h&&(c.c>min&&w.f-c.c>min))S.push(w.corta(Math.max(0,c.c-h),Math.min(w.f,c.c+h)).map(r7))}));
  ex.forEach((v,i)=>{let P=limpa(v.g);const a=daBase(P[0]),z=daBase(fimDe(P)),b=v.b?daBase(v.b).i:z.d<a.d?z.i:a.i;if(dist(B[b].p,fimDe(P))<dist(B[b].p,P[0]))P=[...P].reverse();voo(b,300+i,'Voo extra','x'+v.i,P)});
  if(L.length>LINHAS)return R({erro:'linhas'});
  for(let i=L.length-1;i>=0;i--)if(o.fo&&Object.hasOwn(o.fo,L[i].k))L.splice(i,1);if(!L.length)return R({erro:'eixo'});
  const usa=B.map((b,i)=>i).filter(i=>L.some(f=>f.b===i));L.forEach(f=>{f.b=usa.indexOf(f.b)});B.splice(0,B.length,...usa.map(i=>B[i])); // base que ficou sem voo não entra na contagem
  L.sort((a,b)=>a.b-b.b||a.ord-b.ord);L.forEach(f=>{f.m=regua(f.P).f});
  const max=Math.max(2,Math.min(Math.floor(TOTAL/L.length),Math.floor(Math.min(...L.map(c=>c.m))*10)));if(n>max)return R({erro:'max',max,nl:L.length});
  const nv=o.nv||{},gm=o.gm||{};let passo=1/0;
  const O=L.map((f,i)=>{const a=Object.hasOwn(gm,f.k)?gm[f.k]:0,q=Object.hasOwn(nv,f.k)?Math.max(2,Math.min(max,+nv[f.k]||n)):0,v=a?{g:a,desvio:desvio(f.P,a)}:q?vertices(f.P,q):o.c?certa(f.P,n):vertices(f.P,n);passo=Math.min(passo,f.m/(v.g.length-1));
    return{k:f.k,n:nome(i+1),b:f.b,t:f.t,m:f.m,P:f.P,g:v.g.map(r7),d:v.desvio,...(a?{mao:1}:q?{nv:q}:{})}});
  if(O.reduce((t,f)=>t+f.g.length,0)>TOTAL*1.5)return R({erro:'max',max,nl:L.length});
  return R({L:O,B:B.map((b,i)=>({n:`Base ${i+1}`,p:r7(b.p)})),S,V,soltas,passo,max})}
const nome=i=>'V-'+String(i).padStart(3,'0');
/* uma cor para cada voo. Verde e vermelho ficam de fora: no mapa, são concluído e refazer */
function cor(i){const h=(i*.61803399+.78)%1*220,H=h<45?15+h:h+125,s=.82,l=[.5,.62,.42][i%3],a=s*Math.min(l,1-l),f=n=>{const k=(n+H/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
/* identifica de qual desenho e de quais números os voos saíram */
const marca=(...o)=>{let h=2166136261;const t=JSON.stringify(o);for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)+t.length.toString(36)};
/* ---------- KML: a cor vai como transparência, azul, verde e vermelho ---------- */
const X=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),pos=p=>`${p[0].toFixed(7)},${p[1].toFixed(7)},0`;
const linha=(n,d,g,c,w)=>`<Placemark><name>${X(n)}</name>${d?`<description>${X(d)}</description>`:''}<Style><LineStyle><color>ff${c.slice(5,7)}${c.slice(3,5)}${c.slice(1,3)}</color><width>${w}</width></LineStyle></Style><LineString><tessellate>1</tessellate><coordinates>${g.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`;
const doc=(n,x)=>`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>${X(n)}</name>\n${x}</Document>\n</kml>`;
/* L: [{n, d: descrição, g, c: cor, b: base}]; eixo: as linhas desenhadas; B: [{n,p}] as bases */
const kmlTudo=(n,L,eixo,B)=>doc(n,(eixo||[]).map((g,i,E)=>linha(E.length>1?`Traçado ${i+1}`:'Traçado','',g,'#ffffff',2)).join('')+[...new Set(L.map(f=>f.b||''))].map(b=>{const p=(B||[]).find(x=>x.n===b);return`<Folder><name>${X(b||'Voos')}</name>\n${p?`<Placemark><name>${X(b)}</name><Point><coordinates>${pos(p.p)}</coordinates></Point></Placemark>\n`:''}${L.filter(f=>(f.b||'')===b).map(f=>linha(f.n,f.d,f.g,f.c,5)).join('')}</Folder>\n`}).join(''));
const kmlUm=f=>doc(f.n,linha(f.n,f.d,f.g,f.c,5));
window.TRACADO={plano,vertices,certa,desvio,regua,maisPerto,encontros,ordena,emenda,dist,DESVIO,cor,marca,nome,kmlTudo,kmlUm,TOTAL,LINHAS};
})();
