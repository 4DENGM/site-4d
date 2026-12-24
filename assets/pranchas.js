/* Pranchas técnicas de exemplo (dados fictícios): usadas na página inicial e em Projetos.
   Quando houver trabalhos reais autorizados, troque o arquivo em assets/pranchas/ e os textos daqui. */
{
const PR={
 regularizacao:{arq:'fazenda',t:'Georreferenciamento de imóvel rural',k:'Fazenda Modelo',p:'Planta com o perímetro do imóvel, os vértices codificados, os confrontantes e o uso do solo. O quadro ao lado traz coordenadas, azimutes e distâncias.',d:[['Área','327,31 ha'],['Perímetro','7.016,14 m'],['Vértices','16']],wa:'georreferenciamento de imóvel rural'},
 levantamentos:{arq:'planialtimetrico',t:'Levantamento planialtimétrico cadastral',k:'Terreno urbano',p:'Limites, edificações, árvores, rede elétrica e drenagem, com pontos cotados, curvas de nível e o perfil do terreno.',d:[['Área','9.313,60 m²'],['Curvas de nível','a cada 0,5 m'],['Vértices','5']],wa:'levantamento planialtimétrico cadastral'},
 estradas:{arq:'faixa',t:'Levantamento de faixa para estrada vicinal',k:'Estrada Exemplo',p:'Eixo estaqueado, perfil longitudinal e seções transversais do terreno, com o bueiro cadastrado na estaca certa.',d:[['Extensão','360 m'],['Estacas','a cada 20 m'],['Faixa','30 m']],wa:'levantamento para estrada'},
 obras:{arq:'locacao',t:'Locação topográfica de obra',k:'Galpão Exemplo',p:'Eixos e pilares do projeto do cliente marcados em campo a partir de duas estações, com quadro de coordenadas e conferência pelas diagonais.',d:[['Pontos locados','20 pilares'],['Entre eixos','30 × 20 m'],['Apoio','2 estações']],wa:'locação topográfica de obra'},
 drone:{arq:'aerofotogrametria',t:'Aerofotogrametria e cálculo de volumes',k:'Jazida Exemplo',p:'Ortomosaico com pontos de controle em solo, modelo digital de superfície, perfil e o volume de cada pilha de material.',d:[['Área mapeada','8,21 ha'],['Volume','9.797 m³'],['Controle em solo','6 pontos']],wa:'levantamento com drone'}};
const $=s=>document.querySelector(s),src=a=>`assets/pranchas/${a}.svg?v=12`;
const dl=d=>d.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
const bt=(id,lazy)=>`<button class="folha" type="button" data-ver="${id}" aria-label="Ampliar a prancha: ${PR[id].t}"><img src="${src(PR[id].arq)}" width="1260" height="891"${lazy?' loading="lazy"':''} alt="${PR[id].t}, exemplo com dados fictícios"><span class="amp">Ampliar</span></button>`;

/* ---------- visor: arrastar, roda do mouse, pinça e botões ---------- */
let visor=null;
function abre(id){
 const p=PR[id];
 if(!visor){
  document.body.insertAdjacentHTML('beforeend','<dialog class="visor" aria-labelledby="v-t"><div class="barra"><b id="v-t"></b><button type="button" data-z="-" aria-label="Afastar">−</button><button type="button" data-z="+" aria-label="Aproximar">+</button><button type="button" data-z="0">Inteira</button><button type="button" data-z="x">Fechar</button></div><div class="tela"><img alt="" draggable="false"></div></dialog>');
  visor=monta($('.visor'));
 }
 visor(p);
}
function monta(d){
 const tela=d.querySelector('.tela'),im=d.querySelector('img'),R=420/297,P=new Map();let z=1,x=0,y=0,w0=1,W=1,H=1,rq=0,ult=null;
 const pinta=()=>{rq=0;const w=w0*z,h=w/R;x=w<=W?(W-w)/2:Math.min(0,Math.max(W-w,x));y=h<=H?(H-h)/2:Math.min(0,Math.max(H-h,y));im.style.width=w+'px';im.style.transform=`translate(${x}px,${y}px)`};
 const pede=()=>{rq=rq||requestAnimationFrame(pinta)};
 const mede=()=>{W=tela.clientWidth;H=tela.clientHeight;w0=Math.min(W,H*R)};
 const zoom=(f,cx=W/2,cy=H/2)=>{const n=Math.min(9,Math.max(1,z*f)),k=n/z;x=cx-(cx-x)*k;y=cy-(cy-y)*k;z=n;pede()};
 const pos=e=>{const r=tela.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 tela.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),...pos(e))},{passive:false});
 tela.addEventListener('dblclick',e=>z>3?(z=1,pede()):zoom(2.2,...pos(e)));
 tela.addEventListener('pointerdown',e=>{tela.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));ult=null});
 tela.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=pos(e);P.set(e.pointerId,b);
  if(P.size===1){x+=b[0]-a[0];y+=b[1]-a[1];pede();return}
  const [p,q]=[...P.values()],D=Math.hypot(p[0]-q[0],p[1]-q[1]),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(ult){x+=m[0]-ult.m[0];y+=m[1]-ult.m[1];zoom(D/ult.D,...m)}ult={D,m}});
 const solta=e=>{P.delete(e.pointerId);ult=null};tela.addEventListener('pointerup',solta);tela.addEventListener('pointercancel',solta);
 d.querySelector('.barra').addEventListener('click',e=>{const t=e.target.dataset.z;if(t==='+')zoom(1.5);else if(t==='-')zoom(1/1.5);else if(t==='0'){z=1;pede()}else if(t==='x')d.close()});
 d.addEventListener('keydown',e=>{const s={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(s){e.preventDefault();x+=s[0];y+=s[1];pede()}else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4)});
 /* no celular, o botão voltar fecha a prancha em vez de sair da página */
 d.addEventListener('close',()=>{document.documentElement.style.overflow='';if(history.state&&history.state.visor)history.back()});
 addEventListener('popstate',()=>{if(d.open)d.close()});
 addEventListener('resize',()=>{if(d.open){mede();pede()}});
 return p=>{d.querySelector('b').textContent=p.t;im.src=src(p.arq);im.alt=p.t+', exemplo com dados fictícios';d.showModal();document.documentElement.style.overflow='hidden';history.pushState({visor:1},'');mede();z=W<700?H/(W/R)*.8:1;z=Math.min(3,Math.max(1,z));x=0;y=(H-w0*z/R)/2;pinta()};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ver]');if(b)abre(b.dataset.ver)});

