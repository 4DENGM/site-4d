/* Entrada com o Google, teste de 7 dias, Pix ou cartão e liberação. A mesma tela na página Planos, no Gerenciador e no 4D Agrimensor.
   Preço, validade e liberação vêm sempre do servidor. O cartão é digitado só no site do Mercado Pago.
   Quem usa fora do site define antes window.P4D={onde:'ger'|'app'} e depois: entrou(resposta), mudou(), quem(), pega(), dentro(), escuro().
   Este arquivo é igual em assets/planos.js e app/planos.js. */
{
const K=window.P4D=window.P4D||{},SITE=!K.onde,GERE=K.onde==='ger',APP=K.onde==='app';
const API='https://beafoncnslytvliffygk.supabase.co/functions/v1/topografo',APG=API.replace(/topografo$/,'pagamento'),ZAP='5566984424543',GER='gerenciador-4d.html',TOPO='https://topografo.4dagrimensura.com.br/',CAMPO='https://app.4dagrimensura.com.br/',PRIV='https://4dagrimensura.com.br/privacidade',PRE='4d-planos-';
const $=(s,p=document)=>p.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ler=k=>{try{return JSON.parse(localStorage.getItem(PRE+k))}catch{return null}},por=(k,v)=>{try{v==null?localStorage.removeItem(PRE+k):localStorage.setItem(PRE+k,JSON.stringify(v))}catch{}};
const PAC='Gerenciador + 4D Agrimensor',PL={teste:[PAC,'Teste de 7 dias'],equipe:[PAC,'mensal'],empresa:[PAC,'anual'],completo:['4D Completo','anual'],mensal:['4D Topógrafo','mensal'],anual:['4D Topógrafo','anual']};
const EMP=['equipe','empresa','completo'],doTopo=p=>p==='mensal'||p==='anual',eAno=p=>p==='empresa'||p==='completo'||p==='anual',nomeP=p=>PL[p].filter(Boolean).join(', ');
const MPL=/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//,PXT=/^[\x20-\x7e]{40,700}$/,PXI=/^[A-Za-z0-9+/=]{100,40000}$/,CH=/^[0-9a-f]{64}$/;
const numP=p=>+String(p).replace(/\./g,'').replace(',','.'),reais=v=>'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+,)/g,'.'),br=s=>s.split('-').reverse().join('/');

/* CT = quem entrou com o Google; PG = pagamento em andamento; lig = endereço do arquivo grátis, só enquanto a página está aberta */
let CT=ler('conta')||{},PG=ler('pag'),quer=ler('quer'),lig='',T='',tx={},fp='pix',er='',ocupa=false,olho=0,fim=null;
const poeCT=(token,sit)=>{CT=token?{token,sit,em:Date.now()}:{};por('conta',token?CT:null)},poePG=v=>{PG=v;por('pag',v)},poeQ=v=>{quer=v;por('quer',v)};
const pgVivo=()=>!!PG&&!!CT.token&&PG.mail===CT.sit?.mail&&Date.now()-PG.t<864e5,plano=id=>(CT.sit?.planos||[]).find(p=>p.id===id);
const ERR={muitas:'Muitas tentativas. Espere um pouco e tente de novo.',pedido:'A entrada passou do tempo. Tente de novo.',sessao:'Entre de novo para continuar.',emp:'Digite o nome da empresa.',nome:'Digite o nome completo.',tel:'Confira o WhatsApp, com DDD.',doc:'CPF ou CNPJ não confere.',email:'Confira o e-mail.',mail:'Confira os e-mails. Escreva um por linha.',
 repetido:'O teste grátis já foi usado com estes dados. Escolha um plano ou, se for engano, fale com a 4D.',equipe:'A sua equipe tem mais pessoas do que este plano aceita. Escolha o anual ou desligue alguém no Gerenciador.',suspensa:'O acesso está suspenso. Fale com a 4D.',desligado:'O pagamento está desligado agora. Fale com a 4D.',renova:'O 4D Topógrafo já renova sozinho no cartão.',
 recusado:'O Mercado Pago não aceitou. Tente a outra forma de pagamento.',mercado:'O Mercado Pago não respondeu. Tente de novo.',limite:'São mais e-mails do que o plano aceita.',plano:'Esta equipe vale só no plano 4D Completo.',
 admin:'Este e-mail é o da Administração da 4D. Entre com a senha.',cheio:'Todos os celulares do plano já estão em uso. Desligue alguém no Gerenciador ou escolha um plano maior.',vencida:'O período terminou. Escolha um plano para continuar. Nada foi apagado.',ja:'Esta conta já tem cadastro.',cadastro:'Preencha os dados da empresa.',
 arquivo:'O arquivo está sendo atualizado. Tente mais tarde ou fale com a 4D.'};
const erroTx=e=>ERR[e.cod]||(navigator.onLine?'Não deu certo agora. Tente de novo em instantes.':'Sem internet. Tente de novo quando a conexão voltar.');
async function api(acao,d={},u=API){const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({acao,token:CT.token,site:1,...(SITE?{}:{onde:K.onde}),...d}),signal:AbortSignal.timeout?.(25e3)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(j.erro),{cod:j.erro||'servidor'});return j}

