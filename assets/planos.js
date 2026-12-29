/* Página Planos: entrada com o Google, dados, Pix ou cartão e liberação.
   Preço, validade e liberação vêm sempre do servidor. O cartão é digitado só no site do Mercado Pago. */
{
const API='https://beafoncnslytvliffygk.supabase.co/functions/v1/topografo',APG=API.replace(/topografo$/,'pagamento'),ZAP='5566984424543',GER='gerenciador-4d.html',TOPO='https://topografo.4dagrimensura.com.br/',PRE='4d-planos-';
const $=(s,p=document)=>p.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ler=k=>{try{return JSON.parse(localStorage.getItem(PRE+k))}catch{return null}},por=(k,v)=>{try{v==null?localStorage.removeItem(PRE+k):localStorage.setItem(PRE+k,JSON.stringify(v))}catch{}};
const PAC='Gerenciador + 4D Agrimensor',PL={teste:[PAC,'Teste de 7 dias'],equipe:[PAC,'mensal'],empresa:[PAC,'anual'],completo:['4D Completo','anual'],mensal:['4D Topógrafo','mensal'],anual:['4D Topógrafo','anual']};
const EMP=['equipe','empresa','completo'],doTopo=p=>p==='mensal'||p==='anual',eAno=p=>p!=='mensal'&&p!=='equipe';
const MPL=/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//,PXT=/^[\x20-\x7e]{40,700}$/,PXI=/^[A-Za-z0-9+/=]{100,40000}$/,CH=/^[0-9a-f]{64}$/;
const numP=p=>+String(p).replace(/\./g,'').replace(',','.'),reais=v=>'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+,)/g,'.'),br=s=>s.split('-').reverse().join('/');

let CT=ler('conta')||{},PG=ler('pag'),quer=ler('quer'),T='',tx={},fp='pix',er='',ocupa=false,olho=0,fim=null;
const poeCT=(token,sit)=>{CT=token?{token,sit,em:Date.now()}:{};por('conta',token?CT:null)},poePG=v=>{PG=v;por('pag',v)},poeQ=v=>{quer=v;por('quer',v)};
const pgVivo=()=>!!PG&&!!CT.token&&PG.mail===CT.sit?.mail&&Date.now()-PG.t<864e5,plano=id=>(CT.sit?.planos||[]).find(p=>p.id===id);
const ERR={muitas:'Muitas tentativas. Espere um pouco e tente de novo.',pedido:'A entrada passou do tempo. Tente de novo.',sessao:'Entre de novo para continuar.',emp:'Digite o nome da empresa.',nome:'Digite o nome completo.',tel:'Confira o WhatsApp, com DDD.',doc:'CPF ou CNPJ não confere.',mail:'Confira os e-mails. Escreva um por linha.',
 repetido:'O teste grátis já foi usado com estes dados. Escolha um plano ou, se for engano, fale com a 4D.',equipe:'A sua equipe tem mais pessoas do que este plano aceita. Escolha o anual ou desligue alguém no Gerenciador.',suspensa:'O acesso está suspenso. Fale com a 4D.',desligado:'O pagamento pelo site está desligado agora. Fale com a 4D.',renova:'O 4D Topógrafo já renova sozinho no cartão.',
 recusado:'O Mercado Pago não aceitou. Tente a outra forma de pagamento.',mercado:'O Mercado Pago não respondeu. Tente de novo.',limite:'São mais e-mails do que o plano aceita.',plano:'Esta equipe vale só no plano 4D Completo.'};
const erroTx=e=>ERR[e.cod]||(navigator.onLine?'Não deu certo agora. Tente de novo em instantes.':'Sem internet. Tente de novo quando a conexão voltar.');
async function api(acao,d={},u=API){const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({acao,token:CT.token,site:1,...d}),signal:AbortSignal.timeout?.(25e3)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(j.erro),{cod:j.erro||'servidor'});return j}

