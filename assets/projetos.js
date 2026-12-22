/* Mapas navegáveis da página Projetos */
{
const $=s=>document.querySelector(s);
const {nf,esc,fbm,shoe,plen,march,small}=window.__4d;
/* ---------- projetos (mapas 2D navegáveis) ---------- */
function panzoom(svg,W,H){const vb={x:0,y:0,w:W,h:H};const set=()=>svg.setAttribute('viewBox',`${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
 const cl=()=>{vb.x=Math.max(0,Math.min(W-vb.w,vb.x));vb.y=Math.max(0,Math.min(H-vb.h,vb.y))};
 let dr=null;
 svg.addEventListener('pointerdown',e=>{dr={x:e.clientX,y:e.clientY,vx:vb.x,vy:vb.y};svg.setPointerCapture(e.pointerId);svg.style.cursor='grabbing'});
 svg.addEventListener('pointermove',e=>{if(!dr)return;const s=vb.w/svg.clientWidth;vb.x=dr.vx-(e.clientX-dr.x)*s;vb.y=dr.vy-(e.clientY-dr.y)*s;cl();set()});
 const end=()=>{dr=null;svg.style.cursor=''};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
 return k=>{if(k===0){vb.x=0;vb.y=0;vb.w=W;vb.h=H}else{const cx=vb.x+vb.w/2,cy=vb.y+vb.h/2;vb.w=Math.min(W,Math.max(W/5,vb.w*k));vb.h=vb.w*H/W;vb.x=cx-vb.w/2;vb.y=cy-vb.h/2;cl()}set()}}
const mk=(x,y,t)=>`<circle cx="${x}" cy="${y}" r="7" fill="#0f1113" stroke="#f07a2a" stroke-width="2.5"/><path d="M${x-11} ${y}h22M${x} ${y-11}v22" stroke="#f07a2a" stroke-width="1.5"/>`+(t?`<text x="${x+12}" y="${y-10}" font-size="20" stroke="#0f1113" stroke-width="4" paint-order="stroke">${t}</text>`:'');
const PJ=[];
{ // 1 georreferenciamento
 const m=3,P=[[90,80],[255,48],[430,72],[522,160],[502,298],[360,352],[205,340],[100,262],[66,168]];
 const ha=shoe(P)*m*m/1e4,per=plen(P,true)*m;
 PJ.push({t:'Georreferenciamento de imóvel rural',k:'Certificação SIGEF/INCRA · exemplo',seed:101,
  svg:`<polygon points="${P.map(p=>p.join(',')).join(' ')}" fill="rgba(240,122,42,.10)" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`+P.map((p,i)=>mk(p[0],p[1],'M-'+String(i+1).padStart(2,'0'))).join(''),
  d:[['Área',nf(ha)+' ha'],['Perímetro',nf(per,0)+' m'],['Vértices',P.length+' marcos'],['Sistema','SIRGAS 2000']]})}
{ // 2 estrada
 const m=6,R=[];for(let x=30;x<=570;x+=5)R.push([x,200+82*Math.sin(x/95)+24*Math.sin(x/37+1)]);
 const len=plen(R)*m,f=(x,y)=>480+60*fbm(x*.006,y*.006,202)+8*fbm(x*.03,y*.03,207,3);
 let acc=0,ticks='',labs='',gmax=0,last=0;const E=R.map(p=>f(p[0],p[1]));
 for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])*m;gmax=Math.max(gmax,Math.abs(E[i]-E[i-1])/l*100);
  const nx=-(b[1]-a[1]),ny=b[0]-a[0],nl=Math.hypot(nx,ny);
  while(last+100<=acc+l){last+=100;const t=(last-acc)/l,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,big=last%1000===0,s=big?14:7;
   ticks+=`M${(x-nx/nl*s).toFixed(1)} ${(y-ny/nl*s).toFixed(1)}L${(x+nx/nl*s).toFixed(1)} ${(y+ny/nl*s).toFixed(1)}`;
   if(big)labs+=`<text x="${(x+nx/nl*24).toFixed(0)}" y="${(y+ny/nl*24+6).toFixed(0)}" font-size="19" text-anchor="middle" stroke="#0f1113" stroke-width="4" paint-order="stroke">E ${last/20}</text>`}
  acc+=l}
 const d='M'+R.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
 PJ.push({t:'Projeto de estrada vicinal',k:'Projeto geométrico e locação · exemplo',seed:202,f,
  svg:`<path d="${d}" stroke="#cfc8bd" stroke-width="10" opacity=".3" style="vector-effect:none"/><path d="${d}" stroke="#f07a2a" stroke-width="2" stroke-dasharray="8 5"/><path d="${ticks}" stroke="#fff" stroke-width="1.4"/>${labs}`,
  d:[['Extensão',nf(len/1000)+' km'],['Estacas','a cada 20 m'],['Plataforma','8 m'],['Rampa máxima',nf(gmax,1)+' %']]})}
{ // 3 loteamento
 const m=.5,X0=110,X1=490,Y0=70,Y1=330,s=16,qw=(X1-X0-s)/2,qh=(Y1-Y0-s)/2;let lots='',n=0,area=0;
 for(let qi=0;qi<2;qi++)for(let qj=0;qj<2;qj++){const qx=X0+qi*(qw+s),qy=Y0+qj*(qh+s),lw=qw/6,lh=qh/2;
  for(let r=0;r<2;r++)for(let c=0;c<6;c++){const x=qx+c*lw,y=qy+r*lh;lots+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}"/>`;n++;area+=lw*lh*m*m}}
 PJ.push({t:'Loteamento residencial',k:'Levantamento, projeto e locação · exemplo',seed:303,
  svg:`<rect x="${X0-s}" y="${Y0-s}" width="${X1-X0+2*s}" height="${Y1-Y0+2*s}" fill="rgba(207,200,189,.14)" stroke="none"/><g fill="rgba(15,17,19,.55)" stroke="#fff" stroke-width="1.1" vector-effect="non-scaling-stroke" style="fill-opacity:.6">${lots}</g>`+mk(X0-s,Y0-s,'M-01')+mk(X1+s,Y1+s,'M-02'),
  d:[['Lotes',String(n)],['Área média',nf(area/n)+' m²'],['Área loteada',nf(area/1e4)+' ha'],['Ruas','8 m']]})}
