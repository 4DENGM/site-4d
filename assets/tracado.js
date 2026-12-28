/* Voos sobre um traçado: divide a linha desenhada (ou vinda do KML) em V-001, V-002…, cada uma com a mesma quantidade de vértices, e escreve os KML.
   Só o Gerenciador usa. Entram [longitude, latitude] em graus; as medidas saem em metros, no elipsoide GRS80. */
(()=>{
const TOTAL=30000,LINHAS=300; // o que cabe sem travar o computador nem o celular da equipe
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
   desvio = quanto, em metros, a linha nova se afasta da original */
function vertices(P,n){const m=P.length,k=grau((P[0][1]+P[m-1][1])/2),X=P.map(p=>[(p[0]-P[0][0])*k[0],(p[1]-P[0][1])*k[1]]);
  if(n<m){const pior=(a,b)=>{let d=-1,i=-1;const dx=X[b][0]-X[a][0],dy=X[b][1]-X[a][1],q=dx*dx+dy*dy;for(let j=a+1;j<b;j++){const x=X[j][0]-X[a][0],y=X[j][1]-X[a][1],t=q?Math.max(0,Math.min(1,(x*dx+y*dy)/q)):0,e=Math.hypot(x-t*dx,y-t*dy);if(e>d){d=e;i=j}}return{a,b,d,i}};
    const S=[pior(0,m-1)];while(S.length<n-1){let w=-1;S.forEach((s,i)=>{if(s.i>=0&&(w<0||s.d>S[w].d))w=i});const s=S[w];S.splice(w,1,pior(s.a,s.i),pior(s.i,s.b))}
    return{g:[P[0],...S.map(s=>P[s.b])],desvio:Math.max(0,...S.map(s=>s.d))}}
  let falta=n-m;if(!falta)return{g:P,desvio:0};
  const c=X.slice(1).map((x,i)=>Math.hypot(x[0]-X[i][0],x[1]-X[i][1])),q=c.map(()=>0),pede=d=>c.reduce((t,v)=>t+Math.max(0,Math.ceil(v/d-1e-9)-1),0);
  let a=0,b=Math.max(...c);for(let i=0;i<60;i++){const d=(a+b)/2;if(pede(d)<=falta)b=d;else a=d}
  c.forEach((v,i)=>{q[i]=Math.max(0,Math.ceil(v/b-1e-9)-1);falta-=q[i]});while(falta-->0){let w=0;c.forEach((v,i)=>{if(v/(q[i]+1)>c[w]/(q[w]+1))w=i});q[w]++}
  const g=[P[0]];for(let i=1;i<m;i++){for(let j=1;j<=q[i-1];j++){const f=j/(q[i-1]+1);g.push([P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f])}g.push(P[i])}
  return{g,desvio:0}}
/* o: {k: km por linha, s: sobreposição em metros, n: vértices por linha, i: de onde começa a contagem}.
   Sai {L:[{n: nome, a e b: início e fim em metros, m: comprimento, g: vértices, s: trecho sobreposto à linha anterior}], F: metros do traçado, ini, desvio, passo: menor distância média entre vértices} ou {erro} */
function divide(T,o){const k=+o.k*1000,s=+o.s,n=+o.n,E=ordena(T,o.i),F=E.reduce((t,l)=>{for(let i=1;i<l.length;i++)t+=dist(l[i-1],l[i]);return t},0),R=x=>({F,ini:E[0]?.[0],eixo:E,L:[],...x});
  if(!E.length)return R({erro:'eixo'});if(!(k>=100&&k<=50000))return R({erro:'km'});if(!(s>=0&&s<k))return R({erro:'sob'});if(!Number.isInteger(n)||n<2)return R({erro:'vert'});
  const C=[];let antes=0;
  for(const l of E){const D=[0];for(let i=1;i<l.length;i++)D.push(D[i-1]+dist(l[i-1],l[i]));const f=fimDe(D);
    const onde=d=>{let a=0,b=D.length-1;while(b-a>1){const m=a+b>>1;if(D[m]<=d)a=m;else b=m}const t=(d-D[a])/(D[b]-D[a]||1);return[l[a][0]+(l[b][0]-l[a][0])*t,l[a][1]+(l[b][1]-l[a][1])*t]},corta=(a,b)=>[onde(a),...l.filter((_,i)=>D[i]>a+.5&&D[i]<b-.5),onde(b)];
    for(let a=0;;a+=k-s){const b=f-a>k+1?a+k:f;C.push({a:antes+a,b:antes+b,m:b-a,P:corta(a,b),S:a&&s?corta(a,Math.min(b,a+s)):null});if(b===f)break;if(C.length>=LINHAS)return R({erro:'linhas'})}
    if(C.length>LINHAS)return R({erro:'linhas'});antes+=f}
  const max=Math.max(2,Math.min(Math.floor(TOTAL/C.length),Math.floor(Math.min(...C.map(c=>c.m))*10)));if(n>max)return R({erro:'max',max,nl:C.length});
  let desvio=0;const L=C.map((c,i)=>{const v=vertices(c.P,n);desvio=Math.max(desvio,v.desvio);return{n:nome(i+1),a:c.a,b:c.b,m:c.m,g:v.g.map(r7),...(c.S?{s:c.S.map(r7)}:{})}});
  return R({L,desvio,passo:Math.min(...C.map(c=>c.m))/(n-1)})}
const nome=i=>'V-'+String(i).padStart(3,'0');
/* uma cor para cada voo. Verde e vermelho ficam de fora: no mapa, são concluído e refazer */
function cor(i){const h=(i*.61803399+.78)%1*220,H=h<45?15+h:h+125,s=.82,l=[.5,.62,.42][i%3],a=s*Math.min(l,1-l),f=n=>{const k=(n+H/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return'#'+f(0)+f(8)+f(4)}
/* identifica de qual traçado e de quais números os voos saíram */
const marca=(T,o)=>{let h=2166136261;const t=JSON.stringify([T,+o.k,+o.s,+o.n,o.i||0]);for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36)+t.length.toString(36)};
/* ---------- KML: a cor vai como transparência, azul, verde e vermelho ---------- */
const X=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),pos=p=>`${p[0].toFixed(7)},${p[1].toFixed(7)},0`;
const linha=(n,d,g,c,w)=>`<Placemark><name>${X(n)}</name>${d?`<description>${X(d)}</description>`:''}<Style><LineStyle><color>ff${c.slice(5,7)}${c.slice(3,5)}${c.slice(1,3)}</color><width>${w}</width></LineStyle></Style><LineString><tessellate>1</tessellate><coordinates>${g.map(pos).join(' ')}</coordinates></LineString></Placemark>\n`;
const doc=(n,x)=>`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document><name>${X(n)}</name>\n${x}</Document>\n</kml>`;
/* L: [{n, d: descrição, g, c: cor}]; eixo: as linhas do traçado inteiro; ini: ponto onde a contagem começa */
const kmlTudo=(n,L,eixo,ini)=>doc(n,(eixo||[]).map((g,i,E)=>linha(E.length>1?`Traçado ${i+1}`:'Traçado','',g,'#ffffff',2)).join('')+`<Folder><name>Voos</name>\n${L.map(f=>linha(f.n,f.d,f.g,f.c,5)).join('')}</Folder>\n`+(ini?`<Placemark><name>Início</name><Point><coordinates>${pos(ini)}</coordinates></Point></Placemark>\n`:''));
const kmlUm=f=>doc(f.n,linha(f.n,f.d,f.g,f.c,5));
window.TRACADO={divide,vertices,ordena,dist,cor,marca,nome,kmlTudo,kmlUm,TOTAL,LINHAS};
})();
