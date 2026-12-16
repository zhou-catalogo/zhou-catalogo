/* ZHOU — configurações editáveis do site.
   Contatos: FICTÍCIOS, só para visualizar o layout. Troque quando o cliente enviar os definitivos. */
window.ZHOU_CONFIG = {
  /* Tema inicial do site: "escuro" (fundo grafite, detalhes dourados) ou "claro" (fundo #E5D49A).
     O visitante pode trocar pelo botão de sol/lua; a escolha dele fica salva no aparelho. */
  tema: "escuro",

  contato: {
    email: "contato@exemplo.com",
    whatsappTexto: "+55 (11) 90000-0000",
    whatsappNumero: "5511900000000" // só números, com DDI 55 e DDD
  },

  /* Pisos e revestimentos: linhas da base que viram UM produto com quadradinhos de cor.
     secao = número da seção na base; agruparPor = coluna que separa os grupos (opcional);
     corDe = coluna usada como nome da cor; titulo = nome do produto no site ({grupo} = valor de agruparPor). */
  gruposDeCor: [
    { secao: "2.1.1", titulo: "Piso SPC autoadesivo", corDe: "Material / textura" },
    { secao: "2.1.2", titulo: "Piso SPC de encaixe (click)", corDe: "Material / textura" },
    { secao: "3.1.2", titulo: "Painel PS – acabamentos", corDe: "Textura / cor" },
    { secao: "3.4", agruparPor: "Linha", titulo: "Chapa de mármore UV – {grupo}", corDe: "Textura" },
    { secao: "3.8.3", titulo: "Chapa folheada a ouro (gilded)", corDe: "Nome (PT)" }
  ],

  /* Variações de cor: código do produto que aparece no destaque do topo da página "Máquinas e acessórios".
     As cores de cada produto ficam em dados/cores.js. */
  destaqueCores: "HAI01",

  /* Carrinho: cores que o visitante pode escolher em cada máquina/equipamento.
     Produtos com fotos coloridas (dados/cores.js) usam as cores das fotos.
     porCategoria: número da seção da base → cores. porModelo: código do produto → cores. padrao: todo o resto. */
  /* Filtro "Escolha o modelo": produtos sem código entram na seção do mesmo tipo.
     Quando não existe seção do mesmo tipo, vão para a indicada aqui (tipo → seção). */
  secaoSemCodigo: {
    "Pesos livres": "Barras, puxadores e presilhas",
    "Painel acústico": "Painel de parede PS",
    "Lâmina decorativa e painel cristal de carbono": "Chapa de mármore UV"
  },

  coresCarrinho: {
    padrao: ["champagne", "preta", "vermelha", "branca"],
    /* lista vazia [] = produto sem opção de cor (acessórios) */
    porCategoria: {
      "1.3.5.1": ["champagne", "cromada"],   // barras olímpicas e especiais
      "1.3.5.2": ["champagne", "cromada"],   // barras fixas
      "1.3.5.3": [],                         // puxadores e acessórios de cabo
      "1.3.5.4": [],                         // presilhas
      "1.3.6": [],                           // pesos livres (halteres, anilhas e barras abaixo)
      "1.3.7.7": [],                         // acessórios e peças de pilates
      "1.3.9": []                            // acessórios
    },
    /* pelo começo do nome do produto (vale mais que a categoria) */
    porNome: [
      ["Bola de pilates", ["bege", "bronze", "dourado", "cinza-escuro", "preto"]],
      ["Faixas elásticas", ["bege", "marrom-escuro", "cinza-escuro", "mostarda", "marrom-claro", "preto"]],
      ["Tapete antiderrapante", ["marrom-escuro", "bege", "preto"]],
      ["Halteres", ["preta-dourada", "cromada"]],
      ["Anilha bumper", []],
      ["Anilha", ["preta-dourada", "cromada"]],
      ["Barra", ["champagne", "cromada"]]
    ],
    /* produtos cuja foto já mostra todas as cores (o aviso muda) */
    fotoComTodas: ["Bola de pilates", "Faixas elásticas", "Tapete antiderrapante", "Tapete de yoga PVC"],
    porModelo: { "BW5019": ["preta", "marrom", "marrom-claro"], "BW5018": ["marrom", "marrom-claro"], "HAI48": [], "HAI24A": [], "HAI24B": [] }
  },

  /* Colunas da base que NÃO aparecem no site (uso interno). */
  colunasOcultas: ["Fonte", "Imagem", "Imagem no PDF", "Busca na internet", "Nome original"]
};
