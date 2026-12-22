/* Lista de aplicativos da 4D. Usada na página Aplicativos e na Administração.
   Para incluir um aplicativo novo, copie um bloco { ... } e troque os textos.
   status: 'teste' (já dá para usar em teste), 'venda' (à venda) ou 'projeto' (ainda vai ser feito) */
window.CATALOGO=[
{id:'agrimensor',tipo:'Celular',nome:'4D Agrimensor',status:'teste',
 resumo:'Pontos, marcos e levantamento no celular',
 frase:'A equipe de campo registra o serviço pelo celular, sem papel e sem complicação.',
 faz:[['Pontos','Abre no Google Maps, Waze ou Apple Mapas e prepara o arquivo para a coletora.'],
  ['Implantação de marcos','Temporizador por marco, com alarme e o aviso para conferir a altura da antena.'],
  ['Levantamento','Bueiros, galerias, cercas e postes com foto, coordenada e observação.'],
  ['Sem sinal','Continua funcionando, com os dados guardados no celular.']],
 fones:[['assets/app-rastreio.jpg','Marco em rastreio, com contagem regressiva'],['assets/app-pontos.jpg','Lista de pontos com coordenadas e distância']],
 abrir:'campo',botao:'Abrir o 4D Agrimensor',nota:'Android e iPhone, pelo navegador. Entre com o código que o escritório enviou.'},

{id:'gerenciador',tipo:'Online',nome:'Gerenciador de Campo',status:'teste',
 resumo:'O escritório lança os serviços e acompanha a equipe',
 frase:'O escritório cadastra o serviço, escolhe quem vai a campo e acompanha o que está sendo feito.',
 faz:[['Serviços','Defina marcos e pontos e libere só para quem vai a campo.'],
  ['Equipe','Cada operador ativa o celular com um código enviado pelo WhatsApp.'],
  ['Acompanhamento','Painel com a equipe, o mapa dos serviços e o que já foi feito.'],
  ['Arquivos','Pastas numeradas por ano, serviço e operador, sempre na mesma ordem.']],
 tela:['assets/gerenciador-painel.jpg','Painel do Gerenciador com a equipe, o mapa e a atividade do dia'],
 abrir:'gerenciador',botao:'Entrar no Gerenciador',nota:'Para usar no computador. Entre com o e-mail e a senha liberados pela 4D.'},

{id:'planilha-marcos',tipo:'Planilha Excel',nome:'Planilha de Marcos Geodésicos',status:'projeto',
 resumo:'Relatório completo dos marcos em Excel',
 frase:'Você informa os dados e a planilha sai montada, com as fotos de cada marco no lugar certo.',
 entra:['Fotos do marco e do rastreio, direto do 4D Agrimensor','Coordenadas e precisões já processadas','Equipamento, altura da antena e horários'],
 sai:['Planilha em Excel com todos os marcos','Ficha de cada marco com as fotos','Relatório pronto para entregar']},

{id:'memorial',tipo:'Online',nome:'Relatórios e Memorial Descritivo',status:'projeto',
 resumo:'Documentos do imóvel a partir dos vértices',
 frase:'O texto do memorial e do relatório é montado a partir dos dados do levantamento.',
 entra:['Vértices e coordenadas do levantamento','Confrontantes de cada divisa','Dados do imóvel e do proprietário'],
 sai:['Memorial descritivo com azimutes e distâncias','Quadro de áreas e perímetro','Relatório técnico do serviço']},

{id:'ppp',tipo:'Online',nome:'Gerador de PPP',status:'projeto',
 resumo:'Do rastreio à coordenada do marco',
 frase:'Organiza os rastreios para o Posicionamento por Ponto Preciso e reúne os resultados de todos os marcos.',
 entra:['Arquivo de rastreio do receptor','Modelo e altura da antena','Nome do marco'],
 sai:['Rastreios conferidos e prontos para processar','Coordenadas e precisões reunidas em uma tabela','Dados prontos para a planilha de marcos']},

{id:'malha-dji',tipo:'Online',nome:'Malha de voo para DJI',status:'projeto',
 resumo:'Plano de voo do drone a partir da área',
 frase:'Você marca a área e o sistema desenha as linhas de voo para o mapeamento.',
 entra:['Área do serviço em KML ou KMZ','Modelo do drone e altura do voo','Sobreposição das fotos'],
 sai:['Linhas de voo sobre a área','Estimativa de fotos, tempo e baterias','Arquivo da missão para usar no DJI']},

{id:'qgis',tipo:'Plugin QGIS',nome:'4D para QGIS',status:'projeto',
 resumo:'Os dados de campo direto no mapa',
 frase:'Um complemento que leva o serviço para dentro do QGIS, já organizado em camadas.',
 entra:['Pontos, marcos e levantamento do serviço','Fotos com coordenada'],
 sai:['Camadas separadas e com símbolos prontos','Foto e dados de cada item ao clicar no mapa','Base pronta para montar a planta']},

{id:'altitude',tipo:'Online',nome:'Pontos com altitude corrigida',status:'projeto',
 resumo:'Lista para a coletora com a correção do geoide',
 frase:'Converte a altitude medida pelo GNSS com o modelo oficial do IBGE e gera os pontos prontos para o campo.',
 entra:['Coordenadas e altitudes dos pontos','Modelo de conversão de altitudes do IBGE','Formato da sua coletora'],
 sai:['Lista de pontos com a altitude corrigida','Arquivo para a coletora em CSV ou TXT','KML para abrir no mapa']},

{id:'gnss',tipo:'Download',nome:'Configurações GNSS e geoide',status:'projeto',
 resumo:'Arquivos prontos para receptor e coletora',
 frase:'Configurações e modelos de geoide para carregar no equipamento e começar o serviço sem perder tempo.',
 entra:['Marca e modelo do receptor','Programa da coletora','Região do trabalho'],
 sai:['Arquivo de geoide no formato do equipamento','Perfil de configuração para RTK e NTRIP','Passo a passo de instalação']},

{id:'civil3d',tipo:'Plugin Civil 3D',nome:'4D para Civil 3D',status:'projeto',
 resumo:'Do levantamento ao desenho com menos cliques',
 frase:'Ferramentas para levar os pontos do campo ao Civil 3D já organizados por código e camada.',
 entra:['Pontos do levantamento com código','Modelo de desenho da empresa'],
 sai:['Pontos em camadas e estilos prontos','Quadros de coordenadas, azimutes e distâncias','Desenho organizado para a planta']}
];
window.STATUS_APP={teste:'Em teste',venda:'Disponível',projeto:'Em projeto'};