/* ---------- página inicial: lista de serviços ligada à prancha ---------- */
const fig=$('#prancha');
if(fig){
 const S=[...document.querySelectorAll('.srv')],casa=fig.parentNode,mq=matchMedia('(max-width:1000px)');let at=null;
 const lugar=()=>{const s=S.find(x=>x.classList.contains('on'));if(mq.matches&&s)s.querySelector('.corpo').prepend(fig);else casa.prepend(fig)};
 const mostra=id=>{if(id!==at){at=id;const p=PR[id];fig.innerHTML=bt(id)+`<figcaption><p><b>${p.t}</b><span>Exemplo com dados fictícios</span></p><dl>${dl(p.d)}</dl></figcaption>`}lugar()};
 S.forEach(s=>{const b=s.querySelector('h3 button');b.addEventListener('click',()=>{const y=b.getBoundingClientRect().top;
  S.forEach(o=>{const on=o===s;o.classList.toggle('on',on);o.querySelector('h3 button').setAttribute('aria-expanded',on)});mostra(s.dataset.id);
  if(mq.matches)scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'})})});
 document.documentElement.classList.add('js');mq.addEventListener('change',lugar);mostra('regularizacao');
}

/* ---------- página Projetos ---------- */
const pj=$('#pj');
if(pj){
 pj.innerHTML=Object.entries(PR).map(([id,p],i)=>`<article id="${id}"><figure>${bt(id,i>0)}</figure><div><h2>${p.t}</h2><p class="k">${p.k} · exemplo</p><p>${p.p}</p><dl>${dl(p.d)}</dl><a class="seta" data-pj="${id}" target="_blank" rel="noopener">Solicitar orçamento</a></div></article>`).join('');
 pj.querySelectorAll('[data-pj]').forEach(a=>a.href=window.__4d.wa(`Olá, 4D! Preciso de ${PR[a.dataset.pj].wa}. Podem me ajudar?`));
}
}