/* ---------- telas ---------- */
const cx=document.createElement('dialog');cx.className='cx';cx.setAttribute('aria-labelledby','cxt');document.body.append(cx);
const but=(a,t,c='pr',v='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-v="${v}"${ocupa?' disabled':''}>${ocupa&&c==='pr'?'Aguarde…':t}</button>`;
const campo=(k,r,ph,x)=>`<label class="cp"><span>${r}</span><input data-t="${k}" value="${esc(tx[k])}" placeholder="${ph}" ${x}></label>`;
const contato=()=>campo('nome',quer?.p&&doTopo(quer.p)?'Nome completo':'Nome do responsável','','maxlength="80" autocomplete="name"')+campo('tel','WhatsApp com DDD','(00) 90000-0000','maxlength="20" inputmode="tel" autocomplete="tel-national"')+campo('doc','CNPJ ou CPF','Só os números','maxlength="18" inputmode="numeric" autocomplete="off"');
const deQuem=()=>`<p class="de"><span>Conta Google<b>${esc(CT.sit.mail)}</b></span><button type="button" class="lk" data-a="troca">Trocar</button></p>`;
/* até quando vai valer: a mesma conta do servidor, só para mostrar */
const ateP=p=>{const s=CT.sit,t=doTopo(p)?s.topo&&s.topo.plano!=='sem'&&s.topo.val:s.emp?.val,b=new Date((t&&t>s.hoje?t:s.hoje)+'T12:00'),a=new Date(b),m=new Date(b);a.setDate(a.getDate()+(eAno(p)?365:30));m.setMonth(m.getMonth()+(eAno(p)?12:1));if(m.getDate()!==b.getDate())m.setDate(0);return(a>m?a:m).toLocaleDateString('pt-BR')};
const zap=t=>`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
const TELA={
 entrar:()=>['Entre com a sua conta Google',`<p>${!quer||quer.p==='conta'?'Use a mesma conta do pagamento.':doTopo(quer.p)?'Use a mesma conta que você usa, ou vai usar, no celular.':'O e-mail desta conta será o do gestor no Gerenciador. Se já usa o Gerenciador, entre com o mesmo e-mail.'}</p>${`<button type="button" class="btn goo" data-a="google"${ocupa?' disabled':''}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.900 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.6c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.700 7.200l7.600 5.900c4.400-4.100 7.200-10.100 7.200-17.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-7.900-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.200-13.500-10l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/></svg>${ocupa?'Aguarde…':'Entrar com Google'}</button>`}<p class="no">O site recebe só o seu nome e o seu e-mail.</p>`],
 empresa:()=>['Dados da empresa',deQuem()+campo('emp','Nome da empresa','','maxlength="80" autocomplete="organization"')+contato()+but('dados',quer?.p==='teste'?'Começar os 7 dias grátis':'Continuar')+`<p class="no">Usamos estes dados para o cadastro e o suporte. <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a></p>`],
 topo:()=>['Seus dados',deQuem()+contato()+but('dados','Continuar')+`<p class="no">O número do CPF ou CNPJ não fica guardado. <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a></p>`],
 pagar:()=>{const p=plano(quer.p),s=CT.sit;if(!p?.pagar||!s.pagar)return['Fale com a 4D',`<p>${ERR.desligado}</p><a class="btn pr" target="_blank" rel="noopener" href="${zap(`Olá, 4D! Quero o plano ${PL[quer.p][1]} do ${PL[quer.p][0]}.`)}">Falar no WhatsApp</a>`];const x=fp==='pix',f=(k,n,d)=>`<button type="button" data-a="fp" data-v="${k}" aria-pressed="${fp===k}">${n}<small>${d}</small></button>`;
  return[`${PL[quer.p][0]}, ${PL[quer.p][1]}`,deQuem()+`<div class="esc">${f('pix','Pix','QR Code ou copiar')+f('avulso','Cartão',eAno(quer.p)?'Em até 12 vezes':'Site do Mercado Pago')}</div><dl><dt>Valor</dt><dd>${reais(numP(p.preco))}</dd>${p.ops?`<dt>Equipe</dt><dd>Até ${p.ops} pessoas</dd>`:''}<dt>Válido até</dt><dd>${ateP(quer.p)}</dd><dt>Depois</dt><dd>Nada é cobrado sozinho</dd></dl>`+but('paga',x?'Gerar o código Pix':'Acessar área de pagamento')+`<p class="no">${x?'O QR Code e o código para copiar aparecem aqui.':'Você digita o cartão no site do Mercado Pago. Não precisa ter conta lá, e nós não vemos os dados.'}</p>`]},
 espera:()=>PG?.tipo==='pix'?[`Pix de ${esc(PG.v)}`,`${PG.img?`<div class="qr"><img src="data:image/png;base64,${PG.img}" width="220" height="220" alt="QR Code do Pix"></div>`:''}${but('copia','Copiar o código Pix')}<p>No aplicativo do seu banco, leia o QR Code ou escolha <b>Copia e cola</b>. Pagou, esta página avisa sozinha.</p>${but('olha','Já paguei, conferir','')}<p class="no">O código vale por 24 horas.</p>`]
  :['Esperando o pagamento',`<p>Assim que o Mercado Pago confirmar, esta página avisa sozinha.</p>${but('olha','Conferir agora')}${PG?.link?but('abre','Abrir o pagamento de novo',''):''}`],
 pronto:()=>{const p=fim.p,s=CT.sit;return[p==='teste'?'Teste liberado':'Pagamento recebido',`<div class="fim"><svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 25l10 10 19-22"/></svg><p><b>${PL[p][0]}</b><br>Válido até ${br(fim.val)}</p></div>${doTopo(p)?`<p>Abra o 4D Topógrafo no celular e entre com <b>${esc(s.mail)}</b>.</p><a class="btn pr" href="${TOPO}">Abrir o 4D Topógrafo</a>`:senha()+(p==='completo'?but('equipe','Escolher quem usa o 4D Topógrafo',''):'')}`]},
 conta:()=>{const s=CT.sit,e=s.emp,t=s.topo?.plano&&!['novo','sem'].includes(s.topo.plano)?s.topo:null,v=(d,x)=>d<s.hoje?'Venceu em':x?'Grátis até':'Válido até',meu=t&&!t.empresa,on=e&&!e.susp&&s.hoje<=e.ate;
  return['Meu plano',deQuem()+(pgVivo()?`<p class="av">Há um pagamento esperando confirmação.</p>${but('ver','Ver o pagamento','')}`:'')+(e?`<section><h3>${e.plano==='completo'?'4D Completo':PAC}</h3><dl><dt>Empresa</dt><dd>${esc(e.nome)}</dd><dt>${v(e.val,e.plano==='teste')}</dt><dd>${br(e.val)}</dd><dt>Equipe</dt><dd>${e.uso} de ${e.ops} ${e.ops>1?'pessoas':'pessoa'}</dd></dl>${e.susp?`<p class="er">${ERR.suspensa}</p>`:(on?senha():'')+(e.topo&&e.topo>=s.hoje?but('equipe','Quem usa o 4D Topógrafo',''):'')+(PL[e.plano]&&e.plano!=='teste'?but('renova',`Renovar o ${PL[e.plano][1]}`,'',e.plano):but('fecha','Escolher um plano',''))}</section>`:'')
   +(t?`<section><h3>4D Topógrafo</h3><dl><dt>${v(t.val,t.plano==='teste')}</dt><dd>${br(t.val)}</dd>${t.empresa?`<dt>Pago por</dt><dd>${esc(t.empresa)}</dd>`:''}</dl><a class="btn" href="${TOPO}">Abrir o 4D Topógrafo</a>${meu&&!t.ren?(t.plano==='teste'?but('fecha','Escolher um plano',''):but('renova',`Renovar o ${t.plano}`,'',t.plano)):''}</section>`:'')
   +(e||t?'':`<p>Esta conta ainda não tem plano.</p>${but('fecha','Escolher um plano')}`)+`<button type="button" class="lk" data-a="sair">Sair desta conta</button>`]},
 equipe:()=>{const e=CT.sit.emp;tx.mails??=(e.equipe||[]).join('\n');return['Quem usa o 4D Topógrafo',`<p>Escreva o e-mail Google de cada pessoa, um por linha. São até ${e.ops}. Quem estiver na lista entra no 4D Topógrafo sem pagar.</p><label class="cp"><span>E-mails da equipe</span><textarea data-t="mails" rows="6" maxlength="2000" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(tx.mails)}</textarea></label>${but('salvaEq','Salvar a equipe')}`]}};