/* Logo de cada aplicativo: [cor de fundo, desenho em 48 × 48] */
window.LOGO_APP={
 agrimensor:['#e0641a','<path class="f" d="M24 42S11.500 29.500 11.500 19.500a12.500 12.500 0 0 1 25 0C36.500 29.500 24 42 24 42Z"/><path class="v" stroke="none" d="M24 11.500l7.600 13H16.400Z"/><circle class="f" cx="24" cy="20.600" r="1.900"/>'],
 gerenciador:['#1d4668','<rect x="7" y="10" width="34" height="28" rx="4"/><path d="M7 17.500h34M17 17.500V38"/><path class="o" d="M22 32l5-6 4 3.500 5.500-7"/><path d="M11 23h2M11 28h2M11 33h2"/>'],
 'planilha-marcos':['#1c6b46','<rect x="8" y="9" width="32" height="30" rx="3"/><path d="M8 17h32M8 24.500h13M8 32h13M21 17v22"/><path class="of" d="M30.500 21l6.500 11.500H24Z"/><path d="M30.500 32.500V36"/>'],
 memorial:['#6b3f78','<path d="M12 6h17l8 8v28H12Z"/><path d="M29 6v8h8"/><path class="o" d="M18 21l8-2 5 5-3 7-9 0Z"/><path d="M18 36.500h13"/>'],
 ppp:['#3b3f8c','<rect x="20" y="8" width="8" height="8" rx="1.500" transform="rotate(45 24 12)"/><path d="M17.500 5.500l-6 6 4 4 M32 20l-4-4 6-6 4 4Z" /><path class="o" d="M18 25a8.500 8.500 0 0 0 12 0M14 29.500a14.500 14.500 0 0 0 20 0"/><path class="f" d="M24 34l5 8.500H19Z"/>'],
 'malha-dji':['#3a3f47','<path class="o" d="M8 40V27h7v13h7V27h7v13h7V27"/><path d="M19 13h10M24 13v5"/><rect class="f" x="20" y="11" width="8" height="6" rx="2"/><circle cx="13.500" cy="10.500" r="4.500"/><circle cx="34.500" cy="10.500" r="4.500"/>'],
 qgis:['#4a7a24','<path class="v" d="M24 28l16 7-16 7-16-7Z"/><path class="v" d="M24 18.500l16 7-16 7-16-7Z"/><path class="f" d="M24 8l16 7-16 7-16-7Z"/><circle fill="#4a7a24" stroke="none" cx="24" cy="15" r="2.400"/>'],
 altitude:['#0f6d78','<path d="M6 21c6-9 11-9 17-3s12 6 19-4"/><path class="o" d="M6 37c8-4 14 2 20 0s10-4 16-1" stroke-dasharray="4 4"/><path d="M24 23v10M20.500 29.500L24 33l3.500-3.500M20.500 26.500L24 23l3.500 3.500"/>'],
 gnss:['#8a6410','<path class="f" d="M13 21c0-5 4.500-8 11-8s11 3 11 8Z"/><path d="M12 24.500h24M24 25v17M24 31l-7 11M24 31l7 11"/><path class="o" d="M15.500 9a12 12 0 0 1 17 0"/>'],
 civil3d:['#9a3324','<path d="M7 38h34M7 38V10"/><path class="o" d="M7 32c7 0 8-14 16-14s8 9 18 4"/><path d="M15 34v4M23 34v4M31 34v4M39 34v4"/><path d="M12 14h12" stroke-dasharray="4 3.500"/>']};
window.logoApp=id=>{const l=window.LOGO_APP[id];return l?`<span class="ic" style="--c:${l[0]}" aria-hidden="true"><svg viewBox="0 0 48 48">${l[1]}</svg></span>`:''};
