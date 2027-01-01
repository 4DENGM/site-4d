/* Demonstração do Gerenciador de Campo: um servidor de mentira que vive só na memória desta página.
   Nomes, coordenadas e fotos são fictícios. Nada sai do navegador e, ao recarregar, tudo volta ao começo.
   A página gerenciador-demo.html é gerada a partir do Gerenciador por _seguranca/publicar/monta_demo.py: não a altere à mão. */
(()=>{
const N=Date.now(),M=6e4,H=36e5,D=864e5,Y=new Date().getFullYear(),BASE='https://demonstracao.invalid';
const iso=t=>new Date(t).toISOString(),copia=x=>JSON.parse(JSON.stringify(x)),p2=n=>String(n).padStart(2,'0'),p3=n=>String(n).padStart(3,'0'),vg=(x,d)=>x.toFixed(d).replace('.',',');
const T={operadores:[],servicos:[],painel:[],campo:[],modelo:[]};
const NV={conta:'empresa@exemplo.com.br',estado:'ok',ultimo:iso(N-3*M),faltam:0,erro:null,raiz:'demo',pastas:{},guardados:{}};
let K=null; // o que a demonstração usa do programa
const avisa=t=>K?.toast(t);

/* ---------- servidor de mentira ---------- */
const consulta=tb=>{let desde='';const q={select:()=>q,gt:(c,v)=>{desde=v;return q},order:()=>q,range:async(a,b)=>({data:copia(T[tb].filter(x=>!desde||x.atualizado>desde).slice(a,b+1)),error:null}),then:(ok,no)=>Promise.resolve({data:copia(T[tb]),error:null}).then(ok,no),
  upsert:async L=>{for(const x of copia(L)){const k=tb==='painel'||tb==='modelo'?'empresa_id':'id',v=T[tb].find(y=>y[k]===x[k]);if(v)Object.assign(v,x);else T[tb].push(x);if(tb==='servicos'&&x.st!=='pla'&&!NV.pastas[x.id])setTimeout(()=>{if(NV.estado!=='ok')return;NV.pastas[x.id]=['demo','demo'];NV.ultimo=iso(Date.now())},5000)}return{error:null}}};return q};
const RPC={
  minha_licenca:()=>({id:'demo',empresa:'4D Agrimensura',gestor:'Gestor',plano:'Empresa',ops:10,ate:iso(N+240*D).slice(0,10),apps:['gerenciador','agrimensor'],dias:240,tolerancia:7,motivo:null}),
  numeracao:()=>({[Y]:Math.max(5,...T.servicos.filter(s=>s.ano===Y).map(s=>s.num))}),
  nuvem_situacao:()=>copia(NV),ger_sessao:()=>null,
  /* depois de alguns segundos, o celular da equipe "ativa" sozinho, para mostrar o que acontece */
  gerar_codigo:({p_operador:id})=>{const o=T.operadores.find(x=>x.id===id);if(!o)throw Error('equipe');Object.assign(o,{st:'pend',campo:null,visto:null});const c=o.cod=`4D-DEMO-${Math.random().toString(36).slice(2,6).toUpperCase().padEnd(4,'X')}`;
    setTimeout(()=>{if(o.st!=='pend'||o.cod!==c)return;Object.assign(o,{st:'ativo',visto:iso(Date.now()),campo:{dev:'Android',svc:null,act:'Celular ativado'}});K.busca();avisa(`Simulação: a ${/^equipe/i.test(o.nome)?o.nome:'equipe '+o.nome} ativou o celular`)},15000);return c}};
window.supabase={createClient:()=>({from:consulta,rpc:async(n,a={})=>{try{return{data:RPC[n]?RPC[n](a):null,error:null}}catch(error){return{data:null,error}}},
  auth:{getSession:async()=>({data:{session:{access_token:'demo',user:{email:'gestor@exemplo.com.br'}}}}),onAuthStateChange(){},signOut:async()=>({}),signInWithPassword:async()=>({error:{code:'demo'}}),verifyOtp:async()=>({error:{code:'demo'}})},
  storage:{from:()=>({download:async p=>({data:await foto(p.split('/').pop().replace('.jpg','')),error:null})})}})};
window.P4D={onde:'demo',abre:()=>{location.href='planos.html'}};
const js=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{'Content-Type':'application/json'}}),rede=window.fetch.bind(window);let nArq=0;
window.fetch=async(u,o)=>{if(!String(u?.url||u).startsWith(BASE))return rede(u,o);
  if(o?.headers?.['x-acao']==='projeto')return js({id:'demo-'+ ++nArq});
  const c=JSON.parse(o?.body||'{}'),s=T.servicos.find(x=>x.id===c.servico);
  if(c.acao==='foto')return new Response(await foto(c.foto));
  if(c.acao==='dados')return js({campo:T.campo.filter(x=>x.servico_id===c.servico).map(x=>({op:x.operador_id,t:x.tipo,c:x.chave,d:x.doc,at:Date.parse(x.atualizado)}))});
  if(c.acao==='reabrir'&&s)s.st='and';if(c.acao==='desconectar')NV.estado='desligada';
  if(c.acao==='apagar'){T.servicos=T.servicos.filter(x=>x!==s);T.campo=T.campo.filter(x=>x.servico_id!==c.servico);delete NV.pastas[c.servico]}
  return js({ok:true})};