/* ---------- a janela fica separada do estilo e dos cliques da página onde está ---------- */
const caixa=document.createElement('div'),raiz=caixa.attachShadow({mode:'open'}),cx=document.createElement('dialog');
raiz.innerHTML=`<style>
:host{all:initial;color-scheme:light;font:17px/1.55 Archivo,"Segoe UI",system-ui,sans-serif;--bg:#fff;--ink:#1d2024;--mute:#5a5e63;--pa:#f1f0ed;--li:#dcdad5;--bo:#a9a6a0;--fo:#1d2024;--pr:#1d2024;--pt:#fff;--link:#a8480b;--er:#b3261e;--av:#fdeee2;--ok:#10602f;--okf:#e4f3ea}
:host(.escuro){color-scheme:dark;--bg:#16181c;--ink:#ecebe7;--mute:#a6a59e;--pa:#20232a;--li:#2e323a;--bo:#565b65;--fo:#f07a2a;--pr:#f07a2a;--pt:#121212;--link:#f79a5c;--er:#ff8a84;--av:#33261c;--ok:#7bd8a0;--okf:#17301f}
*{box-sizing:border-box;min-width:0}h2,h3{margin:0;font-weight:600;letter-spacing:-.02em;text-wrap:balance}p,dl,dd{margin:0;text-wrap:pretty}img,svg{display:block;max-width:100%}a{color:inherit}button,input,textarea{font:inherit;color:inherit}:focus-visible{outline:3px solid #f07a2a;outline-offset:3px;border-radius:6px}
dialog{width:min(480px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);border:0;border-radius:20px;padding:0;color:var(--ink);background:var(--bg);overflow:auto;box-shadow:0 40px 90px -20px rgba(12,14,17,.6)}dialog::backdrop{background:rgba(12,14,17,.66)}
.btn{display:inline-flex;align-items:center;justify-content:center;width:100%;min-height:52px;padding:0 24px;border-radius:999px;border:1.5px solid currentColor;font-weight:600;font-size:16.5px;text-decoration:none;background:none;cursor:pointer;text-align:center;line-height:1.2}.btn:disabled{opacity:.6;cursor:default}.btn.pr{background:var(--pr);border-color:var(--pr);color:var(--pt)}.btn.pr:hover{filter:brightness(1.1)}.btn.goo{gap:12px;border-color:#747775;background:#fff;color:#1d2024}
.lk{display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:var(--link);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:5px}.lk:hover{color:var(--ink)}
.tp{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:24px 16px 12px 26px}h2{font-size:26px;line-height:1.14}#cxt{outline:0}.fx{width:44px;height:44px;margin:-7px 0 0;border:0;border-radius:50%;background:none;display:grid;place-items:center;cursor:pointer;flex:none}.fx:hover{background:var(--pa)}
form{display:grid;gap:14px;padding:0 26px 26px}p{line-height:1.45}.no,.de{font-size:15px;color:var(--mute)}.de{display:flex;align-items:center;justify-content:space-between;gap:14px;overflow-wrap:anywhere}.de b{display:block;color:var(--ink);font-weight:600;font-size:16.5px}.de .lk{flex:none;font-size:15px}.er{color:var(--er);font-weight:600;font-size:16px}.er:empty{display:none}.av{background:var(--av);border-radius:12px;padding:12px 14px;font-weight:600}
.cp{display:grid;gap:5px}.cp span{font-weight:600;font-size:15.5px}.cp input,.cp textarea{width:100%;min-height:52px;padding:0 14px;border:1.5px solid var(--bo);border-radius:12px;background:var(--bg);font-size:17px}.cp textarea{padding:12px 14px;line-height:1.5;resize:vertical}.cp :focus-visible{border-color:var(--fo);outline-offset:1px}.ck{display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer;line-height:1.35}.ck input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--fo)}
.esc{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;border-radius:16px;background:var(--pa)}.esc button{border:0;border-radius:12px;background:none;min-height:58px;font-weight:600;font-size:17px;line-height:1.2;cursor:pointer;color:var(--mute)}.esc small{display:block;font-weight:400;font-size:14px;margin-top:2px}.esc [aria-pressed=true]{background:var(--bg);color:var(--ink);box-shadow:0 0 0 1.5px var(--fo)}
dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px 16px;background:var(--pa);border-radius:14px;padding:15px 17px}dt{color:var(--mute)}dd{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.qr{justify-self:center;padding:8px;border:1px solid var(--li);border-radius:14px;background:#fff}.qr img{image-rendering:pixelated}.fim{display:flex;align-items:center;gap:16px;background:var(--okf);border-radius:14px;padding:16px 18px;color:var(--ok)}.fim svg{flex:none}
section{display:grid;gap:12px;border-top:1px solid var(--li);padding-top:16px}h3{font-size:19px;line-height:1.2}form>.lk{justify-self:center}
.op{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;text-align:left;width:100%;min-height:80px;padding:14px 18px;border:1.5px solid var(--bo);border-radius:14px;background:none;cursor:pointer;font-weight:600;line-height:1.25}.op:hover{border-color:var(--fo);box-shadow:inset 0 0 0 1.5px var(--fo)}.op small{display:block;font-weight:400;font-size:14.5px;color:var(--mute);margin-top:4px}.op b{font-weight:600;font-size:21px;letter-spacing:-.02em;white-space:nowrap;font-variant-numeric:tabular-nums}
@media(max-width:560px){dialog{width:100vw;max-height:100dvh;height:100dvh;border-radius:0}.tp{padding:18px 10px 10px 20px;padding-top:max(18px,env(safe-area-inset-top))}form{padding:0 20px 24px}}
</style>`;
cx.setAttribute('aria-labelledby','cxt');raiz.append(cx);document.body.append(caixa);if(!SITE)caixa.style.fontFamily=getComputedStyle(document.body).fontFamily;

