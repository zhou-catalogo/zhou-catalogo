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
    { secao: "2.3.1", titulo: "Piso de borracha amadeirado e liso", corDe: "Material / textura" },
    { secao: "2.3.2", titulo: "Piso de borracha com grânulos coloridos", corDe: "Material / textura" },
    { secao: "2.3.3", titulo: "Piso de borracha multicolorido", corDe: "Material / textura" },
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
      "1.3.5.1": [],                         // barras olímpicas e especiais (cromadas = produtos separados)
      "1.3.5.2": [],                         // barras fixas (cromadas = produtos separados)
      "1.3.5.3": [],                         // puxadores e acessórios de cabo
      "1.3.5.4": [],                         // presilhas
      "1.3.6": [],                           // pesos livres (halteres, anilhas e barras abaixo)
      "1.3.7.7": [],                         // acessórios e peças de pilates
      "1.3.9": []                            // acessórios
    },
    /* pelo começo do nome do produto (vale mais que a categoria) */
    porNome: [
      ["Bola de pilates", ["bege", "bronze", "dourado", "cinza-escuro", "preto"]],
      ["Faixas de alongamento", ["bege", "marrom-escuro", "cinza-escuro", "mostarda", "marrom-claro", "preto"]],
      ["Tapete antiderrapante", ["marrom-escuro", "bege", "preto"]],
      ["Halteres", []],
      ["Anilha bumper", []],
      ["Anilha", []]
    ],
    /* produtos cuja foto já mostra todas as cores (o aviso muda) */
    fotoComTodas: ["Bola de pilates", "Faixas de alongamento", "Tapete antiderrapante"],
    porModelo: { "HAI48": [], "HAI24A": [], "HAI24B": [] }
  },

  /* Versões cromadas como PRODUTOS SEPARADOS (pedido do cliente, 18/12): cada produto daqui ganha um
     produto irmão cromado na galeria, logo depois do original, com a mesma ficha e a foto cromada (dados/cores.js).
     O cromado deixa de ser opção de cor. Chave do produto original → título do produto cromado. */
  cromadosSeparados: {
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.6 Pesos livres|s/ código|Halteres sextavados/dodecagonais emborrachados (pares 10–20 kg na foto)|1": "Halteres sextavados/dodecagonais inteiramente cromados (pares 10–20 kg na foto)",  // halteres sextavados
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.6 Pesos livres|s/ código|Halteres redondos emborrachados com pegada cromada|1": "Halteres redondos inteiramente cromados",  // halteres redondos
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.6 Pesos livres|s/ código|Anilha emborrachada com 2 pegadores (20 kg na foto)|1": "Anilha cromada com 2 pegadores (20 kg na foto)",  // anilha 2 pegadores
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AP15|Barra fixa reta (10–55 kg)|1": "Barra fixa reta inteira cromada (10–55 kg)",  // AP15
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AT280|Barra fixa reta CPU (10–55 kg)|1": "Barra fixa reta CPU inteira cromada (10–55 kg)",  // AT280
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AP16|Barra fixa W (10–55 kg)|1": "Barra fixa W inteira cromada (10–55 kg)",  // AP16
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AT290|Barra fixa W CPU (10–55 kg)|1": "Barra fixa W CPU inteira cromada (10–55 kg)",  // AT290
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AT391|Barra fixa W CPU (10–100 lb)|1": "Barra fixa W CPU inteira cromada (10–100 lb)",  // AT391
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AT4401|Barra fixa reta CPU (10–55 kg)|1": "Barra fixa reta CPU inteira cromada (10–55 kg)",  // AT4401
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AT4402|Barra fixa W CPU (10–55 kg)|1": "Barra fixa W CPU inteira cromada (10–55 kg)",  // AT4402
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ01|Barra fixa CPU|1": "Barra fixa CPU inteira cromada",  // AJ01
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ03|Barra fixa CPU com logo LifeFitness|1": "Barra fixa CPU inteira cromada (reta e W)",  // AJ03
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ10|Barra fixa CPU com logo Technogym|1": "Barra fixa CPU inteira cromada (10–50 kg)",  // AJ10
  },

  /* Produtos que SÓ existem cromados (rodada 2, 18/12: barras lisas/olímpicas só cromadas): o produto passa a usar
     a foto cromada (dados/cores.js) e este título. Chave do produto → título. */
  cromadoUnico: {
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|DB31|Barra W (EZ) 2\"x47\"|1": "Barra W (EZ) 2\"x47\" cromada",  // DB31,
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|DL01|Barra masculina de competição profissional 2,2 m, 2000 lb|1": "Barra masculina de competição profissional 2,2 m, 2000 lb – cromada",  // DL01,
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|DM04 (powerlifting)|Barra de powerlifting de competição 2,2 m, aço de alta liga, 2000 lb|1": "Barra de powerlifting de competição 2,2 m, 2000 lb – cromada",  // DM04,
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|AJ11|Barra suíça (Swiss bar) multipegada|1": "Barra suíça (Swiss bar) multipegada cromada",  // AJ11,
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|SJ08|Barra strongman|1": "Barra strongman cromada",  // SJ08
  },

  /* Produtos repetidos que NÃO aparecem no site (decisão do Matheus, 17/12). Chave = seções|Modelo|Nome (PT)|ocorrência. */
  produtosOcultos: [
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|SRP01PM-1|Reformer de pilates com meia torre|1",  // SRP01PM-1
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.1 Reformers|SRP01PM|Reformer de pilates em nogueira|1",  // SRP01PM (reformer em nogueira)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.4 Chairs|s/ código|Combo chair clássica|2",  // Combo chair clássica (2ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|s/ código|Molas|2",  // Molas (2ª)
    "1. Máquinas e equipamentos>1.2 Cardio>1.2.2 Bicicletas (ergométricas, spinning, air bike)|SCM15|Bike de spinning magnética|1",  // SCM15
    "1. Máquinas e equipamentos>1.2 Cardio>1.2.2 Bicicletas (ergométricas, spinning, air bike)|SCX06|Bike de spinning magnética|2",  // SCX06 (2ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.1 Reformers|SRPF06|Reformer de alumínio (footbar deslizante)|1",  // SRPF06 (1ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.5 Barrels, spine correctors e similares|SRP11-IT|IT ladder barrel|2",  // SRP11-IT (2ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|s/ código|Sitting box (caixa)|3",  // Sitting box (3ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|s/ código|Alça de pé|1",  // Alça de pé (1ª)
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|s/ código|Alça de pé|2"  // Alça de pé (2ª)
  ],

  /* Títulos corrigidos (a tradução original não batia com o produto da foto). Chave → novo título. */
  titulos: {
    "1. Máquinas e equipamentos>1.1 Máquinas por grupo muscular>1.1.1 Peito|HAI21|Voador pequeno (peck deck)|1": "Estação de polias duplas (crossover compacto)",
    "1. Máquinas e equipamentos>1.1 Máquinas por grupo muscular>1.1.1 Peito|HAI24|Voador grande (peck deck)|1": "Crossover grande (polias duplas)",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|DB40|Barra olímpica especial 2\"x72\" (formato a confirmar)|1": "Barra hexagonal (trap bar) 2\"x72\"",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.1 Barras olímpicas, de levantamento e especiais|DB30|Barra olímpica curta 2\"x34\"|1": "Barra aberta de tríceps / hammer 2\"x34\"",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ03|Barra fixa CPU com logo LifeFitness|1": "Barra fixa CPU (reta e W)",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ10|Barra fixa CPU com logo Technogym|1": "Barra fixa CPU (10–50 kg)",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.3 Puxadores e acessórios de cabo|DB11|Pegador em U 28\"|1": "Corda de tríceps dupla 28\"",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.7 Pilates>1.3.7.7 Acessórios, peças e reposição|s/ código|Faixas elásticas (várias resistências)|1": "Faixas de alongamento em tecido",
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.6 Pesos livres|s/ código|Barras olímpicas (pretas)|1": "Barras olímpicas (cromadas)"
  },

  /* Fichas corrigidas (texto da ficha trocado no site). Chave → { coluna: novo texto }. */
  fichas: {
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ01|Barra fixa CPU|1": { "Especificações (conforme ficha)": "Peso: 10/15/20/25/30/35/40/45/50 kg" },
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ03|Barra fixa CPU com logo LifeFitness|1": { "Especificações (conforme ficha)": "Peso: 10/15/20/25/30/35/40/45/50 kg" },
    "1. Máquinas e equipamentos>1.3 Equipamentos (não são máquinas de grupo muscular)>1.3.5 Barras, puxadores e presilhas>1.3.5.2 Barras fixas (peso fixo)|AJ10|Barra fixa CPU com logo Technogym|1": { "Especificações (conforme ficha)": "Peso: 10/15/20/25/30/35/40/45/50 kg" }
  },

  /* Colunas da base que NÃO aparecem no site (uso interno). */
  /* Enquadramento da foto de aplicação na galeria de pisos (id da imagem → posição).
     Ajustado foto a foto: pisos mais para baixo (mostra o chão), rodapés embaixo, sancas em cima. */
  focoAplicacao: { 1148: "50% 75%", 1150: "50% 66%", 1152: "50% 66%", 1154: "50% 66%", 1156: "50% 66%", 1158: "50% 66%", 1160: "50% 66%", 1162: "50% 66%", 1164: "50% 66%", 1166: "50% 66%", 1168: "50% 66%", 1170: "50% 66%", 1172: "50% 65%", 1174: "50% 65%", 1314: "50% 65%", 1316: "50% 65%", 1318: "50% 75%", 1320: "50% 66%", 1322: "50% 68%", 1324: "50% 68%", 1326: "50% 78%", 1328: "50% 65%", 1330: "50% 68%", 1332: "50% 66%", 1334: "50% 66%", 1336: "50% 68%", 1338: "50% 66%", 1340: "50% 66%", 1342: "50% 66%", 1344: "50% 68%", 1346: "50% 66%", 1348: "50% 68%", 1350: "50% 30%", 1352: "50% 65%", 1354: "50% 66%", 1358: "50% 62%", 1360: "50% 22%", 1362: "50% 64%", 1364: "50% 18%", 1366: "50% 18%", 1368: "50% 22%", 1370: "50% 22%", 1372: "50% 20%", 1374: "50% 20%", 1817: "50% 66%", 1819: "50% 66%", 1821: "50% 66%", 1823: "50% 66%", 1825: "50% 66%", 1827: "50% 66%", 1829: "50% 66%", 1831: "50% 66%", 1833: "50% 66%", 1835: "50% 66%", 1837: "50% 66%", 1839: "50% 66%", 1841: "50% 66%", 1843: "50% 66%", 1845: "50% 66%", 1847: "50% 66%", 1849: "50% 66%", 1851: "50% 66%", 1853: "50% 66%", 1855: "50% 66%", 1857: "50% 66%", 1859: "50% 66%", 1861: "50% 66%", 1863: "50% 66%", 1865: "50% 66%", 1867: "50% 88%", 1869: "50% 62%" },

  colunasOcultas: ["Fonte", "Imagem", "Imagem no PDF", "Busca na internet", "Nome original"]
};