/* o que no uso real abre outro lugar */
document.addEventListener('click',e=>{const h=e.target.closest?.('a[href]')?.getAttribute('href')||'',t=/^https:\/\/drive\.google\./.test(h)?'Demonstração: no uso real, abre a pasta no Google Drive da sua empresa':/^mailto:|^https:\/\/wa\.me\/.*text=/.test(h)?'Demonstração: no uso real, a mensagem com o código vai para a equipe':'';if(t){e.preventDefault();avisa(t)}},true);
try{localStorage.removeItem('ger4d-v2')}catch{} // sobra da demonstração antiga

/* ---------- fotos desenhadas na hora ---------- */
async function foto(id){
  const W=900,A=1200,c=document.createElement('canvas');c.width=W;c.height=A;const g=c.getContext('2d'),tp=id.split('_')[1]||'mar';
  let v=[...id].reduce((a,x)=>a*31+x.charCodeAt(0)|0,7);const R=()=>{v=v*1103515245+12345&0x7fffffff;return v/0x7fffffff},cor=(f,...L)=>{g.fillStyle=f;g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()},ret=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)},bola=(f,x,y,r,q=r)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,r,q,0,0,7);g.fill()},tri=(e,w,...L)=>{g.strokeStyle=e;g.lineWidth=w;g.lineCap='round';g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
  const ceu=g.createLinearGradient(0,0,0,480);ceu.addColorStop(0,'#6fa8d8');ceu.addColorStop(1,'#dbe9f1');ret(ceu,0,0,W,480);for(let i=0;i<4;i++){const x=R()*W,y=70+R()*190;for(let k=0;k<4;k++)bola('rgba(255,255,255,.55)',x+k*46,y+R()*18,60,24)}
  cor('#7d9a78',[0,440],[W*.3,395+R()*40],[W*.65,425],[W,385+R()*40],[W,500],[0,500]);const ch=g.createLinearGradient(0,460,0,A);ch.addColorStop(0,'#9aa861');ch.addColorStop(1,'#6d7a3c');ret(ch,0,460,W,A-460);
  if(tp!=='ce'&&tp!=='po')cor('#b9835a',[W*.62,460],[W*.7,460],[W*1.5,A],[W*.85,A]);
  const mato=(n,y0,y1)=>{for(let i=0;i<n;i++){const y=y0+R()*(y1-y0),x=R()*W,k=(y-400)/800;tri(['#5b6b2f','#7f8f45','#4d5e2a'][i%3],2+k*2,[x,y],[x+(R()-.5)*26*k,y-(12+R()*30)*k])}};mato(700,480,A);
  const solo=(x,y,r)=>{bola('rgba(40,30,20,.3)',x+14,y+10,r*1.15,r*.36);bola('#a8764f',x,y,r,r*.32)};
  if(tp==='mar'){solo(430,900,230);cor('#c9c6bd',[340,650],[520,650],[545,890],[315,890]);cor('#a9a69c',[520,650],[575,630],[606,862],[545,890]);cor('#dcd9d1',[340,650],[395,628],[575,630],[520,650]);bola('#b08d3f',458,640,34,9);g.fillStyle='#3c3a35';g.font='800 62px Manrope,sans-serif';g.textAlign='center';g.fillText(id.split('_')[2]||'M',430,800)}
  else if(tp==='ras'){solo(450,1000,170);cor('#c9c6bd',[395,900],[505,900],[520,985],[380,985]);[[-215,1010],[215,1010],[25,1045]].forEach(([x,y])=>tri('#d8a02c',15,[450,560],[450+x,y]));tri('#2b2e33',13,[450,480],[450,890]);bola('#2b2e33',450,560,34,14);ret('#e9e9e6',385,392,130,62);bola('#f7f7f4',450,392,65,26);ret('#f07a2a',385,428,130,13);bola('#3a3d43',450,456,65,16)}
  else if(tp==='bu'||tp==='co'){const gal=id.includes('gal'),n=id.includes('dup')?2:1;cor('#a8764f',[0,620],[W,560],[W,A],[0,A]);mato(160,560,680);
    if(tp==='co'){ret('#8f8b82',0,0,W,A);for(let r=560;r>90;r-=78)bola(`hsl(40,6%,${20+r/14}%)`,450,560,r,r*1.02);bola('#e8f0ea',450,560,92);cor('#7a6246',[60,A],[W-60,A],[560,650],[340,650]);mato(20,1100,A)}
    else{cor('#b9b5ab',[90,640],[W-90,640],[W-50,1000],[50,1000]);cor('#99958b',[90,640],[90,600],[W-90,600],[W-90,640]);if(gal){ret('#1d1c1a',240,710,420,290);tri('#8a867c',14,[450,710],[450,1000])}else for(let i=0;i<n;i++){const x=n>1?300+i*300:450;bola('#8a867c',x,850,152);bola('#1d1c1a',x,850,124)}
      cor('#8d6a49',[50,1000],[W-50,1000],[W,A],[0,A]);if(id.includes('ass'))bola('#8d6a49',450,985,330,70);mato(90,1010,A)}}
  else if(tp==='po'){cor('#5f7f8c',[0,760],[W,700],[W,960],[0,1010]);for(let i=0;i<26;i++){const x=R()*W,y=775+R()*165;tri('rgba(255,255,255,.25)',3,[x,y],[x+40+R()*70,y-3])}[210,450,690].forEach(x=>ret('#5d4630',x,640,36,260));cor('#7b5b3c',[0,600],[W,560],[W,640],[0,690]);for(let i=0;i<16;i++)tri('#59402a',4,[i*60,598-i*2.6],[i*60,688-i*3.2]);tri('#8a6a47',13,[0,505],[W,470]);for(let i=0;i<7;i++)tri('#8a6a47',13,[60+i*130,600-i*5],[60+i*130,502-i*5])}
  else if(tp==='ce'){for(let i=0;i<5;i++)tri('#c9ccd0',3,[0,640+i*62],[W,520+i*38]);for(let i=0;i<5;i++){const x=60+i*200,y=600-i*22;ret('#6f5337',x,y,28-i*2,390-i*46)}mato(120,900,A)}
  else{solo(450,940,250);bola('#9b9489',450,900,190,60);bola('#26241f',450,890,150,44);tri('#6f5337',20,[300,890],[300,610]);tri('#6f5337',20,[600,890],[600,610]);tri('#6f5337',20,[285,620],[615,620]);tri('#d8cfbf',5,[450,620],[450,880])}
  const f=achaF(id);ret('rgba(12,13,15,.72)',0,A-138,W,138);ret('#f07a2a',0,A-138,W,5);g.fillStyle='#fff';g.textAlign='left';g.font='800 34px Manrope,sans-serif';g.fillText(`${f?.q||''}  ·  IMAGEM ILUSTRATIVA`,30,A-86);g.font='500 27px Manrope,sans-serif';if(f)g.fillText(`${new Date(f.t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}   E ${f.E.toFixed(1)}   N ${f.N.toFixed(1)}`,30,A-38);
  return new Promise(ok=>c.toBlob(ok,'image/jpeg',.85))}