/* ---------- telas ---------- */
const but=(a,t,c='pr',v='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-v="${v}"${ocupa?' disabled':''}>${ocupa&&c==='pr'?'Aguarde…':t}</button>`,lk=(a,t,v='')=>`<button type="button" class="lk" data-a="${a}" data-v="${v}">${t}</button>`;
const campo=(k,r,ph,x)=>`<label class="cp"><span>${r}</span><input data-t="${k}" value="${esc(tx[k])}" placeholder="${ph}" ${x}></label>`,campoM=()=>campo('mail','E-mail','','type="email" maxlength="120" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false"'),campoD=()=>campo('doc','CNPJ ou CPF','Só os números','maxlength="18" inputmode="numeric" autocomplete="off"');
const contato=(n,m='',d=campoD())=>campo('nome',n,'','maxlength="80" autocomplete="name"')+m+campo('tel','WhatsApp com DDD','(00) 90000-0000','maxlength="20" inputmode="tel" autocomplete="tel-national"')+d,priv=`<a href="${PRIV}" target="_blank" rel="noopener">Privacidade</a>`;
const deQuem=()=>K.dentro?.()?'':`<p class="de"><span>Conta Google<b>${esc(CT.sit.mail)}</b></span>${lk('troca','Trocar')}</p>`;
/* até quando vai valer: a mesma conta do servidor, só para mostrar */
const ateP=p=>{const s=CT.sit,t=doTopo(p)?s.topo&&s.topo.plano!=='sem'&&s.topo.val:s.emp?.val,b=new Date((t&&t>s.hoje?t:s.hoje)+'T12:00'),a=new Date(b),m=new Date(b);a.setDate(a.getDate()+(eAno(p)?365:30));m.setMonth(m.getMonth()+(eAno(p)?12:1));if(m.getDate()!==b.getDate())m.setDate(0);return(a>m?a:m).toLocaleDateString('pt-BR')};
const zap=t=>`https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`,certo=(a,b)=>`<div class="fim"><svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 25l10 10 19-22"/></svg><p><b>${a}</b><br>${b}</p></div>`;
/* para onde a pessoa vai depois de liberado */
const segueP=()=>K.dentro?.()?but('continua','Continuar'):APP?but('entra','Usar neste celular'):but('entra','Abrir o Gerenciador');
const noCampo=()=>SITE?`<p>No celular, abra o 4D Agrimensor e entre com esta mesma conta Google.</p><a class="btn" href="${CAMPO}">Abrir o 4D Agrimensor</a>`:APP&&!K.dentro?.()?'<p>Os serviços são criados no computador: abra <b>4dagrimensura.com.br/gerenciador-4d</b> e entre com esta mesma conta Google.</p>':'';
const ENTRA=()=>{const p=quer?.p;return !p||p==='conta'||p==='planos'?'Use a mesma conta do pagamento.':p==='entrar'?`Entre com a conta do gestor da empresa. ${APP?'Quem é da equipe usa o código que o escritório envia. ':''}No primeiro acesso, o teste de 7 dias é liberado sem cartão.`:doTopo(p)?'Use a mesma conta que você usa, ou vai usar, no celular.':'O e-mail desta conta será o do gestor no Gerenciador. Se já usa o Gerenciador, entre com o mesmo e-mail.'};
const TELA={
 entrar:()=>['Entre com a sua conta Google',`<p>${ENTRA()}</p><button type="button" class="btn goo" data-a="google"${ocupa?' disabled':''}><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.900 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.6c0-1.600-.1-3.100-.4-4.600H24v9h12.900c-.6 3-2.200 5.500-4.700 7.200l7.600 5.900c4.400-4.100 7.200-10.100 7.200-17.500z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-7.900-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.200-13.500-10l-7.900 6.200C6.500 42.600 14.600 48 24 48z"/></svg>${ocupa?'Aguarde…':'Entrar com Google'}</button><p class="no">A 4D recebe só o seu nome e o seu e-mail.</p>`],
 empresa:()=>['Dados da empresa',deQuem()+campo('emp','Nome da empresa','','maxlength="80" autocomplete="organization"')+contato('Nome do responsável')+but('dados',quer?.p==='teste'?'Começar os 7 dias grátis':'Continuar')+(quer?.p==='teste'?lk('planos','Assinar sem fazer o teste'):'')+`<p class="no">Usamos estes dados para o cadastro e o suporte. ${priv}</p>`],
 topo:()=>['Seus dados',deQuem()+contato('Nome completo')+but('dados','Continuar')+`<p class="no">O número do CPF ou CNPJ não fica guardado. ${priv}</p>`],
 planos:()=>{const d={equipe:['Mensal',PAC],empresa:['Anual',PAC],completo:['4D Completo, anual','Inclui o 4D Topógrafo']};return['Escolha o plano',deQuem()+EMP.map(plano).filter(Boolean).map(p=>`<button type="button" class="op" data-a="plano" data-v="${p.id}"><span>${d[p.id][0]}<small>${d[p.id][1]}, até ${p.ops} pessoas</small></span><b>${reais(numP(p.preco))}</b></button>`).join('')+'<p class="no">Pix ou cartão. Os planos anuais podem ser parcelados em até 12 vezes. Sem renovação automática.</p>']},
 pagar:()=>{const q=quer.p,p=plano(q),s=CT.sit;if(!p?.pagar||!s.pagar)return['Fale com a 4D',`<p>${ERR.desligado}</p><a class="btn pr" target="_blank" rel="noopener" href="${zap(`Olá, 4D! Quero o ${nomeP(q)}.`)}">Falar no WhatsApp</a>`];const x=fp==='pix',f=(k,n,d)=>`<button type="button" data-a="fp" data-v="${k}" aria-pressed="${fp===k}">${n}<small>${d}</small></button>`;
  return[nomeP(q),deQuem()+`<div class="esc">${f('pix','Pix','QR Code ou copiar')+f('avulso','Cartão',eAno(q)?'Em até 12 vezes':'Site do Mercado Pago')}</div><dl><dt>Valor</dt><dd>${reais(numP(p.preco))}</dd>${p.ops?`<dt>Equipe</dt><dd>Até ${p.ops} pessoas</dd>`:''}<dt>Válido até</dt><dd>${ateP(q)}</dd><dt>Renovação</dt><dd>Só se você quiser</dd></dl>`+but('paga',x?'Gerar o código Pix':'Acessar área de pagamento')+`<p class="no">${x?'O QR Code e o código para copiar aparecem aqui.':'Você digita o cartão no site do Mercado Pago. Não precisa ter conta lá, e nós não vemos os dados.'}</p>`]},
 espera:()=>PG?.tipo==='pix'?[`Pix de ${esc(PG.v)}`,`${PG.img?`<div class="qr"><img src="data:image/png;base64,${PG.img}" width="220" height="220" alt="QR Code do Pix"></div>`:''}${but('copia','Copiar o código Pix')}<p>No aplicativo do seu banco, leia o QR Code ou escolha <b>Copia e cola</b>. Pagou, esta página avisa sozinha.</p>${but('olha','Já paguei, conferir','')}<p class="no">O código vale por 24 horas.</p>`]
  :['Esperando o pagamento',`<p>Assim que o Mercado Pago confirmar, esta página avisa sozinha.</p>${but('olha','Conferir agora')}${PG?.link?but('abre','Abrir o pagamento de novo',''):''}`],
 pronto:()=>{const p=fim.p,s=CT.sit;return[p==='teste'?'Teste liberado':'Pagamento recebido',certo(PL[p][0],`Válido até ${br(fim.val)}`)+(doTopo(p)?`<p>Abra o 4D Topógrafo no celular e entre com <b>${esc(s.mail)}</b>.</p><a class="btn pr" href="${TOPO}">Abrir o 4D Topógrafo</a>`:segueP()+noCampo()+(p==='completo'?but('equipe','Escolher quem usa o 4D Topógrafo',''):''))]},
 conta:()=>{const s=CT.sit,e=s.emp,t=s.topo?.plano&&!['novo','sem'].includes(s.topo.plano)?s.topo:null,v=(d,x)=>d<s.hoje?'Venceu em':x?'Grátis até':'Válido até',meu=t&&!t.empresa,on=e&&!e.susp&&s.hoje<=e.ate,esco=c=>but(SITE?'fecha':'planos','Escolher um plano',c);
  return['Meu plano',deQuem()+(pgVivo()?`<p class="av">Há um pagamento esperando confirmação.</p>${but('ver','Ver o pagamento','')}`:'')+(e?`<section><h3>${e.plano==='completo'?'4D Completo':PAC}</h3><dl><dt>Empresa</dt><dd>${esc(e.nome)}</dd><dt>${v(e.val,e.plano==='teste')}</dt><dd>${br(e.val)}</dd><dt>Equipe</dt><dd>${e.uso} de ${e.ops} ${e.ops>1?'pessoas':'pessoa'}</dd></dl>${e.susp?`<p class="er">${ERR.suspensa}</p>`:(on&&!K.dentro?.()?segueP():'')+(e.topo&&e.topo>=s.hoje?but('equipe','Quem usa o 4D Topógrafo',''):'')+(PL[e.plano]&&e.plano!=='teste'?but('renova',`Renovar o ${PL[e.plano][1]}`,K.dentro?.()?'pr':'',e.plano)+(e.plano==='equipe'&&!SITE?but('planos','Ver os planos anuais',''):''):esco(K.dentro?.()||!on?'pr':''))}</section>`:'')
   +(t?`<section><h3>4D Topógrafo</h3><dl><dt>${v(t.val,t.plano==='teste')}</dt><dd>${br(t.val)}</dd>${t.empresa?`<dt>Pago por</dt><dd>${esc(t.empresa)}</dd>`:''}</dl><a class="btn" href="${TOPO}">Abrir o 4D Topógrafo</a>${meu&&!t.ren?(t.plano==='teste'?esco(''):but('renova',`Renovar o ${t.plano}`,'',t.plano)):''}</section>`:'')
   +(e||t?'':`<p>Esta conta ainda não tem plano.</p>${esco('pr')}`)+(K.dentro?.()?'':lk('sair','Sair desta conta'))]},
 equipe:()=>{const e=CT.sit.emp;tx.mails??=(e.equipe||[]).join('\n');return['Quem usa o 4D Topógrafo',`<p>Escreva o e-mail Google de cada pessoa, um por linha. São até ${e.ops}. Quem estiver na lista entra no 4D Topógrafo sem pagar.</p><label class="cp"><span>E-mails da equipe</span><textarea data-t="mails" rows="6" maxlength="2000" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(tx.mails)}</textarea></label>${but('salvaEq','Salvar a equipe')}`]},
 /* arquivo grátis, com cadastro e sem conta Google */
 hnor:()=>['Baixar o HNOR2025 grátis',`<p>Preencha para liberar o download. O arquivo tem cerca de 350 MB, então prefira o computador.</p>${contato('Nome completo',campoM(),'')}<label class="ck"><input type="checkbox" data-t="nov"${tx.nov?' checked':''}><span>Quero receber novidades da 4D no WhatsApp</span></label>${but('gratis','Baixar grátis')}<p class="no">Usamos estes dados para o suporte e para avisar se o arquivo mudar. ${priv}</p>`],
 baixar:()=>['Download liberado',certo('O download começou','Veja na lista de downloads do navegador')+`<p>Descompacte no computador e siga o manual que vai junto para copiar o arquivo para a coletora.</p>${but('denovo','Baixar de novo','')}<section><h3>Leve a equipe toda para o mesmo sistema</h3><p>Teste o Gerenciador, o 4D Agrimensor e o 4D Topógrafo por 7 dias, grátis e sem cartão.</p><a class="btn pr" href="planos.html">Ver os planos</a></section>`]};
function mostra(t){if(t){T=t;er=''}const[h,c]=TELA[T](),y=t?0:cx.scrollTop,f=t?null:raiz.activeElement?.dataset;caixa.className=K.escuro?.()?'escuro':'';cx.innerHTML=`<div class="tp"><h2 id="cxt" tabindex="-1">${h}</h2><button type="button" class="fx" data-a="fecha" aria-label="Fechar"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><form novalidate>${c}<p class="er" role="alert">${esc(er)}</p></form>`;
 if(!cx.open)cx.showModal();cx.scrollTop=y;(f?.t&&$(`[data-t=${f.t}]`,cx)||f?.a&&$(`[data-a=${f.a}][data-v="${f.v||''}"]`,cx)||$('#cxt',cx)).focus({preventScroll:true});if(er)$('.er[role]',cx).scrollIntoView({block:'nearest'})}
const falha=e=>{ocupa=false;if(e.cod==='sessao'){poeCT();mostra('entrar')}else if(e.cod==='vencida')mostra('planos');er=erroTx(e);if(cx.open)mostra()};
async function faz(f){if(ocupa)return;ocupa=true;er='';mostra();try{await f();ocupa=false}catch(e){console.warn(e);falha(e)}}

/* ---------- caminho: escolher, entrar, dados, pagar ---------- */
function segue(){const p=quer?.p,s=CT.sit;if(!CT.token)return mostra('entrar');if(p==='planos')return mostra('planos');
 if(p==='entrar'){if(s.emp)return A.entra();poeQ({p:'teste',t:Date.now()});return mostra('empresa')}
 if(!PL[p])return mostra('conta');if(p==='teste')return mostra(s.emp?'conta':'empresa');
 if(doTopo(p)){if(s.topo?.empresa||s.topo?.motivo==='suspensa')return mostra('conta');return mostra(!s.topo||s.topo.motivo==='cadastro'?'topo':'pagar')}
 mostra(s.emp?.susp?'conta':s.emp||s.cad?'pagar':'empresa')}
/* situação nova do servidor. Dentro do programa, se a entrada venceu, ele mesmo abre outra */
async function atual(){for(let i=0;i<2;i++){if(i||!CT.token||K.quem?.()&&CT.sit?.mail!==K.quem()){const t=await K.pega?.();if(!CH.test(t||''))return poeCT();CT={token:t}}
 try{return poeCT(CT.token,(await api('site_sit')).sit)}catch(e){if(e.cod!=='sessao')throw e}}poeCT()}
async function escolhe(p){if(ocupa)return;if(p==='hnor'){tx={};return mostra('hnor')}poeQ({p,t:Date.now()});fp='pix';tx={};ocupa=true;const b=SITE?$$('[data-b],[data-k]'):[];b.forEach(x=>x.disabled=true);let e0=null;
 try{if(CT.token||K.pega)await atual()}catch(e){if(!CT.sit){e0=e;poeCT()}}
 ocupa=false;b.forEach(x=>x.disabled=false);segue();if(e0){er=erroTx(e0);mostra()}}
const chegou=s=>{if(!PG)return null;const x=doTopo(PG.plano)?s.topo:s.emp;return x?.val&&(doTopo(PG.plano)?doTopo(x.plano)&&!x.empresa:x.plano===PG.plano)&&x.val>PG.antes?x.val:null};
async function olha(n=0){clearTimeout(olho);if(!pgVivo()||document.hidden)return;try{const r=await api('conferir',{},APG);if(!PG)return;poeCT(CT.token,r.sit);const v=chegou(r.sit);
  if(v){fim={p:PG.plano,val:v};poePG(null);poeQ(null);ocupa=false;mostra('pronto');K.mudou?.();return true}}
 catch(e){if(e.cod==='sessao'){falha(e);return}}
 if(n<40)olho=setTimeout(()=>olha(n+1),n<15?4e3:12e3)}
/* no Android, este tipo de link carrega a página no próprio navegador e não deixa o celular abrir o aplicativo do Mercado Pago */
const noSite=l=>{location.href=/Android/.test(navigator.userAgent)&&/Chrome\//.test(navigator.userAgent)?`intent://pagar#Intent;scheme=topo4d;S.browser_fallback_url=${encodeURIComponent(l)};end`:l};
const hex=()=>[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,'0')).join('');
const TEL=/^\D*(\d\D*){10,13}$/,DOC=/^\D*(\d\D*){11}((\d\D*){3})?$/,EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,v=k=>(tx[k]||'').trim(),pede=(...L)=>{for(const[k,ok,cod]of L)if(!ok){setTimeout(()=>$(`[data-t=${k}]`,cx)?.focus());throw{cod:cod||k}}};
const baixa=()=>{location.href=lig};
const A={
 fecha(){cx.close()},conta(){escolhe('conta')},ver(){mostra('espera');olha()},abre(){noSite(PG.link)},fp(v){fp=v;mostra()},planos(){mostra('planos')},plano(v){fp='pix';poeQ({p:v,t:Date.now()});segue()},
 renova(v){fp='pix';poeQ({p:v,t:Date.now()});segue()},equipe(){delete tx.mails;mostra('equipe')},continua(){cx.close();K.mudou?.()},
 troca(){api('site_sair').catch(()=>{});poeCT();mostra('entrar')},sair(){api('site_sair').catch(()=>{});poeCT();poeQ(null);cx.close()},
 /* com a conta Google conferida, o programa abre sem senha e sem código */
 entra(){if(SITE){location.href=GER+'#pronto';return}return faz(async()=>{const r=await api(GERE?'ger_entrar':'app_entrar',{modelo:K.modelo?.()});if(!CH.test(r.chave)&&!GERE)throw Error();await K.entrou(r);ocupa=false;poeQ(null);cx.close()})},
 google:()=>faz(async()=>{const ap=hex(),r=await api('site_comecar',{aparelho:ap});if(!r.link.startsWith('https://accounts.google.com/'))throw Error();por('pedido',{p:r.pedido,ap});location.href=r.link;await new Promise(ok=>setTimeout(ok,8e3));setTimeout(()=>cx.open&&mostra())}),
 dados:()=>faz(async()=>{const e=!doTopo(quer.p);pede(['emp',!e||v('emp').length>1],['nome',v('nome').length>2],['tel',TEL.test(v('tel'))],['doc',DOC.test(v('doc'))]);
  poeCT(CT.token,(await api(e?'site_empresa':'site_topo',{emp:v('emp'),nome:v('nome'),tel:v('tel'),doc:v('doc')})).sit);
  if(quer.p==='teste'){poeCT(CT.token,(await api('site_teste')).sit);fim={p:'teste',val:CT.sit.emp.val};poeQ(null);ocupa=false;return mostra('pronto')}
  ocupa=false;segue()}),
 gratis:()=>faz(async()=>{pede(['nome',v('nome').length>2],['mail',EMAIL.test(v('mail')),'email'],['tel',TEL.test(v('tel'))]);const r=await api('prod_gratis',{token:null,nome:v('nome'),mail:v('mail'),tel:v('tel'),nov:!!tx.nov});if(!/^https:\/\/drive\.usercontent\.google\.com\/download\?id=[\w-]+&/.test(r.link))throw Error();lig=r.link;ocupa=false;mostra('baixar');baixa()}),denovo(){baixa()},
 paga:()=>faz(async()=>{const p=quer.p,s=CT.sit,r=await api('pagar',{plano:p,tipo:fp},APG);
  const eu={mail:s.mail,t:Date.now(),tipo:fp,plano:p,antes:(doTopo(p)?s.topo?.plano!=='sem'&&s.topo?.val:s.emp?.val)||''};
  if(fp==='pix'){if(r.pago){poePG(eu);return void await olha()}if(!PXT.test(r.pix))throw Error();poePG({...eu,pix:r.pix,img:PXI.test(r.img)?r.img:'',v:reais(numP(plano(p).preco))});ocupa=false;mostra('espera');return void(olho=setTimeout(olha,4e3))}
  if(!MPL.test(r.link))throw Error();poePG({...eu,link:r.link});ocupa=false;mostra('espera');noSite(r.link)}),
 async copia(){try{await navigator.clipboard.writeText(PG.pix)}catch{const i=document.createElement('textarea');i.value=PG.pix;i.style.cssText='position:fixed;opacity:0';cx.append(i);i.select();const ok=document.execCommand('copy');i.remove();if(!ok){er='Não deu para copiar. Use o QR Code.';return mostra()}}const b=$('[data-a=copia]',cx);if(b){b.textContent='Código copiado';setTimeout(()=>{if(b.isConnected)b.textContent='Copiar o código Pix'},3e3)}},
 async olha(){if(ocupa)return;ocupa=true;er='';mostra();const ok=await olha();ocupa=false;if(!ok&&T==='espera'){er=navigator.onLine?'Ainda não foi confirmado.':erroTx({});mostra()}},
 salvaEq:()=>faz(async()=>{const m=[...new Set((tx.mails||'').split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))];poeCT(CT.token,(await api('site_equipe',{mails:m})).sit);delete tx.mails;ocupa=false;mostra('conta')})};