const senha=()=>CT.sit.emp?.ativ?`<a class="btn pr" href="${GER}">Abrir o Gerenciador</a>`:`<p>Falta criar a senha. O seu e-mail de entrada é <b>${esc(CT.sit.mail)}</b>.</p>${but('senha','Criar a senha do Gerenciador')}`;
function mostra(t){if(t){T=t;er=''}const[h,c]=TELA[T](),y=t?0:cx.scrollTop,f=t?null:document.activeElement?.dataset;cx.innerHTML=`<div class="tp"><h2 id="cxt" tabindex="-1">${h}</h2><button type="button" class="fx" data-a="fecha" aria-label="Fechar"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><form novalidate>${c}<p class="er" role="alert">${esc(er)}</p></form>`;
 if(!cx.open)cx.showModal();cx.scrollTop=y;(f?.t&&$(`[data-t=${f.t}]`,cx)||f?.a&&$(`[data-a=${f.a}][data-v="${f.v||''}"]`,cx)||$('#cxt')).focus({preventScroll:true})}
const falha=e=>{ocupa=false;if(e.cod==='sessao'){poeCT();mostra('entrar')}er=erroTx(e);if(cx.open)mostra()};
async function faz(f){if(ocupa)return;ocupa=true;er='';mostra();try{await f();ocupa=false}catch(e){falha(e)}}

