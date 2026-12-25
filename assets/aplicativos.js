/* Página Aplicativos: lista à esquerda, explicação ao lado (no celular, abre embaixo do item tocado) */
{
const {esc,wa,APPS}=window.__4d,C=window.CATALOGO,ST=window.STATUS_APP,logo=window.logoApp;
const $=s=>document.querySelector(s),mq=matchMedia('(max-width:900px)');
const lista=$('#lista'),painel=$('#painel');let atual=null;

const li=a=>`<li><button type="button" data-id="${a.id}" aria-expanded="false" aria-controls="painel">${logo(a.id)}<span><b>${esc(a.nome)}</b><span>${esc(a.resumo)}</span></span></button></li>`;
const prontos=C.filter(a=>a.status!=='projeto'),proj=C.filter(a=>a.status==='projeto');
lista.innerHTML=`<h2>Disponíveis para teste</h2><ul>${prontos.map(li).join('')}</ul><h2>Em projeto</h2><ul>${proj.map(li).join('')}</ul>`;

const ul=l=>`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function html(a){
 const topo=`<div class="ptit">${logo(a.id)}<div><h3>${esc(a.nome)}</h3><p class="tags"><span class="st ${a.status}">${esc(ST[a.status])}</span><span class="st">${esc(a.tipo)}</span></p></div></div><p class="lead">${esc(a.frase)}</p>`;
 const pedir=`<button class="btn${a.abrir?'':' or'}" type="button" data-pedir="${a.id}">${a.abrir?'Pedir acesso':'Quero saber quando ficar pronto'}</button>`;
 if(!a.abrir)return topo+`<div class="fluxo"><div><h4>Você coloca</h4>${ul(a.entra)}</div><i aria-hidden="true"></i><div><h4>Você recebe</h4>${ul(a.sai)}</div></div><div class="acoes">${pedir}</div>`;
 const u=APPS[a.abrir];
 const faz=`<ul class="pontos">${a.faz.map(f=>`<li><b>${esc(f[0])}</b>${esc(f[1])}</li>`).join('')}</ul>`;
 const img=a.fones?`<div class="fones">${a.fones.map(f=>`<div class="fone"><img src="${f[0]}" width="488" height="1000" alt="${esc(f[1])}"></div>`).join('')}</div>`:'';
 const tela=a.tela?`<div class="note"><img src="${a.tela[0]}" width="1280" height="805" alt="${esc(a.tela[1])}"></div>`:'';
 return topo+`<div class="acoes"><a class="btn or" href="${u}">${esc(a.botao)}</a>${a.livre?'':pedir}</div><p class="fino">${esc(a.nota)}</p>`+tela+(img?`<div class="comfone">${faz}${img}</div>`:faz);
}
function mostra(id,foco){
 const a=C.find(x=>x.id===id),b=a&&lista.querySelector(`[data-id="${id}"]`);
 const y=b&&b.getBoundingClientRect().top;
 lista.querySelectorAll('button').forEach(x=>x.setAttribute('aria-expanded',x===b));
 atual=a?id:null;
 if(!a){painel.hidden=true;return}
 painel.hidden=false;painel.innerHTML=html(a);
 if(mq.matches)b.parentNode.append(painel);else $('#cat').append(painel);
 // mantém o item tocado no mesmo lugar da tela quando outro fecha acima dele
 if(foco&&mq.matches)scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});
}
lista.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;const id=b.dataset.id;
 if(id===atual){if(mq.matches)mostra(null);return}
 mostra(id,true);try{history.replaceState(null,'','#'+id)}catch{}});
const doEndereco=()=>{const h=location.hash.slice(1);return C.some(a=>a.id===h)?h:null};
const inicio=()=>mostra(doEndereco()||(mq.matches?null:C[0].id));
mq.addEventListener('change',()=>mostra(atual||(mq.matches?null:C[0].id)));
addEventListener('hashchange',()=>{const h=doEndereco();if(h&&h!==atual)mostra(h)});

/* ---------- pedido de acesso ---------- */
const F=$('#pedido'),aviso=$('#p-aviso');
$('#p-apps').innerHTML=C.map(a=>`<label class="op"><input type="checkbox" id="p-app-${a.id}" value="${a.id}">${logo(a.id)}<span>${esc(a.nome)}</span></label>`).join('');
const v=i=>$('#p-'+i).value.trim();
const CAMPOS=['emp','nome','cid','tel','mail','ops','obs'];
const lidos=()=>[...F.querySelectorAll('#p-apps input:checked')].map(x=>x.value);
const guarda=()=>{try{sessionStorage.setItem('pedido4d',JSON.stringify({c:CAMPOS.map(v),a:lidos()}))}catch{}};
try{const d=JSON.parse(sessionStorage.getItem('pedido4d')||'null');if(d){CAMPOS.forEach((c,i)=>{if(d.c[i])$('#p-'+c).value=d.c[i]});d.a.forEach(i=>{const x=$('#p-app-'+i);if(x)x.checked=true})}}catch{}
function monta(){
 const apps=lidos().map(i=>C.find(a=>a.id===i).nome);
 $('#p-send').href=wa(`Olá, 4D! Quero acesso aos aplicativos.\nEmpresa: ${v('emp')}\nNome: ${v('nome')}${v('cid')?'\nCidade: '+v('cid'):''}\nWhatsApp: ${v('tel')}\nE-mail: ${v('mail')}\nPessoas em campo: ${v('ops')}${apps.length?'\nAplicativos: '+apps.join(', '):''}${v('obs')?'\nObservação: '+v('obs'):''}`);
}
F.addEventListener('input',()=>{monta();guarda();aviso.textContent=''});
F.addEventListener('submit',e=>e.preventDefault());
$('#p-send').addEventListener('click',e=>{
 const falta=[['emp','o nome da empresa'],['nome','o seu nome'],['tel','o WhatsApp'],['mail','o e-mail']].find(([i])=>!v(i));
 const mal=!falta&&!/^\S+@\S+\.\S+$/.test(v('mail'));
 const semApp=!falta&&!mal&&!lidos().length;
 if(falta||mal||semApp){e.preventDefault();aviso.textContent=falta?`Preencha ${falta[1]}.`:mal?'Confira o e-mail: ele será o login da empresa.':'Marque pelo menos um aplicativo.';(semApp?F.querySelector('#p-apps input'):$('#p-'+(falta?falta[0]:'mail'))).focus();return}
 // Prévia sem servidor: o pedido também fica neste navegador, para aparecer na página da Administração
 try{const k='4d-pedidos',l=JSON.parse(localStorage.getItem(k)||'[]'),n={emp:v('emp'),nome:v('nome'),cid:v('cid'),tel:v('tel'),mail:v('mail'),ops:v('ops'),obs:v('obs'),apps:lidos()};
  const s=JSON.stringify(n);if(!l.some(x=>JSON.stringify({...x,id:undefined,t:undefined})===s))l.push({...n,id:'s'+Date.now(),t:Date.now()});localStorage.setItem(k,JSON.stringify(l.slice(-50)))}catch{}
 aviso.textContent='Falta um passo: envie a mensagem no WhatsApp para o pedido chegar à 4D.';
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pedir]');if(!b)return;const x=$('#p-app-'+b.dataset.pedir);if(x)x.checked=true;monta();guarda();$('#pedir').scrollIntoView();$('#p-emp').focus({preventScroll:true})});
monta();inicio();
}
