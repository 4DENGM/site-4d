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

{id:'planilha-marcos',tipo:'Online',nome:'Planilha de Marcos Geodésicos',status:'teste',livre:true,
 resumo:'Do resultado do IBGE-PPP ao Excel pronto',
 frase:'Coloque os ZIPs do IBGE-PPP, sem abrir, e baixe a planilha com todos os marcos.',
 faz:[['Vários marcos de uma vez','Lê coordenadas, precisões e altitudes de cada ZIP e monta uma tabela só, em ordem.'],
  ['Altitude normal','Usa a malha hgeoHNOR2025 do IBGE, também nos marcos que vêm de um CSV.'],
  ['KML e texto do relatório','Baixa os marcos para o Google Earth e deixa o texto do relatório preenchido, para você conferir.'],
  ['Conferência antes de baixar','Avisa nome repetido, fuso diferente e resultado feito com geoide antigo.'],
  ['Nada fica no site','Os arquivos são lidos no seu aparelho e o Excel é salvo nele.']],
 abrir:'planilha',botao:'Abrir o gerador',nota:'Funciona no computador e no celular, pelo navegador. Não precisa de cadastro.'},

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

/* Logo de cada aplicativo: imagem pronta ou [cor de fundo, desenho em 48 × 48] */
window.LOGO_APP={
 agrimensor:'assets/app-agrimensor.webp',
 gerenciador:'assets/app-gerenciador.webp',
 'planilha-marcos':'assets/app-planilha-marcos.webp',
 'memorial':'assets/app-memorial.webp',
 'ppp':'assets/app-ppp.webp',
 'malha-dji':'assets/app-malha-dji.webp',
 'qgis':'assets/app-qgis.webp',
 'altitude':'assets/app-altitude.webp',
 'gnss':'assets/app-gnss.webp',
 'civil3d':'assets/app-civil3d.webp'};
window.logoApp=id=>{const l=window.LOGO_APP[id];if(typeof l==='string')return`<span class="ic${l.endsWith('.webp')?' cor':''}" style="--c:#0c0d0f" aria-hidden="true"><img src="${l}" width="256" height="256" alt=""></span>`;return l?`<span class="ic" style="--c:${l[0]}" aria-hidden="true"><svg viewBox="0 0 48 48">${l[1]}</svg></span>`:''};