/* ---------- caminho: escolher, entrar, dados, pagar ---------- */
function segue(){const p=quer?.p,s=CT.sit;if(!CT.token)return mostra('entrar');if(!PL[p])return mostra('conta');
 if(p==='teste')return mostra(s.emp?'conta':'empresa');
 if(doTopo(p)){if(s.topo?.empresa||s.topo?.motivo==='suspensa')return mostra('conta');return mostra(!s.topo||s.topo.motivo==='cadastro'?'topo':'pagar')}
 mostra(s.emp?.susp?'conta':s.emp||s.cad?'pagar':'empresa')}
async function escolhe(p){poeQ({p,t:Date.now()});fp='pix';tx={};if(CT.token){ocupa=true;const b=$$('[data-b],[data-k]');b.forEach(x=>x.disabled=true);try{poeCT(CT.token,(await api('site_sit')).sit)}catch(e){if(e.cod==='sessao')poeCT()}ocupa=false;b.forEach(x=>x.disabled=false)}segue()}
const chegou=s=>{if(!PG)return null;const x=doTopo(PG.plano)?s.topo:s.emp;return x?.val&&(doTopo(PG.plano)?doTopo(x.plano)&&!x.empresa:x.plano===PG.plano)&&x.val>PG.antes?x.val:null};
async function olha(n=0){clearTimeout(olho);if(!pgVivo()||document.hidden)return;try{const r=await api('conferir',{},APG);if(!PG)return;poeCT(CT.token,r.sit);const v=chegou(r.sit);
  if(v){fim={p:PG.plano,val:v};poePG(null);poeQ(null);ocupa=false;mostra('pronto');return true}}
 catch(e){if(e.cod==='sessao'){falha(e);return}}
 if(n<40)olho=setTimeout(()=>olha(n+1),n<15?4e3:12e3)}
/* no Android, este tipo de link carrega a página no próprio navegador e não deixa o celular abrir o aplicativo do Mercado Pago */
const noSite=l=>{location.href=/Android/.test(navigator.userAgent)&&/Chrome\//.test(navigator.userAgent)?`intent://pagar#Intent;scheme=topo4d;S.browser_fallback_url=${encodeURIComponent(l)};end`:l};
const hex=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
const A={
 fecha(){cx.close()},conta(){escolhe('conta')},ver(){mostra('espera');olha()},abre(){noSite(PG.link)},fp(v){fp=v;mostra()},
 renova(v){fp='pix';poeQ({p:v,t:Date.now()});segue()},equipe(){delete tx.mails;mostra('equipe')},
 troca(){api('site_sair').catch(()=>{});poeCT();mostra('entrar')},sair(){api('site_sair').catch(()=>{});poeCT();poeQ(null);cx.close()},
 google:()=>faz(async()=>{const ap=hex(),r=await api('site_comecar',{aparelho:ap});if(!r.link.startsWith('https://accounts.google.com/'))throw Error();por('pedido',{p:r.pedido,ap});location.href=r.link;await new Promise(ok=>setTimeout(ok,8e3));setTimeout(()=>cx.open&&mostra())}),
 dados:()=>faz(async()=>{const v=k=>(tx[k]||'').trim(),e=!doTopo(quer.p);for(const[k,ok]of[['emp',!e||v('emp').length>1],['nome',v('nome').length>2],['tel',/^\D*(\d\D*){10,13}$/.test(v('tel'))],['doc',/^\D*(\d\D*){11}((\d\D*){3})?$/.test(v('doc'))]])if(!ok){setTimeout(()=>$(`[data-t=${k}]`,cx)?.focus());throw{cod:k}}
  poeCT(CT.token,(await api(e?'site_empresa':'site_topo',{emp:v('emp'),nome:v('nome'),tel:v('tel'),doc:v('doc')})).sit);
  if(quer.p==='teste'){poeCT(CT.token,(await api('site_teste')).sit);fim={p:'teste',val:CT.sit.emp.val};poeQ(null);ocupa=false;return mostra('pronto')}
  ocupa=false;segue()}),
 paga:()=>faz(async()=>{const p=quer.p,s=CT.sit,r=await api('pagar',{plano:p,tipo:fp},APG),eu={mail:s.mail,t:Date.now(),tipo:fp,plano:p,antes:(doTopo(p)?s.topo?.plano!=='sem'&&s.topo?.val:s.emp?.val)||''};
  if(fp==='pix'){if(r.pago){poePG(eu);return void await olha()}if(!PXT.test(r.pix))throw Error();poePG({...eu,pix:r.pix,img:PXI.test(r.img)?r.img:'',v:reais(numP(plano(p).preco))});ocupa=false;mostra('espera');return void(olho=setTimeout(olha,4e3))}
  if(!MPL.test(r.link))throw Error();poePG({...eu,link:r.link});ocupa=false;mostra('espera');noSite(r.link)}),
 async copia(){try{await navigator.clipboard.writeText(PG.pix)}catch{const i=document.createElement('textarea');i.value=PG.pix;i.style.cssText='position:fixed;opacity:0';cx.append(i);i.select();const ok=document.execCommand('copy');i.remove();if(!ok){er='Não deu para copiar. Use o QR Code.';return mostra()}}const b=$('[data-a=copia]',cx);if(b){b.textContent='Código copiado';setTimeout(()=>{if(b.isConnected)b.textContent='Copiar o código Pix'},3e3)}},
 async olha(){if(ocupa)return;ocupa=true;er='';mostra();const ok=await olha();ocupa=false;if(!ok&&T==='espera'){er=navigator.onLine?'Ainda não foi confirmado.':erroTx({});mostra()}},
 senha:()=>faz(async()=>{const r=await api('site_convite');if(r.ativ){poeCT(CT.token,(await api('site_sit')).sit);location.href=GER;return}if(!CH.test(r.convite))throw Error();location.href=GER+'#convite='+r.convite}),
 salvaEq:()=>faz(async()=>{const m=[...new Set((tx.mails||'').split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))];poeCT(CT.token,(await api('site_equipe',{mails:m})).sit);delete tx.mails;ocupa=false;mostra('conta')})};