cx.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v);else if(e.target===cx){const r=cx.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cx.close()}});
cx.addEventListener('input',e=>{const k=e.target.dataset?.t;if(k)tx[k]=e.target.type==='checkbox'?e.target.checked:e.target.value});
cx.addEventListener('submit',e=>{e.preventDefault();$('.btn.pr',cx)?.click()});
cx.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();$('.btn.pr',cx)?.click()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)olha()});
K.abre=escolhe;K.google=()=>{poeQ({p:'entrar',t:Date.now()});T='entrar';A.google()};K.sair=()=>{if(CT.token)api('site_sair').catch(()=>{});poeCT();poeQ(null);poePG(null)};

/* ---------- botões e preços da página do site ---------- */
if(SITE){const doBloco=n=>$(`input[name="${n}"]:checked`).value;
document.addEventListener('change',e=>{const b=$(`[data-b="${e.target.name}"]`);if(b&&b.dataset.t)b.textContent=b.dataset.t+(eAno(e.target.value)?'anual':'mensal')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-b],[data-k]');if(b)escolhe(b.dataset.k||doBloco(b.dataset.b))});
fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"acao":"site_precos"}'}).then(r=>r.ok?r.json():null).then(j=>{for(const p of j?.planos||[]){if(!p.pagar)continue;$$(`[data-p="${p.id}"]`).forEach(x=>x.lastChild.textContent=reais(numP(p.preco)).slice(3));if(p.ops)$$(`[data-o="${p.id}"]`).forEach(x=>x.textContent=`até ${p.ops} pessoas`);if(p.id==='anual')$$('[data-m]').forEach(x=>x.textContent=`${reais(Math.round(numP(p.preco)*100/12)/100)} ao mês`)}}).catch(()=>{})}

/* ---------- volta do Google e do Mercado Pago ---------- */
const h=new URLSearchParams(location.hash.slice(1)),pd=h.get('entrar'),pago=new URLSearchParams(location.search).has('pago');
if(pd||pago)history.replaceState(null,'',location.pathname);
if(quer&&Date.now()-quer.t>36e5)poeQ(null);
if(pd){const m=ler('pedido');por('pedido',null);if(m?.p===pd&&h.get('cod')){T='entrar';faz(async()=>{const r=await api('site_entrar',{pedido:pd,codigo:h.get('cod'),aparelho:m.ap});if(!CH.test(r.token))throw Error();poeCT(r.token,r.sit);ocupa=false;segue();olha()})}else{mostra('entrar');er=m?.p===pd?'A entrada foi cancelada.':ERR.pedido;mostra()}}
else if(pago){if(pgVivo()){mostra('espera');olha()}else escolhe('conta')}
else if(location.hash==='#meu-plano'){history.replaceState(null,'',location.pathname);escolhe('conta')}
else if(GERE&&location.hash==='#pronto'){history.replaceState(null,'',location.pathname);if(CT.token){poeQ({p:'entrar',t:Date.now()});T='entrar';addEventListener('DOMContentLoaded',()=>A.entra())}}
else olha();
if(location.hostname==='localhost')window.__p={A,TELA,mostra,cx,estado:()=>({T,CT,PG,quer,er,ocupa,fim}),olha,escolhe};
}
