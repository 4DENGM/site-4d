/* Voos de uma estrada, organizados por base: divide o traçado principal pelo raio de alcance da base, faz os voos dos outros traçados, numera V-001, V-002… e escreve os KML.
   Só o Gerenciador usa. Entram [longitude, latitude] em graus; as medidas saem em metros, no elipsoide GRS80. */
(()=>{
const TOTAL=30000,LINHAS=300,DESVIO=10; // o que cabe sem travar o computador nem o celular da equipe
const grau=la=>{const e2=.00669438002290,r=Math.PI/180,s=1-e2*Math.sin(la*r)**2;return[6378137/Math.sqrt(s)*Math.cos(la*r)*r,6378137*(1-e2)/s**1.5*r]};
const dist=(p,q)=>{const k=grau((p[1]+q[1])/2);return Math.hypot((q[0]-p[0])*k[0],(q[1]-p[1])*k[1])};
const fimDe=l=>l[l.length-1],r7=p=>[+p[0].toFixed(7),+p[1].toFixed(7)];
/* tira pontos repetidos (menos de 0,5 m), sem mexer nas pontas */
function limpa(l){const o=[l[0]];for(let i=1;i<l.length-1;i++)if(dist(fimDe(o),l[i])>=.5)o.push(l[i]);const f=fimDe(l);if(o.length>1&&dist(fimDe(o),f)<.5)o.pop();o.push(f);return o}
/* emenda os pedaços que se encostam (até 50 m) e seguem no mesmo rumo (até 60° de curva): em um encontro de estradas, cada uma continua a sua */
function emenda(T){const L=T.filter(l=>l.length>1).map(l=>[...l]),rumo=l=>{const f=fimDe(l),k=grau(f[1]);let i=l.length-2;while(i>0&&dist(l[i],f)<20)i--;return Math.atan2((f[1]-l[i][1])*k[1],(f[0]-l[i][0])*k[0])};
  for(let k=0;k<L.length;k++)for(;;){let m=null;for(let j=0;j<L.length;j++)if(j!==k)for(const a of [0,1])for(const b of [0,1]){const A=L[k],B=L[j];if(dist(a?A[0]:fimDe(A),b?fimDe(B):B[0])>=50)continue;const A1=a?[...A].reverse():A,B1=b?[...B].reverse():B,g=Math.abs(((rumo(A1)-rumo([...B1].reverse())-Math.PI)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(g<=Math.PI/3&&(!m||g<m.g))m={g,j,l:a?[...B1].reverse().concat(A):[...A,...B1]}}
    if(!m)break;L[k]=m.l;L.splice(m.j,1);if(m.j<k)k--}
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
/* onde o traçado w encosta no principal: cruzamentos e pontas a até 60 m. [{e: pedaço, s: metros no principal, c: metros em w, p: ponto}] */
function encontros(E,w){const O=[],poe=x=>{if(!O.some(y=>y.e===x.e&&Math.abs(y.s-x.s)<100&&Math.abs(y.c-x.c)<100))O.push(x)};
  E.forEach((x,e)=>{const k=grau(x.l[0][1]);for(let i=1;i<x.l.length;i++){const a=x.l[i-1],b=x.l[i],x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
      for(let j=1;j<w.l.length;j++){const c=w.l[j-1],d=w.l[j];if(Math.max(c[0],d[0])<x0||Math.min(c[0],d[0])>x1||Math.max(c[1],d[1])<y0||Math.min(c[1],d[1])>y1)continue;
        const rx=(b[0]-a[0])*k[0],ry=(b[1]-a[1])*k[1],sx=(d[0]-c[0])*k[0],sy=(d[1]-c[1])*k[1],z=rx*sy-ry*sx;if(!z)continue;const qx=(c[0]-a[0])*k[0],qy=(c[1]-a[1])*k[1],t=(qx*sy-qy*sx)/z,u=(qx*ry-qy*rx)/z;
        if(t>=0&&t<=1&&u>=0&&u<=1)poe({e,s:x.D[i-1]+(x.D[i]-x.D[i-1])*t,c:w.D[j-1]+(w.D[j]-w.D[j-1])*u,p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]})}}
    for(const c of [0,w.f]){const r=x.perto(w.onde(c));if(r.d<=60)poe({e,s:r.s,c,p:r.q})}
    for(const s of [0,x.f]){const p=x.onde(s),r=w.perto(p);if(r.d<=60)poe({e,s,c:r.s,p})}});
  return O.sort((a,b)=>a.c-b.c)}
/* de que lado do principal (rumo da contagem) o outro traçado sai */
function lado(x,s,w,c,v){const a=x.onde(Math.max(0,s-60)),b=x.onde(Math.min(x.f,s+60)),p=w.onde(c),q=w.onde(Math.max(0,Math.min(w.f,c+v*200))),k=grau(a[1]),mx=(b[0]-a[0])*k[0],my=(b[1]-a[1])*k[1],vx=(q[0]-p[0])*k[0],vy=(q[1]-p[1])*k[1],g=Math.atan2(mx*vy-my*vx,mx*vx+my*vy)*180/Math.PI;
  return Math.abs(g)<25?['em frente',1]:Math.abs(g)>155?['para trás',2]:g<0?['direita',0]:['esquerda',3]}
const kmT=(a,b)=>[a,b].map(v=>(v/1000).toFixed(2).replace('.',',')).join(' a ')+' km';
/* ---------- raio de alcance: distância em linha reta da base até o drone, não o comprimento da linha ---------- */
/* andando da marca s no rumo v (1 ou -1), a marca em que a linha sai do raio r em volta de p; sem sair, a ponta da linha */
function alcance(x,s,v,r,p=x.onde(s)){const k=grau(p[1]),X=q=>[(q[0]-p[0])*k[0],(q[1]-p[1])*k[1]],D=x.D,u=D.length;let i=0,z=u-1;while(z-i>1){const m=i+z>>1;if(D[m]<=s)i=m;else z=m}if(v>0)i++;else if(D[i]>=s&&i)i--;
  let a=X(x.onde(s)),sa=s;for(;i>=0&&i<u;i+=v){const b=X(x.l[i]);if(Math.hypot(...b)>r){const dx=b[0]-a[0],dy=b[1]-a[1],A=dx*dx+dy*dy,B=a[0]*dx+a[1]*dy,C=a[0]*a[0]+a[1]*a[1]-r*r,t=A?Math.max(0,Math.min(1,(-B+Math.sqrt(Math.max(0,B*B-A*C)))/A)):0;return sa+(D[i]-sa)*t}a=b;sa=D[i]}
  return v>0?x.f:0}
const maisLonge=(P,p)=>P.reduce((m,q)=>Math.max(m,dist(p,q)),0);
/* o lugar mais adiante para a base que ainda alcança a marca d0, sem passar de lim */
function volta(x,d0,lim,r){const ok=s=>alcance(x,s,-1,r)<=d0+.01;let a=Math.min(d0+r*.9995,lim),b;if(a>=lim)return lim;for(;;){b=Math.min(a+50,lim);if(!ok(b))break;if(b>=lim)return lim;a=b}for(let i=0;i<24;i++){const m=(a+b)/2;if(ok(m))a=m;else b=m}return a}
/* cobre a linha da marca A.s até Z.s (b: ali já tem base) com raio r, cada base servindo um voo para trás e um para a frente. [{d, e: divisas, s: marca da base, v: rumo}] */
function cobre(x,A,Z,r,h,teto){const R=[];let d=A.s,b=A.b;
  while(R.length<=teto){if(b){const al=alcance(x,d,1,r);if(al>=Math.min(x.f,Z.s+h)-.01){R.push({d,e:Z.s,s:d,v:1});break}R.push({d,e:al-h,s:d,v:1});d=al-h;b=0;continue}
    const lo=Math.max(0,d-h);if(Z.b?alcance(x,Z.s,-1,r)<=lo+.01:alcance(x,d,1,r)>=x.f-.01){R.push(Z.b?{d,e:Z.s,s:Z.s,v:-1}:{d,e:Z.s,s:d,v:1});break}
    const s=volta(x,lo,Z.s,r);R.push({d,e:s,s,v:-1});if(s>=Z.s-.01)break;d=s;b=1}
  return R}
/* o trecho entre duas marcas. Sem deixar sobra: todos entre 95% e 105% do raio. Com sobra, aj escolhe: 0 o último fica curto, 1 todos iguais, 2 os dois últimos iguais */
function trecho(x,A,Z,K,h,aj,teto){const conta=(a,r,n)=>cobre(x,a,Z,r,h,n).length,menor=(a,n,lo,hi)=>{for(let i=0;i<30;i++){const m=(lo+hi)/2;if(conta(a,m,n)<=n)hi=m;else lo=m}return hi},R=cobre(x,A,Z,K,h,teto),n=R.length,piso=Math.max(h*1.2,K*.02);
  if(n<2||n>teto)return{R};const r=menor(A,n,piso,K);if(r>=K*.95)return{R:cobre(x,A,Z,r,h,n)};
  if(conta(A,K*1.05,n-1)<=n-1)return{R:cobre(x,A,Z,menor(A,n-1,K,K*1.05),h,n)};
  if(aj===1)return{R:cobre(x,A,Z,r,h,n),sobra:1};
  if(aj===2){const u=R[n-3],a=u?{s:u.e,b:u.v<0?1:0}:A;return{R:[...R.slice(0,n-2),...cobre(x,a,Z,menor(a,2,piso,K),h,2)],sobra:1}}
  R[n-1].c=1;return{R,sobra:1}}
/* a linha x inteira, com base nas marcas fixas N. O trecho que vai da ponta até uma base sai da base, para a sobra ficar na ponta */
function linhaToda(x,N,K,h,aj){const O=[];let sobra=0;for(let j=1;j<N.length;j++){const A={s:N[j-1].s,b:N[j-1].b?1:0},Z={s:N[j].s,b:N[j].b?1:0};let t;
    if(!A.b&&Z.b){const y=regua([...x.l].reverse()),f=y.f;t=trecho(y,{s:f-Z.s,b:1},{s:f-A.s,b:0},K,h,aj,LINHAS);t.R=t.R.map(q=>({...q,d:f-q.e,e:f-q.d,s:f-q.s,v:-q.v})).reverse()}else t=trecho(x,A,Z,K,h,aj,LINHAS);
    O.push(...t.R);if(t.sobra)sobra++;if(O.length>LINHAS)break}
  return{O,sobra}}
/* T: o traçado principal; W: os outros [{i, g, s: onde os voos dele começam, a: 1 = corta no raio, dv: 1 = divide em vários voos}].
   o: {k: raio de alcance em km, s: sobreposição em metros, n: vértices por voo, c: 1 com a correção inteligente, m: início de voo do principal, aj: o que fazer com a sobra,
       nv: {voo: vértices só dele}, gm: {voo: linha ajustada à mão}, fo: {voo tirado: 1}}.
   Onde outro traçado encosta no principal sempre há base. Todo voo começa na ponta da base, e a sobreposição fica metade para cada lado da divisa.
   Sai {L: [{k: código, n: nome, b: número da base, t: o que é, w: número do outro traçado, m: metros, al: alcance em metros, c: 1 = ficou curto, P: caminho, g: vértices, d: desvio, mao, nv}],
        B: [{n,p,m: 1 = marcada}], S: sobreposições, V: divisas, sem: traçados sem início marcado, sobra, F, eixo, ini} ou {erro} */
function plano(T,W,o){const K=+o.k*1000,s=+o.s,n=+o.n,h=s/2,min=Math.max(s,60);let E=ordena(T,null).map(regua);
  if(o.m&&E.some(x=>[x.l[0],fimDe(x.l)].some(p=>dist(p,o.m)<min)))E=ordena(T,o.m).map(regua);
  const F=E.reduce((t,x)=>t+x.f,0),R=x=>({F,ini:E[0]?.l[0],eixo:E.map(x=>x.l),L:[],B:[],S:[],V:[],sem:[],sobra:0,K,...x});
  if(!E.length)return R({erro:'eixo'});if(!(K>=100&&K<=50000))return R({erro:'km'});if(!(s>=0&&s<K))return R({erro:'sob'});if(!Number.isInteger(n)||n<2)return R({erro:'vert'});
  const X=W.map(w=>{const x=regua(limpa(w.g));let J;if(w.s){const r=x.perto(w.s),c=r.s<min?0:x.f-r.s<min?x.f:r.s,p=x.onde(c),q=maisPerto(E,p);J=[q.d<=60?{e:q.e,s:q.s,c,p:q.q}:{c,p}]}else J=encontros(E,x);return{w,x,J}});
  if(X.reduce((t,y)=>t+(y.w.dv?y.x.f:0),F)/K>LINHAS*2)return R({erro:'linhas'});
  const B=[],L=[],S=[],V=[],sem=[],pt=p=>r7(p).map(v=>v.toFixed(5)).join(',');let antes=0,sobra=0;
  const voo=(b,ord,t,k,P,x)=>L.push({b,ord,t,k:`${k}${pt(P[0])};${pt(fimDe(P))}`,P,...x}),daBase=p=>B.reduce((r,b,i)=>{const d=dist(p,b.p);return d<r.d?{d,i}:r},{d:1/0,i:-1});
  /* uma linha dividida em vários voos: o principal, ou outro traçado comprido */
  const divide=(x,N,nome,cod,ord,marca,extra)=>{N=[{s:0},{s:x.f},...N].reduce((A,q)=>{const j=A.find(y=>Math.abs(y.s-q.s)<min);if(!j)A.push(q);else if(q.b&&!j.b)Object.assign(j,{b:1,p:q.p,i:q.i,m:q.m});else if(q.m)j.m=1;return A},[]).sort((a,b)=>a.s-b.s);
    const {O,sobra:so}=linhaToda(x,N,K,h,+o.aj||0),I=new Map();sobra+=so;if(O.length>LINHAS)return false;
    const base=s=>{for(const [q,i] of I)if(Math.abs(q-s)<1)return i;const f=N.find(y=>y.b&&Math.abs(y.s-s)<1);let i=f?.i;if(i==null){i=B.length;B.push({p:f?.p||x.onde(s),o:marca(s),...(f?.m?{m:1}:{})})}I.set(s,i);return i};
    [...new Set(O.map(q=>q.s))].sort((a,b)=>a-b).forEach(base);
    O.forEach((q,j)=>{const a=Math.max(0,q.d-h),b=Math.min(x.f,q.e+h),P=x.corta(a,b);if(q.v<0)P.reverse();voo(base(q.s),ord+(q.v>0?100:0),nome+kmT(antes*!extra+a,antes*!extra+b),cod,P,{...extra,...(q.c?{c:1}:{})});
      if(j){if(h)S.push(x.corta(Math.max(0,q.d-h),Math.min(x.f,q.d+h)).map(r7));if(![...I.keys()].some(s=>Math.abs(s-q.d)<1))V.push(r7(x.onde(q.d)))}});return true};
  for(const [e,x] of E.entries()){const N=X.flatMap(y=>y.J.filter(c=>c.e===e).map(c=>({s:c.s,b:1,p:c.p,...(y.w.s?{m:1}:{})})));if(o.m){const r=maisPerto(E,o.m);if(r.e===e)N.unshift({s:r.s,b:1,p:r.q,m:1})}
    if(!divide(x,N,'','p',100,s=>e*1e7+s))return R({erro:'linhas'});antes+=x.f}
  for(const [i,{w,x,J}] of X.entries()){const nm=`Traçado ${i+2}`,cod=`w${w.i};`,no=p=>{const q=maisPerto(E,p);return q.e*1e7+q.s+.5};
    if(!J.length){sem.push(i);const a=daBase(x.l[0]),z=daBase(fimDe(x.l));J.push(z.d<a.d?{c:x.f,p:fimDe(x.l)}:{c:0,p:x.l[0]})}
    /* longe de todas as bases, o traçado ganha a dele */
    J.forEach(c=>{const b=daBase(c.p);if(b.d>K-h||w.dv&&b.d>min){c.b=B.length;B.push({p:c.p,o:no(c.p),...(w.s?{m:1}:{})})}else c.b=b.i});
    if(w.dv){if(!divide(x,J.map(c=>({s:c.c,b:1,p:B[c.b].p,i:c.b})),nm+', ','w'+w.i+';',300+i,s=>no(x.onde(s)),{w:i}))return R({erro:'linhas'});continue}
    const Q=[],faz=(c,z,v)=>{const p=B[c.b].p,lim=w.a?alcance(x,c.c,v,K,p):v*1/0,a=Math.max(0,c.c-h),b=Math.min(x.f,c.c+h),P=v>0?x.corta(a,Math.min(x.f,z,lim)):x.corta(Math.max(0,z,lim),b).reverse(),[t,q]=c.e!=null?lado(E[c.e],c.s,x,c.c,v):['lado '+(v>0?2:1),v>0?1:0];Q.push({c,P,t,q})};
    J.forEach((c,j)=>{const y=J[j+1],u=J[j-1],p=B[c.b].p;
      if(y){const junto=alcance(x,c.c,1,K,p)>=Math.min(x.f,y.c+h)-.01;faz(c,junto?y.c+h:(c.c+y.c)/2+h,1)}else if(x.f-c.c>=min||J.length===1&&c.c<min)faz(c,x.f,1);
      if(u){if(alcance(x,u.c,1,K,B[u.b].p)<Math.min(x.f,c.c+h)-.01)faz(c,(u.c+c.c)/2-h,-1)}else if(c.c>=min)faz(c,0,-1);
      if(h&&c.c>min&&x.f-c.c>min)S.push(x.corta(Math.max(0,c.c-h),Math.min(x.f,c.c+h)).map(r7))});
    Q.forEach(({c,P,t,q})=>voo(c.b,(c.e!=null?0:400)+i/50+q/1000,Q.length>1?`${nm}, ${t}`:nm,cod,P,{w:i,solto:1}))}
  if(L.length>LINHAS)return R({erro:'linhas'});
  for(let i=L.length-1;i>=0;i--)if(o.fo&&Object.hasOwn(o.fo,L[i].k))L.splice(i,1);if(!L.length)return R({erro:'eixo'});
  const usa=B.map((b,i)=>i).filter(i=>L.some(f=>f.b===i)).sort((a,b)=>B[a].o-B[b].o);L.forEach(f=>{f.b=usa.indexOf(f.b)});B.splice(0,B.length,...usa.map(i=>B[i])); // base que ficou sem voo não entra na contagem
  L.sort((a,b)=>a.b-b.b||a.ord-b.ord);L.forEach(f=>{f.m=regua(f.P).f});
  const max=Math.max(2,Math.min(Math.floor(TOTAL/L.length),Math.floor(Math.min(...L.map(c=>c.m))*10)));if(n>max)return R({erro:'max',max,nl:L.length});
  const nv=o.nv||{},gm=o.gm||{};let passo=1/0;
  const O=L.map((f,i)=>{const a=Object.hasOwn(gm,f.k)?gm[f.k]:0,q=Object.hasOwn(nv,f.k)?Math.max(2,Math.min(max,+nv[f.k]||n)):0,v=a?{g:a,desvio:desvio(f.P,a)}:q?vertices(f.P,q):o.c?certa(f.P,n):vertices(f.P,n);passo=Math.min(passo,f.m/(v.g.length-1));
    return{k:f.k,n:nome(i+1),b:f.b,t:f.t,m:f.m,al:maisLonge(a||f.P,B[f.b].p),P:f.P,g:v.g.map(r7),d:v.desvio,...(f.w!=null?{w:f.w}:{}),...(f.solto?{solto:1}:{}),...(f.c?{c:1}:{}),...(a?{mao:1}:q?{nv:q}:{})}});
  if(O.reduce((t,f)=>t+f.g.length,0)>TOTAL*1.5)return R({erro:'max',max,nl:L.length});
  return R({L:O,B:B.map((b,i)=>({n:`Base ${i+1}`,p:r7(b.p),...(b.m?{m:1}:{})})),S,V,sem,sobra,passo,max})}
/* mais um vértice na linha g, onde ela está mais longe do caminho P; se já segue o caminho, no meio do pedaço mais comprido */
function maisUm(P,g){const y=regua(g);let w={d:.5};P.forEach(p=>{const r=y.perto(p);if(r.d>w.d)w={d:r.d,s:r.s,p}});if(!w.p){let i=1;for(let j=2;j<g.length;j++)if(y.D[j]-y.D[j-1]>y.D[i]-y.D[i-1])i=j;w.s=(y.D[i-1]+y.D[i])/2;w.p=y.onde(w.s)}
  let i=y.D.findIndex(d=>d>w.s);if(i<1)i=g.length-1;return[...g.slice(0,i),[...w.p],...g.slice(i)]}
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
window.TRACADO={plano,alcance,maisLonge,maisUm,vertices,certa,desvio,regua,maisPerto,encontros,ordena,emenda,dist,DESVIO,cor,marca,nome,kmlTudo,kmlUm,TOTAL,LINHAS};
})();