cx.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v);else if(e.target===cx){const r=cx.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cx.close()}});
cx.addEventListener('input',e=>{const k=e.target.dataset?.t;if(k)tx[k]=e.target.value});
cx.addEventListener('submit',e=>{e.preventDefault();$('.btn.pr',cx)?.click()});
cx.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();$('.btn.pr',cx)?.click()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)olha()});

/* ---------- a página ---------- */
const doBloco=n=>$(`input[name="${n}"]:checked`).value;
document.addEventListener('change',e=>{const b=$(`[data-b="${e.target.name}"]`);if(b&&b.dataset.t)b.textContent=b.dataset.t+(eAno(e.target.value)?'anual':'mensal')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-b],[data-k]');if(b)escolhe(b.dataset.k||doBloco(b.dataset.b))});
fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"acao":"site_precos"}'}).then(r=>r.ok?r.json():null).then(j=>{for(const p of j?.planos||[]){if(!p.pagar)continue;$$(`[data-p="${p.id}"]`).forEach(x=>x.lastChild.textContent=reais(numP(p.preco)).slice(3));if(p.ops)$$(`[data-o="${p.id}"]`).forEach(x=>x.textContent=`até ${p.ops} pessoas`);if(p.id==='anual')$$('[data-m]').forEach(x=>x.textContent=`${reais(Math.round(numP(p.preco)*100/12)/100)} ao mês`)}}).catch(()=>{});

const h=new URLSearchParams(location.hash.slice(1)),pd=h.get('entrar'),pago=new URLSearchParams(location.search).has('pago');
if(pd||pago)history.replaceState(null,'',location.pathname);
if(quer&&Date.now()-quer.t>36e5)poeQ(null);
if(pd){const m=ler('pedido');por('pedido',null);if(m?.p===pd&&h.get('cod')){T='entrar';faz(async()=>{const r=await api('site_entrar',{pedido:pd,codigo:h.get('cod'),aparelho:m.ap});if(!CH.test(r.token))throw Error();poeCT(r.token,r.sit);ocupa=false;segue();olha()})}else{mostra('entrar');er=m?.p===pd?'A entrada foi cancelada.':ERR.pedido;mostra()}}
else if(pago){if(pgVivo()){mostra('espera');olha()}else{poeQ({p:'conta',t:Date.now()});CT.token?escolhe('conta'):mostra('entrar')}}
else if(location.hash==='#meu-plano'){history.replaceState(null,'',location.pathname);escolhe('conta')}
else olha();
if(location.hostname==='localhost')window.__p={A,TELA,mostra,estado:()=>({T,CT,PG,quer,er,ocupa,fim}),olha,escolhe};
}