function achaF(id){for(const x of T.campo){const f=(x.tipo==='mar'?Object.values(x.doc.f||{}):x.doc.fotos||[]).find(f=>f?.id===id);if(f)return{...f,q:x.chave}}return null}

/* ---------- serviços, equipes e registros de exemplo ---------- */
function semeia(){
  const {state,utm,modT,marco,AREAS,vooDe,tlDe,A,VOO,LINHAS,safeN,ev,TRACADO}=K,VIS=window.VIS;
  const O=['eq1','eq2','eq3','eq4'],[E1,E2,E3,E4]=O;
  const S=(num,nome,ar,st,tb,ops,ini,prazo)=>({id:'sv'+num,nome,ano:Y,num,pasta:p2(num)+'-'+safeN(nome),onum:Object.fromEntries(ops.map((o,i)=>[o,i+1])),apoio:[],cli:'Cliente Exemplo',mun:'Município Exemplo - MT',area:ar,tipo:AREAS[ar].n,fuso:21,st,mods:{pts:0,mar:0,fotos:true,...modT(tb)},ops,ini:N+ini*D,prazo:N+prazo*D,criado:N+Math.min(ini,-1)*D,items:[],voos:[],bts:[],cads:[],reg:[],pts:[],mar:[]});
  const curva=(x0,y0,n,dx,dy,a,b)=>Array.from({length:n},(_,i)=>[+(x0+dx*i).toFixed(7),+(y0+dy*i+a*Math.sin(i/b)).toFixed(7)]);
  /* ponto a tantos metros do início da linha e a tantos metros do lado (direito = positivo) */
  const na=(L,m,lado=0)=>{const kx=111320*Math.cos(L[0][1]*Math.PI/180),ky=110700;for(let i=1;;i++){const [a,b]=[L[i-1],L[i]],x=(b[0]-a[0])*kx,y=(b[1]-a[1])*ky,d=Math.hypot(x,y);if(m<=d||i===L.length-1){const t=m/d;return{lo:a[0]+(x*t+y/d*lado)/kx,la:a[1]+(y*t-x/d*lado)/ky}}m-=d}};
  const cm=p=>{const u=utm(p.la,p.lo,21);return{...p,E:+u.E.toFixed(3),N:+u.N.toFixed(3)}};
  const mar=(s,n,p,x)=>{const c=cm(p);s.mar.push(Object.assign(marco(n),{E:c.E,N:c.N},x));return c};
  const reg=(s,op,tipo,chave,doc,at)=>T.campo.push({servico_id:s.id,operador_id:op,tipo,chave,doc,atualizado:iso(at)});
  let nf_=0;const ft=(tp,p,t,r,x='')=>{const c=cm(p);return{id:`f${++nf_}_${tp}_${x}`,t,E:c.E,N:c.N,z:352+nf_%9,la:p.la,lo:p.lo,acc:4,up:1,...(r?{r}:{})}};
  const h=n=>1.5+(n*37%90)/1000,okMar=(s,op,n,p,ini,min,dif=1,x={})=>{const a=h(+n.replace(/\D/g,''));reg(s,op,'mar',n,{st:'ok',h0:vg(a,3),h1:vg(a+dif/1000,3),tk:'bas',tipo:'Altura do bastão',eqn:'Receptor GNSS exemplo',ser:'0001',ini,fim:ini+min*M,dur:min,px:'ce',f:{marco:ft('mar',p,ini-4*M,0,n),ras:ft('ras',p,ini,0,n)},...x},ini+min*M+M)};
  /* coordenada já processada */
  const proc=(s,n,p,i)=>{const m=s.mar.find(m=>m.n===n),c=cm(p),g=x=>+x.toFixed(3);Object.assign(m,{e0:m.E,q:{la:+p.la.toFixed(10),lo:+p.lo.toFixed(10),h:g(352.418+i*1.137),N:c.N,E:c.E,mc:-57,g:g(8.214-i*.011),sn:.004,se:.005,sh:.011,t:'Posicionamento por Ponto Preciso',rt:1,o:`IBGE-PPP: ${n}.zip`,e0:m.E,n0:m.N}})};

  /* 1. rodovia em projeto: marcos, controle, drone, bueiros, ponte e batimetria */
  const s1=S(1,'Rodovia Exemplo','ep','and',['mar','pc','voo','bu','po','bat','ou'],[E1,E2],-9,12),L1=curva(-55.92,-12.60,52,.0012,.0005,.0034,8),P1=[];
  for(let i=0;i<10;i++)P1.push(mar(s1,'M-'+p2(i+1),na(L1,20+i*690,i%2?-19:19)));s1.mods.mar=10;s1.mods.tra=[L1];
  mar(s1,'APOIO-01',na(L1,2300,-420),{g:1,z:349.871});const PC=[700,2100,3500,4900].map((m,i)=>mar(s1,'PC-'+p2(i+1),na(L1,m,i%2?60:-60),{v:'c'}));
  [1,2,3,4,5].forEach(i=>okMar(s1,i%2?E1:E2,'M-'+p2(i),P1[i-1],i<5?N-2*D-4*H+i*70*M:N-4.6*H,60,i===3?6:i%3,i===3?{mot:'Vento forte'}:{}));[1,2,3,4].forEach(i=>proc(s1,'M-'+p2(i),P1[i-1],i));
  reg(s1,E2,'mar','M-06',{st:'fim',h0:'1,540',tipo:'Altura do bastão',eqn:'Receptor GNSS exemplo',ser:'0001',ini:N-75*M,fim:N-15*M,dur:60,px:'ce',f:{marco:ft('mar',P1[5],N-79*M,0,'M-06')}},N-15*M);
  reg(s1,E1,'mar','M-07',{st:'ras',h0:'1,577',tipo:'Altura do bastão',eqn:'Receptor GNSS exemplo',ser:'0002',ini:N-47*M,fim:0,dur:60,px:'ce',f:{marco:ft('mar',P1[6],N-51*M,0,'M-07')}},N-40e3);
  [0,1].forEach(i=>reg(s1,E1,'mar','PC-'+p2(i+1),{st:'ok',v:'c',nm:'',f:{marco:ft('ou',PC[i],N-26*H,0,'PC')}},N-26*H+i*9*M));
  state.svcs=[s1];state.pg='servico';state.svc=s1.id;vooDe(s1).tra=[L1];tlDe(s1);A.trgera();
  const V=VOO.voos(s1.mods.voo);s1.mods.voo.desc='Voar entre 10 h e 14 h e conferir a emenda com o asfalto.';if(V[0])V[0].nt='Conferir a emenda com o asfalto.';if(V[2])Object.assign(V[2],{r:1,re:N-20*H,nt:'Refazer: saiu com sombra de nuvem.'});
  [0,1].forEach(i=>V[i]&&reg(s1,E1,'item',V[i].i,{cat:'voo',tp:'vl',n:VOO.nomeV(V[i]),st:'ok',fim:N-25*H+i*28*M,rv:0,txt:VOO.nomeV(V[i])+' concluído',fotos:[]},N-25*H+i*28*M));
  const pt=na(L1,2790),sec=m=>{const a=na(L1,2790+m,-38),b=na(L1,2790+m,38);return[[+a.lo.toFixed(7),+a.la.toFixed(7)],[+b.lo.toFixed(7),+b.la.toFixed(7)]]};s1.mods.bat=[{i:'bt1',n:'Ponte 1',p:[+pt.lo.toFixed(7),+pt.la.toFixed(7)]},{i:'bt2',n:'S-01',g:sec(-60)},{i:'bt3',n:'S-02',g:sec(60)}];
  reg(s1,E2,'item','bt1',{cat:'bat',tp:'vl',n:'Ponte 1',st:'ok',fim:N-27*H,bs:'BS-01',txt:'Ponte 1: batimetria concluída',fotos:[]},N-27*H);
  /* bueiros com a vistoria completa: [local, tipo, linhas, medida, material, 1º lado, 2º lado, corpo, água, observação] */
  const lado=x=>!x?{s:'bom',pr:{}}:{s:'',pr:Object.fromEntries(x.split(' ').map(k=>[k,{}]))};
  const bu=(s,op,i,m,tipo,lin,med,mat,a,b,c,agua,obs,t)=>{const id='BU-'+p3(i),gal=tipo==='Galeria',cx=tipo==='Boca de lobo',L=s===s1?L1:L2,q=cm(na(L,m)),A_=na(L,m,-8),B_=na(L,m,8),sf=(gal?'gal':lin==='Duplo'?'dup':'')+(/as|so/.test(a+b)?'ass':''),x={id,cat:'bu',tipo,lin,...(gal||cx?{lar:med,alt:med}:{dia:med}),mat,modo:'v',vis:{v:2,av:'s',mot:'',l1:cx?'':'mon',a:lado(a),b:lado(b),c:lado(c),agua,acao:''},bs:s===s1?(op===E1?'BS-02':'BS-01'):'BS-01',E:q.E,N:q.N,la:q.la,lo:q.lo,z:351+i,acc:4,obs,pc:'',t,fotos:cx?[ft('ou',q,t,'a')]:[ft('bu',A_,t,'a',sf),ft('bu',B_,t+3*M,'b',sf),ft('co',q,t+5*M,'c')]};
    x.est=VIS.resumo(x);x.txt=gal||cx?`${tipo} · ${med} × ${med} m`:`Bueiro tubular ${lin.toLowerCase()} · Ø ${med} m`;reg(s,op,'item',id,x,t+6*M);return x};
  bu(s1,E2,1,410,'Bueiro tubular','Simples','1,00','Concreto','','','','Seco','',N-28*H);
  bu(s1,E2,2,1180,'Bueiro tubular','Duplo','1,20','Concreto','as2 ve','','as1','Água parada','Limpar antes da chuva.',N-27.5*H);
  bu(s1,E2,3,1890,'Galeria','Simples','2,00','Concreto','','er','','Água corrente','Erosão na saída.',N-26*H);
  bu(s1,E1,1+3,3260,'Bueiro tubular','Simples','0,80','Metálico (chapa)','ve','','co af','Seco','Aterro cedendo sobre o tubo.',N-4*H);
  bu(s1,E1,5,4020,'Bueiro tubular','Simples','1,00','Concreto','tr','','','Seco','',N-3.4*H);
  /* medida da coletora: fundo, topo, bordo e eixo. O BU-005 fica só com a posição do celular */
  let nP=40;const rkL={},mede=(op,i,m,d,n,g,so=0)=>{const P=[],zr=353.4+i*.37,f0=zr-1.15-d,pn=(x,l,z)=>{const c=cm(na(L1,x,l));return[String(++nP),c.N,c.E,+z.toFixed(3)]},B=(l,k)=>{for(let j=0;j<n;j++){const x=m+(j-(n-1)/2)*(d+.35),f=f0-(k?.16:0),a=pn(x,l,f+(k?0:so)),b=pn(x,l,f+d);P.push([a[0],'f',a[1],a[2],a[3],k,j,0,d,0],[b[0],'t',b[1],b[2],b[3],k,j,0,d,0])}},v=(l,t,k)=>{const c=pn(m+.4,l,zr-Math.abs(l)*.02);return[c[0],t,c[1],c[2],c[3],k]};
    B(-8,0);const V=[v(-3.6,'B',0),v(0,'E',-1),v(3.6,'B',1)];B(8,1);rkL[`${op}|BU-${p3(i)}`]={P,v:V,a:0,mc:null,az:null,o:'p',g}};
  mede(E2,1,410,1,1,0);mede(E2,2,1180,1.2,2,0,.36);mede(E2,3,1890,2,1,1);mede(E1,4,3260,.8,1,0);s1.rk={A:[{n:'bueiros_demonstrativo.jxl',em:N-3*H,np:nP-40,k:'',b:[]}],L:rkL,X:[]};s1.rb={rod:'MT-000',tre:'Trecho demonstrativo'};
  const pq=cm(pt),it=(s,op,id,x,p,t,tp)=>{const q=cm(p);reg(s,op,'item',id,{id,modo:'',E:q.E,N:q.N,la:q.la,lo:q.lo,z:350,acc:4,pc:'',obs:'',t,fotos:[ft(tp,p,t)],...x},t+2*M)};
  it(s1,E2,'PO-001',{cat:'po',tipo:'Ponte de madeira',ext:'12',est:'Regular',txt:'Ponte de madeira · 12 m',bs:'BS-01',obs:'Guarda-corpo solto.'},pq,N-27.2*H,'po');
  it(s1,E1,'IT-001',{cat:'ou',tipo:'',desc:'Poço ao lado da faixa',txt:'Poço ao lado da faixa',bs:'BS-02'},na(L1,3600,32),N-3.8*H,'ou');
  reg(s1,E2,'item','BS-01',{id:'BS-01',cat:'cad',tp:'cb',mar:'M-01',h0:'1,537',h1:'1,538',tipo:'Altura do bastão',us:['bu','po','bat'],cf:[{n:'M-02',q:'c'}],st:'ok',ini:N-29*H,fim:N-25*H,obs:'',txt:'Base no M-01',fotos:[]},N-25*H);
  reg(s1,E1,'item','BS-02',{id:'BS-02',cat:'cad',tp:'cb',mar:'M-04',h0:'1,520',h1:'',tipo:'Altura do bastão',us:['mar','bu'],cf:[{n:'M-05',q:'c'}],st:'ab',ini:N-5*H,fim:0,obs:'',txt:'Base no M-04',fotos:[]},N-5*H);

  /* 2. estrada em execução: locação de eixo com projeto anexado */
  const s2=S(2,'Estrada Vicinal Exemplo','ex','and',['loc','mar','bu'],[E2],-5,6),L2=curva(-55.795,-12.655,24,.0009,-.0004,.0018,5);s2.mods.tra=[L2];
  for(let i=0;i<4;i++){const p=mar(s2,'M-'+p2(i+1),na(L2,15+i*700,i%2?-15:15));okMar(s2,E2,'M-'+p2(i+1),p,N-4*D+i*80*M,45,i%3)}s2.mods.mar=4;
  for(let i=0;i<30;i++){const c=cm(na(L2,20+i*80));s2.pts.push({n:'E-'+p2(i+1),E:c.E,N:c.N,z:+(346.2+Math.sin(i/4)*2.4+i*.05).toFixed(3),loc:false});if(i<18)reg(s2,E2,'loc','E-'+p2(i+1),{loc:true},N-(i<12?30*H:3*H)+i*4*M)}s2.mods.pts=30;
  s2.mods.arq=[{n:'eixo_demonstrativo.dxf',d:'demo-a',t:412000,em:N-5*D},{n:'projeto_demonstrativo.pdf',d:'demo-b',t:1860000,em:N-5*D}];
  bu(s2,E2,1,760,'Bueiro tubular','Simples','0,80','Concreto','as1','','','Seco','',N-2*D);bu(s2,E2,2,1500,'Bueiro tubular','Simples','1,00','PEAD','','','','Seco','',N-2*D+H);
  reg(s2,E2,'item','BS-01',{id:'BS-01',cat:'cad',tp:'cb',mar:'M-02',h0:'1,611',h1:'1,611',tipo:'Altura do bastão',us:['loc','bu'],cf:[{n:'M-03',q:'c'}],st:'ok',ini:N-2*D-H,fim:N-2*D+5*H,obs:'',txt:'Base no M-02',fotos:[]},N-2*D+5*H);

  /* 3. fazenda: marcos nas divisas e cercas */
  const s3=S(3,'Fazenda Exemplo','ru','and',['mar','ce'],[E3],-4,20),G=[[-55.985,-12.690],[-55.968,-12.686],[-55.952,-12.694],[-55.948,-12.709],[-55.957,-12.721],[-55.973,-12.724],[-55.986,-12.716],[-55.990,-12.702]];
  G.forEach(([lo,la],i)=>{const p=mar(s3,'M-'+p2(i+1),{lo,la});if(i<3)okMar(s3,E3,'M-'+p2(i+1),p,N-30*H+i*95*M,60,i,{px:'ce'})});s3.mods.mar=8;
  it(s3,E3,'CE-001',{cat:'ce',tipo:'Arame farpado',fios:'5 fios',est:'Bom',txt:'Arame farpado · 5 fios',bs:'foto'},{lo:-55.976,la:-12.688},N-26*H,'ce');it(s3,E3,'CE-002',{cat:'ce',tipo:'Arame liso',fios:'4 fios',est:'Regular',txt:'Arame liso · 4 fios',bs:'foto'},{lo:-55.960,la:-12.690},N-24*H,'ce');

  /* 4. loteamento planejado: ainda sem equipe */
  const s4=S(4,'Loteamento Exemplo','ur','pla',['mar','loc'],[],3,25);for(let i=0;i<4;i++)mar(s4,'M-'+p2(i+1),{lo:-55.930+(i%2)*.0032,la:-12.520-(i>>1)*.0026});s4.mods.mar=4;
  for(let i=0;i<16;i++){const c=cm({lo:-55.9297+(i%4)*.0009,la:-12.5204-(i>>2)*.0006});s4.pts.push({n:'L-'+p2(i+1),E:c.E,N:c.N,z:+(362+i*.08).toFixed(3),loc:false})}s4.mods.pts=16;

  /* 5. ponte concluída */
  const s5=S(5,'Ponte Exemplo','ob','con',['bat','loc'],[E1],-34,-14),pz={lo:-55.842,la:-12.622};
  s5.mods.bat=[{i:'bp1',n:'Ponte 1',p:[pz.lo,pz.la]},...[-1,1].map((k,i)=>({i:'bp'+(i+2),n:'S-0'+(i+1),g:[[pz.lo-.0004,pz.la+k*.0005],[pz.lo+.0004,pz.la+k*.0005]]}))];s5.mods.bat.forEach((b,i)=>reg(s5,E1,'item',b.i,{cat:'bat',tp:'vl',n:b.n,st:'ok',fim:N-20*D+i*50*M,txt:b.n+': batimetria concluída',fotos:[]},N-20*D+i*50*M));
  for(let i=0;i<8;i++){const c=cm({lo:pz.lo+(i%4-1.5)*.00005,la:pz.la+(i>3?.0001:-.0001)});s5.pts.push({n:'P-'+p2(i+1),E:c.E,N:c.N,z:+(331+i*.02).toFixed(3),loc:false});reg(s5,E1,'loc','P-'+p2(i+1),{loc:true},N-19*D+i*6*M)}s5.mods.pts=8;

  state.ops=[];state.svcs=[s5,s4,s3,s2,s1];T.servicos=copia(LINHAS.servicos());state.svcs=[];Object.assign(state,{pg:'painel',svc:null,tab:'resumo'});
  const eq=(id,nome,cor,st,visto,campo)=>({id,nome,st,doc:{tel:`(66) 90000-000${cor+1}`,mail:'',cor},visto:visto?iso(visto):null,campo});
  T.operadores=[eq(E1,'Equipe 1',0,'ativo',N-40e3,{dev:'Android',svc:'sv1',act:'Rastreando M-07'}),eq(E2,'Equipe 2',1,'ativo',N-3*M,{dev:'Android',svc:'sv1',act:'M-06: conferir a altura'}),eq(E3,'Equipe 3',2,'ativo',N-2.4*H,{dev:'iPhone',svc:'sv3',act:'Sem sinal na fazenda'}),eq(E4,'Equipe 4',3,'pend',0,null)];
  T.painel=[{empresa_id:'demo',cfg:{docs:[{n:'Seguro do drone (RETA)',v:iso(N+18*D).slice(0,10)}]},feed:[ev(N-20*H,null,'sv1','V-003 enviado para refazer','drone'),ev(N-2*D,null,'sv4','Serviço criado · pasta '+Y+' › '+s4.pasta,'fold'),ev(N-14*D,null,'sv5','Serviço concluído pelo escritório','clip')]}];
  T.servicos.forEach(s=>{if(s.st!=='pla')NV.pastas[s.id]=['demo','demo']});
  /* ---------- a equipe trabalhando enquanto a pessoa olha ---------- */
  const doc=(s,t,c)=>T.campo.find(x=>x.servico_id===s&&x.tipo===t&&x.chave===c),fim=(s,c,dif,min)=>{const x=doc(s,'mar',c),d=x?.doc;if(d)Object.assign(d,{st:'ok',h1:vg(parseFloat(d.h0.replace(',','.'))+dif/1000,3),fim:d.fim||Date.now(),f:{...d.f,ras:ft('ras',P1[+c.slice(2)-1],Date.now()-min*M,0,c)}});return x},loca=n=>()=>{const x={servico_id:'sv2',operador_id:E2,tipo:'loc',chave:'E-'+n,doc:{loc:true}};T.campo.push(x);return x};
  const CENAS=[
    ['sv1',E2,'M-06 concluído',()=>fim('sv1','M-06',1,75)],
    ['sv1',E1,'M-07: tempo concluído, conferir a altura',()=>{const x=doc('sv1','mar','M-07');if(x)Object.assign(x.doc,{st:'fim',fim:Date.now()});return x}],
    ['sv2',E2,'Locação: E-19',loca('19')],
    ['sv1',E1,'M-07 concluído',()=>fim('sv1','M-07',2,60)],
    ['sv2',E2,'Locação: E-20',loca('20')],
    ['sv1',E1,'V-004 concluído',()=>{const f=V[3];if(!f)return null;reg(s1,E1,'item',f.i,{cat:'voo',tp:'vl',n:VOO.nomeV(f),st:'ok',fim:Date.now(),rv:0,txt:VOO.nomeV(f)+' concluído',fotos:[]},Date.now());return T.campo[T.campo.length-1]}],
    ['sv1',E2,'Bueiro BU-006 salvo',()=>{bu(s1,E2,6,5230,'Bueiro tubular','Duplo','1,00','Concreto','','ve','','Seco','',Date.now()-6*M);return T.campo[T.campo.length-1]}],
    ['sv1',E1,'Rastreando M-08',()=>{reg(s1,E1,'mar','M-08',{st:'ras',h0:'1,602',tipo:'Altura do bastão',eqn:'Receptor GNSS exemplo',ser:'0002',ini:Date.now(),fim:0,dur:60,px:'ce',f:{marco:ft('mar',P1[7],Date.now()-3*M,0,'M-08')}},Date.now());return T.campo[T.campo.length-1]}]];
  let k=0;setInterval(()=>{if(document.hidden)return;const t=Date.now(),c=CENAS[k],s=c&&T.servicos.find(x=>x.id===c[0]),o=c&&T.operadores.find(x=>x.id===c[1]);
    T.operadores.forEach(x=>{if(x.st==='ativo'&&(x.id===E1||x.id===E2))x.visto=iso(t-(x.id===E2?50e3:5e3))});
    if(c){k++;if(s?.st==='and'&&s.doc.ops.includes(o?.id)&&o.st==='ativo'){const x=c[3]();if(x){x.atualizado=iso(t);o.visto=iso(t);o.campo={...o.campo,svc:s.id,act:c[2]};NV.ultimo=iso(t)}}}K.busca()},14000)}

window.DEMO4D={liga(x){K=x;semeia();K.limpaToast();
  K.A.conn=async()=>{NV.estado='ok';await K.busca();K.R();avisa('Demonstração: no uso real, abre a tela do Google para você autorizar')};
  K.A.logout=()=>{location.href='gerenciador-4d.html'}}};
})();
