/* Lista de aplicativos da 4D. Usada na página Aplicativos e na Administração.
   Para incluir um aplicativo novo, copie um bloco { ... } e troque os textos.
   status: 'teste' (já dá para usar em teste), 'venda' (à venda) ou 'projeto' (ainda vai ser feito) */
window.CATALOGO=[
{id:'agrimensor',nome:'4D Agrimensor',status:'teste',
 resumo:'Pontos, marcos e levantamento no celular',
 frase:'A equipe de campo registra o serviço pelo celular, sem papel e sem complicação.',
 faz:[['Pontos','Abre no Google Maps, Waze ou Apple Mapas e prepara o arquivo para a coletora.'],
  ['Implantação de marcos','Temporizador por marco, com alarme e o aviso para conferir a altura da antena.'],
  ['Levantamento','Bueiros, galerias, cercas e postes com foto, coordenada e observação.'],
  ['Sem sinal','Continua funcionando, com os dados guardados no celular.']],
 fones:[['assets/app-rastreio.jpg','Marco em rastreio, com contagem regressiva'],['assets/app-pontos.jpg','Lista de pontos com coordenadas e distância']],
 abrir:'campo',botao:'Abrir o 4D Agrimensor',nota:'Android e iPhone, pelo navegador. Entre com o código que o escritório enviou.'},

{id:'gerenciador',nome:'Gerenciador de Campo',status:'teste',
 resumo:'O escritório lança os serviços e acompanha a equipe',
 frase:'O escritório cadastra o serviço, escolhe quem vai a campo e acompanha o que está sendo feito.',
 faz:[['Serviços','Defina marcos e pontos e libere só para quem vai a campo.'],
  ['Equipe','Cada operador ativa o celular com um código enviado pelo WhatsApp.'],
  ['Acompanhamento','Painel com a equipe, o mapa dos serviços e o que já foi feito.'],
  ['Arquivos','Pastas numeradas por ano, serviço e operador, sempre na mesma ordem.']],
 tela:['assets/gerenciador-painel.jpg','Painel do Gerenciador com a equipe, o mapa e a atividade do dia'],
 abrir:'gerenciador',botao:'Entrar no Gerenciador',nota:'Para usar no computador. Entre com o e-mail e a senha liberados pela 4D.'},

{id:'planilha-marcos',nome:'Planilha de Marcos Geodésicos',status:'projeto',
 resumo:'Relatório completo dos marcos em Excel',
 frase:'Você informa os dados e a planilha sai montada, com as fotos de cada marco no lugar certo.',
 entra:['Fotos do marco e do rastreio, direto do 4D Agrimensor','Coordenadas e precisões já processadas','Equipamento, altura da antena e horários'],
 sai:['Planilha em Excel com todos os marcos','Ficha de cada marco com as fotos','Relatório pronto para entregar']},

{id:'memorial',nome:'Relatórios e Memorial Descritivo',status:'projeto',
 resumo:'Documentos do imóvel a partir dos vértices',
 frase:'O texto do memorial e do relatório é montado a partir dos dados do levantamento.',
 entra:['Vértices e coordenadas do levantamento','Confrontantes de cada divisa','Dados do imóvel e do proprietário'],
 sai:['Memorial descritivo com azimutes e distâncias','Quadro de áreas e perímetro','Relatório técnico do serviço']},

{id:'ppp',nome:'Gerador de PPP',status:'projeto',
 resumo:'Do rastreio à coordenada do marco',
 frase:'Organiza os rastreios para o Posicionamento por Ponto Preciso e reúne os resultados de todos os marcos.',
 entra:['Arquivo de rastreio do receptor','Modelo e altura da antena','Nome do marco'],
 sai:['Rastreios conferidos e prontos para processar','Coordenadas e precisões reunidas em uma tabela','Dados prontos para a planilha de marcos']},

{id:'malha-dji',nome:'Malha de voo para DJI',status:'projeto',
 resumo:'Plano de voo do drone a partir da área',
 frase:'Você marca a área e o sistema desenha as linhas de voo para o mapeamento.',
 entra:['Área do serviço em KML ou KMZ','Modelo do drone e altura do voo','Sobreposição das fotos'],
 sai:['Linhas de voo sobre a área','Estimativa de fotos, tempo e baterias','Arquivo da missão para usar no DJI']},

{id:'qgis',nome:'4D para QGIS',status:'projeto',
 resumo:'Os dados de campo direto no mapa',
 frase:'Um complemento que leva o serviço para dentro do QGIS, já organizado em camadas.',
 entra:['Pontos, marcos e levantamento do serviço','Fotos com coordenada'],
 sai:['Camadas separadas e com símbolos prontos','Foto e dados de cada item ao clicar no mapa','Base pronta para montar a planta']}
];
window.STATUS_APP={teste:'Em teste',venda:'Disponível',projeto:'Em projeto'};