$('#pj').innerHTML=PJ.map((p,i)=>`<article><figure class="mapf"><svg id="pm${i}" viewBox="0 0 600 400" role="img" aria-label="Mapa demonstrativo: ${esc(p.t)}"></svg><div class="zb"><button type="button" data-z="${i}" data-k=".7" aria-label="Aproximar">+</button><button type="button" data-z="${i}" data-k="1.43" aria-label="Afastar">−</button><button type="button" class="t" data-z="${i}" data-k="0">Ver tudo</button></div></figure><div class="in"><p class="k">${esc(p.k)}</p><h3>${esc(p.t)}</h3><dl>${p.d.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl></div></article>`).join('');
const ZM=PJ.map((p,i)=>{const sv=$('#pm'+i),f=p.f||((x,y)=>480+60*fbm(x*.006,y*.006,p.seed)+8*fbm(x*.03,y*.03,p.seed+5,3));sv.innerHTML=`<rect width="600" height="400" fill="#0f1113"/>`+p.svg;const oc=[...p.svg.matchAll(/<(?:text x|circle cx)="([\d.-]+)" c?y="([\d.-]+)"/g)].map(m=>[+m[1],+m[2]]);const livre=l=>!(l.x>400&&l.y<70)&&l.x>30&&l.x<570&&l.y>20&&oc.every(o=>Math.hypot(o[0]+14-l.x,(o[1]-l.y)*1.6)>62);
 const r=march(f,600,400,small?60:90,small?40:60,2,10);sv.insertAdjacentHTML('afterbegin','');const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=`<path class="mi" d="${r.mi}"/><path class="ma" d="${r.ma}"/>`+r.labs.filter(livre).map(l=>`<text x="${l.x.toFixed(0)}" y="${l.y.toFixed(0)}" font-size="16" fill="#f07a2a" style="fill:#f07a2a" text-anchor="middle" stroke="#0f1113" stroke-width="4" paint-order="stroke">${l.L}m</text>`).join('');sv.insertBefore(g,sv.children[1]);return panzoom(sv,600,400)});
$('#pj').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)ZM[+b.dataset.z](+b.dataset.k)});
}
