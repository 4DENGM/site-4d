/* Site 4D Agrimensura
   Tudo o que se repete nas páginas fica aqui: contatos, menu, cabeçalho e rodapé. */
{
/* ---------- 1. DADOS DA EMPRESA: troque aqui e muda no site inteiro ---------- */
const SITE={
 nome:'Agrimensura',                   // aparece depois do 4D no cabeçalho e no rodapé
 whatsapp:'5566984424543',            // só números, com 55 e DDD
 email:'4d.agrimensura@gmail.com',
 instagram:'4d_agrimensura',
 incra:'MRCX',                        // código de credenciado no INCRA (aprovado); os textos do SIGEF usam este código
 cnpj:''};                            // quando tiver o CNPJ, coloque aqui: ele aparece no rodapé

/* ---------- 2. MENU: para criar uma página nova, copie um .html e some uma linha aqui ---------- */
const MENU=[
 ['index.html#etapas','Programas'],
 ['planos.html','Planos'],
 ['servicos.html','Serviços'],
 ['treinamento.html','Treinamento'],
 ['index.html#responsabilidade','Responsabilidade técnica'],
 ['contato.html','Contato']];

/* ---------- 3. ENDEREÇOS DOS APLICATIVOS ---------- */
const APPS={campo:'https://app.4dagrimensura.com.br/',gerenciador:'gerenciador-4d.html',planilha:'planilha-marcos.html'};

/* limite de caracteres em todo campo de digitar, inclusive nos que forem criados depois */
document.addEventListener('focusin',e=>{const t=e.target;if(t.maxLength===-1&&/^(text|search|email|tel|url|password|textarea)$/.test(t.type))t.maxLength=t.type==='textarea'?2000:/^(numeric|decimal|tel)$/.test(t.inputMode)?20:120});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const WA=SITE.whatsapp;

/* ---------- desenho e dados compartilhados (não precisa mexer) ---------- */
const wa=t=>'https://wa.me/'+WA+'?text='+encodeURIComponent(t);
const nf=(v,d=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hash(i,j,s){let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vn(x,y,s){const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hash(i,j,s),b=hash(i+1,j,s),c=hash(i,j+1,s),d=hash(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s,o=4){let t=0,a=.5,f=1,n=0;for(let k=0;k<o;k++){t+=a*vn(x*f,y*f,s+k*17);n+=a;a*=.5;f*=2.03}return t/n}
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shoe=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2};
const plen=(P,closed)=>{let l=0;const n=closed?P.length:P.length-1;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%P.length];l+=Math.hypot(q[0]-p[0],q[1]-p[1])}return l};

const LAYERS=[
 {id:'relevo',n:'Relevo e curvas de nível',c:'#f07a2a'},
 {id:'gnss',n:'Marcos e rede GNSS',c:'#f2f2ef'},
 {id:'lotes',n:'Lotes e divisas',c:'#d9c7a0'},
 {id:'drone',n:'Aerofotogrametria',c:'#9db36b'},
 {id:'projeto',n:'Locação da obra',c:'#c9c3b8'},
 {id:'volumes',n:'Volumes de corte e aterro',c:'#7fb2d6'}];
const LC={},LN={};LAYERS.forEach(l=>{LC[l.id]=l.c;LN[l.id]=l.n});
const SERV={
 relevo:{t:'Levantamento planialtimétrico cadastral',o:'Medição do terreno em planta e em altitude: divisas, construções, cercas, árvores e o relevo, representado por curvas de nível e pontos cotados.',s:'base para os projetos de arquitetura e engenharia e para licenciamento.',e:['Planta planialtimétrica (DWG e PDF)','Curvas de nível e pontos cotados','Modelo digital do terreno','Perfis e seções']},
 gnss:{t:'Georreferenciamento e marcos geodésicos',o:'Coordenadas dos vértices do imóvel medidas com receptores GNSS (base e rover) e implantação de marcos de concreto identificados.',s:(SITE.incra?'certificação do imóvel rural no SIGEF/INCRA, ':'')+'desmembramento, unificação, retificação de área e registro; rede de apoio para obras.',e:['Planta e memorial descritivo',...(SITE.incra?['Planilha ODS do SIGEF','Certificação no SIGEF/INCRA']:[]),'Relatório de processamento GNSS','Marcos implantados']},
 lotes:{t:'Levantamento cadastral e regularização',o:'Levantamento das divisas, áreas e confrontações de lotes urbanos e imóveis rurais, comparando o que existe em campo com a matrícula.',s:'desmembramento, unificação, retificação de área, usucapião, inventário, compra e venda e cadastro na prefeitura.',e:['Planta cadastral','Memorial descritivo','Quadro de áreas e confrontantes','Arquivos digitais para o cartório']},
 drone:{t:'Levantamento aerofotogramétrico com drone (RPA)',o:'Voo planejado com sobreposição de fotos e pontos de controle no solo, processado em ortomosaico e modelo digital do terreno.',s:'imagens atualizadas da área, grandes levantamentos em pouco tempo, acompanhamento de obras e volumes de estoques.',e:['Ortomosaico georreferenciado','Modelos digitais de superfície e terreno','Curvas de nível','Nuvem de pontos e KMZ']},
 projeto:{t:'Locação topográfica e controle de obras',o:'Marcação em campo do projeto fornecido pelo cliente: eixos, estacas, cotas, pilares e limites, com conferência durante a obra.',s:'executar a obra no lugar e na cota do projeto: estradas, loteamentos, galpões, edificações e redes.',e:['Locação de eixos, estacas e gabaritos','Quadro de coordenadas e cotas','Conferência topográfica','Levantamento como construído (as built)']},
 volumes:{t:'Cálculo de volumes de corte e aterro',o:'Comparação entre o terreno natural e o projeto do cliente, ou entre dois levantamentos, para calcular volumes de corte e aterro.',s:'medir a movimentação de terra e quantificar jazidas, cascalheiras e pilhas de material.',e:['Relatório de volumes','Mapa de corte e aterro','Seções transversais','Medições de acompanhamento']}};
const LOGO_D='M141.2 4.7L183.0 5.1M334.8 4.0L378.9 4.7M278.2 174.7L434.2 174.5M65.3 208.6L221.9 208.4M258.2 207.0L496.5 208.1M4.0 243.1L201.9 242.4M279.2 243.5L475.1 244.6M63.1 274.9L185.5 275.8M122.0 446.5L163.4 447.0M4.0 243.1L141.2 4.7M65.3 208.6L143.6 72.6M104.3 209.1L164.3 105.2M141.3 343.0L201.9 242.4M257.8 141.3L334.8 4.0M162.3 377.4L258.2 207.0M278.2 174.7L336.8 70.2M163.4 447.0L279.2 243.5M318.8 175.4L358.9 105.9M475.1 244.6L496.5 208.1M122.0 446.5L4.0 243.1M163.4 447.0L63.1 274.9M162.3 377.4L104.2 274.3M221.9 208.4L143.6 72.6M279.2 243.5L141.2 4.7M278.2 174.7L183.0 5.1M395.9 175.1L336.8 70.2M434.2 174.5L334.8 4.0M496.5 208.1L378.9 4.7';
const LOGO_P=`<path d="${LOGO_D}" fill="none" stroke="currentColor" style="stroke-width:var(--lw,1.4)" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;
const LOGO={full:`<svg viewBox="0 0 565 529" aria-hidden="true">${LOGO_P}<image href="logo-4d.png" x="241.5" y="296.7" width="319" height="228"/></svg>`,sym:`<svg viewBox="0 0 501 451" aria-hidden="true">${LOGO_P}</svg>`};
function march(fn,W,H,nx,ny,step,major){const dx=W/nx,dy=H/ny,v=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(fn(i*dx,j*dy));
 let lo=Infinity,hi=-Infinity;for(const a of v){if(a<lo)lo=a;if(a>hi)hi=a}
 let mi='',ma='';const labs=[];const lc=[Math.floor(nx*.3),Math.floor(nx*.72)];
 for(let L=Math.ceil(lo/step)*step;L<=hi;L+=step){const isM=L%major===0;let s='';const got=new Set();
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=v[j*(nx+1)+i],b=v[j*(nx+1)+i+1],c=v[(j+1)*(nx+1)+i+1],d=v[(j+1)*(nx+1)+i],x=i*dx,y=j*dy,p=[];
   if((a<L)!==(b<L))p.push([x+dx*(L-a)/(b-a),y]);
   if((b<L)!==(c<L))p.push([x+dx,y+dy*(L-b)/(c-b)]);
   if((d<L)!==(c<L))p.push([x+dx*(L-d)/(c-d),y+dy]);
   if((a<L)!==(d<L))p.push([x,y+dy*(L-a)/(d-a)]);
   for(let k=0;k+1<p.length;k+=2)s+=`M${p[k][0].toFixed(1)} ${p[k][1].toFixed(1)}L${p[k+1][0].toFixed(1)} ${p[k+1][1].toFixed(1)}`;
   if(isM&&p.length&&lc.includes(i)&&!got.has(i)&&j>2&&j<ny-2){got.add(i);labs.push({x:x+dx/2,y:y+dy/2,L})}}
  if(isM)ma+=s;else mi+=s}
 return{mi,ma,labs,lo,hi}}
function paint(svg,r,lab,fs){svg.insertAdjacentHTML('afterbegin',`<path class="mi" d="${r.mi}"/><path class="ma" d="${r.ma}"/>`+(lab?r.labs.map(l=>`<text x="${l.x.toFixed(0)}" y="${l.y.toFixed(0)}" font-size="${fs}" fill="#f07a2a" text-anchor="middle" stroke="${lab}" stroke-width="4" paint-order="stroke">${l.L}m</text>`).join(''):''))}

/* ---------- cabeçalho e rodapé ---------- */
const page=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')+'.html';
const cur=document.body.dataset.pagina||page;
const links=()=>MENU.map(([h,t])=>`<a href="${h}"${h===cur?' aria-current="page"':''}>${t}</a>`).join('');
const marca=`<a class="marca" href="index.html" aria-label="4D ${SITE.nome}, início"><span class="logo">${LOGO.full}</span><span>${SITE.nome}</span></a>`;
const ORC='Olá, 4D! Gostaria de um orçamento.';
$('#topo').innerHTML=`${marca}<nav id="nav" aria-label="Principal">${links()}</nav><a class="btn or" data-wa="${ORC}">Solicitar orçamento</a><button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menu"><i></i><i></i></button>`;
$('#rodape').innerHTML=`<div class="wrap"><div>${marca}<p>Topografia, georreferenciamento e aerofotogrametria. Atendimento em todo o Brasil.</p></div>
 <nav aria-label="Rodapé">${links()}<a href="terreno-3d.html">Terreno em 3D</a><a href="privacidade.html">Privacidade</a></nav>
 <address><a data-wa="${ORC}">Falar no WhatsApp</a><a data-mail></a><a data-insta></a></address>
 <p class="fino">4D ${SITE.nome}${/\d/.test(SITE.cnpj)?` · CNPJ ${esc(SITE.cnpj)}`:''}</p></div>`;

const menu=$('#menu'),nav=$('#nav');
const abre=o=>{document.body.classList.toggle('menu-on',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Fechar menu':'Abrir menu')};
menu.addEventListener('click',()=>abre(!document.body.classList.contains('menu-on')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))abre(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-on')){abre(false);menu.focus()}});

/* ---------- preenchimentos ---------- */
$$('[data-logo]').forEach(e=>e.innerHTML=LOGO.full);
$$('[data-simbolo]').forEach(e=>e.innerHTML=LOGO.sym);
$$('[data-site]').forEach(e=>e.textContent=SITE[e.dataset.site]||'');
if(SITE.incra)$$('[data-incra]').forEach(e=>{e.textContent=e.dataset.incra.replace('{cod}',SITE.incra)});
$$('[data-mail]').forEach(a=>{a.href='mailto:'+SITE.email;a.textContent=SITE.email});
$$('[data-insta]').forEach(a=>{a.href='https://www.instagram.com/'+SITE.instagram+'/';a.textContent='@'+SITE.instagram;a.target='_blank';a.rel='noopener'});
$$('[data-wa]').forEach(a=>{a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
$$('[data-app]').forEach(a=>{const u=APPS[a.dataset.app];a.href=u});

/* curvas de nível de fundo */
const small=innerWidth<760;
$$('svg[data-curvas]').forEach((s,i)=>{const k=+s.dataset.curvas||5;s.setAttribute('viewBox','0 0 1600 1000');s.setAttribute('preserveAspectRatio','xMidYMid slice');s.setAttribute('aria-hidden','true');
 paint(s,march((x,y)=>500+80*fbm(x*.0016+k,y*.0016,k)+9*fbm(x*.008,y*.008,k+4,3),1600,1000,small?70:120,small?44:75,4,20),'',0)});

window.__4d={LAYERS,LC,LN,SERV,wa,nf,esc,fbm,rng,shoe,plen,march,small,APPS};
}
