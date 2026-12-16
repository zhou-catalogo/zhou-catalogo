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

  /* Colunas da base que NÃO aparecem no site (uso interno). */
  colunasOcultas: ["Fonte", "Imagem", "Imagem no PDF", "Busca na internet", "Nome original"]
};
