'use strict';

/*
  Cantina Jovens e Adolescentes — painel sem login.

  Com o Firebase configurado, contas, lançamentos e cardápio são sincronizados
  em tempo real entre todos os dispositivos. Sem configuração, o site continua
  funcionando com localStorage neste navegador.
*/

const CHAVES = {
  semeado: 'cantina2.semeado',
  backupFeito: 'cantina2.backupFeito',
  contasAntigas: 'cantina2.contas.antigas',
  cardapio: 'cantina2.cardapio',
  cardapioCustom: 'cantina2.cardapio.custom',
  cardapioEditados: 'cantina2.cardapio.editados',
  cardapioExcluidos: 'cantina2.cardapio.excluidos',
  cardapioEstoque: 'cantina2.cardapio.estoque',
  contas: 'cantina2.contas',
  carrinho: 'cantina2.carrinho',
  tema: 'cantina2.tema'
};

// Cardápio inicial. Os itens extras dão suporte às contas antigas.
const CARDAPIO_PADRAO = [
  { id: 'prod-1', nome: 'Amendoim', descricao: 'Pacotinho de amendoim — R$ 2,50', preco: 2.5, categoria: 'Salgados', emoji: '🥜', estoque: 50 },
  { id: 'prod-2', nome: 'Paçoquinha com chocolate', descricao: 'R$ 1,50', preco: 1.5, categoria: 'Doces', emoji: '🍫', estoque: 50 },
  { id: 'prod-3', nome: 'Paçoquinha sem chocolate', descricao: 'R$ 1,00', preco: 1, categoria: 'Doces', emoji: '🍬', estoque: 50 },
  { id: 'prod-4', nome: 'Bala banana', descricao: 'R$ 0,75', preco: 0.75, categoria: 'Doces', emoji: '🍌', estoque: 50 },
  { id: 'prod-5', nome: 'Paçoquinha 0call', descricao: 'R$ 1,50', preco: 1.5, categoria: 'Doces', emoji: '🍪', estoque: 50 },
  { id: 'prod-6', nome: 'Biz', descricao: '3 por R$ 1,00', preco: 1, categoria: 'Doces', emoji: '🍫', estoque: 50 },
  { id: 'prod-7', nome: 'Pingo de leite pequeno', descricao: 'R$ 1,00', preco: 1, categoria: 'Doces', emoji: '🥛', estoque: 50 },
  { id: 'prod-8', nome: 'Doce de leite xupxup', descricao: 'R$ 2,50', preco: 2.5, categoria: 'Doces', emoji: '🍮', estoque: 50 },
  { id: 'prod-9', nome: 'Sorvete milho verde e chocolate', descricao: 'R$ 5,00', preco: 5, categoria: 'Sorvetes', emoji: '🍦', estoque: 50 },
  { id: 'prod-10', nome: 'Sorvete de frutas — Brasileirinho', descricao: 'R$ 3,00 cada — leve 2 sorvetes de frutas por R$ 5,00', preco: 3, categoria: 'Sorvetes', emoji: '🍧', estoque: 50, promo: { qtd: 2, preco: 5, grupo: 'sorvete-frutas' } },
  { id: 'prod-17', nome: 'Sorvete de frutas — Mini saia', descricao: 'R$ 3,00 cada — leve 2 sorvetes de frutas por R$ 5,00', preco: 3, categoria: 'Sorvetes', emoji: '🍨', estoque: 50, promo: { qtd: 2, preco: 5, grupo: 'sorvete-frutas' } },
  { id: 'prod-11', nome: 'Amendoim alho', descricao: 'Pacotinho de amendoim com alho', preco: 2.5, categoria: 'Salgados', emoji: '🧄', estoque: 50 },
  { id: 'prod-12', nome: 'Caixa de Bis', descricao: 'Caixa com vários biscoitos — R$ 8,00', preco: 8, categoria: 'Doces', emoji: '📦', estoque: 50 },
  { id: 'prod-16', nome: 'Sorvete milho pequeno', descricao: 'Milho verde pequeno', preco: 5, categoria: 'Sorvetes', emoji: '🌽', estoque: 50 }
];

// Lista usada para a migração inicial. Cada conta mantém o histórico dos
// produtos que pegou, com quantidade, preço e situação de pagamento.
const CONTAS_MIGRADAS = [
  {
    nome: "Ana Paula",
    itens: [
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Uva", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "Audrey",
    itens: [
      { nome: "Amendoim alho", quantidade: 5, preco: 2.5, pago: false },
      { nome: "Caixa de Bis", quantidade: 1, preco: 8, pago: false },
      { nome: "Paçoquinha sem chocolate", quantidade: 3, preco: 1.5, pago: false },
      { nome: "Paçoquinha sem chocolate", quantidade: 3, preco: 1, pago: false },
      { nome: "Pingo de leite pequeno", quantidade: 1, preco: 1, pago: false },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 2, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Mini saia", quantidade: 2, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Mini saia", quantidade: 1, preco: 3, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false },
      { nome: "Amendoim alho", quantidade: 6, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 2, preco: 2.5, pago: false }
    ]
  },
  {
    nome: "Dalton",
    itens: [
      { nome: "Sorvete de frutas — Mini saia", quantidade: 1, preco: 3, pago: true }
    ]
  },
  {
    nome: "Dilva",
    itens: [
      { nome: "Bala banana", quantidade: 15, preco: 0.75, pago: true }
    ]
  },
  {
    nome: "Ednilson",
    itens: [
      { nome: "Caçulinha zero", quantidade: 1, preco: 1.5, pago: false }
    ]
  },
  {
    nome: "Elvin",
    itens: [
      { nome: "Picolé maracujá", quantidade: 1, preco: 4, pago: false }
    ]
  },
  {
    nome: "Filha do Mauro",
    itens: [
      { nome: "Pizza grande Q/P", quantidade: 1, preco: 35, pago: true }
    ]
  },
  {
    nome: "Jejeco",
    itens: [
      { nome: "Amendoim alho", quantidade: 2, preco: 2.5, pago: true },
      { nome: "Paçoquinha com chocolate", quantidade: 2, preco: 1.5, pago: true },
      { nome: "Pingo de leite pequeno", quantidade: 2, preco: 1, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: true }
    ]
  },
  {
    nome: "Juan",
    itens: [
      { nome: "Amendoim alho", quantidade: 2, preco: 2.5, pago: true },
      { nome: "Picolé maracujá", quantidade: 1, preco: 4, pago: true }
    ]
  },
  {
    nome: "Luigi",
    itens: [
      { nome: "Pingo de leite pequeno", quantidade: 3, preco: 1, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "Marcelo",
    itens: [
      { nome: "3 sorvetes mini (cada sabor)", quantidade: 1, preco: 8, pago: true },
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: true },
      { nome: "Pizza grande Q/P", quantidade: 1, preco: 58, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 5, preco: 5, pago: true },
      { nome: "Paçoquinha com chocolate", quantidade: 1, preco: 1.5, pago: false },
      { nome: "Pacotinho de massinha frita", quantidade: 3, preco: 5, pago: false },
      { nome: "Sonho de valsa", quantidade: 3, preco: 2, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 2, preco: 5, pago: false }
    ]
  },
  {
    nome: "Mychele",
    itens: [
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: true },
      { nome: "Picolé maracujá", quantidade: 1, preco: 4, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: true },
      { nome: "Sorvete milho verde e chocolate", quantidade: 1, preco: 5, pago: true }
    ]
  },
  {
    nome: "Pastor",
    itens: [
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: true },
      { nome: "Amendoim alho", quantidade: 5, preco: 2.5, pago: true },
      { nome: "Doce de leite xupxup", quantidade: 2, preco: 2.5, pago: true },
      { nome: "Paçoquinha com chocolate", quantidade: 1, preco: 1.5, pago: true },
      { nome: "Pizza grande Q/P", quantidade: 1, preco: 30, pago: true },
      { nome: "Amendoim alho", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Paçoquinha com chocolate", quantidade: 1, preco: 1.5, pago: false }
    ]
  },
  {
    nome: "Paulinho",
    itens: [
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: true },
      { nome: "Amendoim alho", quantidade: 4, preco: 2.5, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 4, preco: 1, pago: true },
      { nome: "Pizza Q/P", quantidade: 1, preco: 30, pago: true },
      { nome: "Sorvete milho verde e chocolate", quantidade: 1, preco: 5, pago: true },
      { nome: "Picolé chocolate", quantidade: 1, preco: 4, pago: false },
      { nome: "Sorvete de frutas — Mini saia", quantidade: 1, preco: 3, pago: false }
    ]
  },
  {
    nome: "Phayga",
    itens: [
      { nome: "Picolé de limão", quantidade: 1, preco: 4, pago: false }
    ]
  },
  {
    nome: "Priscila",
    itens: [
      { nome: "Paçoquinha com chocolate", quantidade: 2, preco: 1.5, pago: true },
      { nome: "Pingo de leite pequeno", quantidade: 3, preco: 1, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Mini saia", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "Seu Luiz",
    itens: [
      { nome: "Caixa de Bis", quantidade: 1, preco: 8, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 7, preco: 1, pago: true }
    ]
  },
  {
    nome: "Silvane",
    itens: [
      { nome: "Amendoim alho", quantidade: 3, preco: 2.5, pago: false },
      { nome: "Paçoquinha sem chocolate", quantidade: 2, preco: 1, pago: false },
      { nome: "Pastel", quantidade: 14, preco: 10, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "tia Marilia",
    itens: [
      { nome: "Paçoquinha com chocolate", quantidade: 4, preco: 1.5, pago: true },
      { nome: "Pingo de leite pequeno", quantidade: 14, preco: 1, pago: true }
    ]
  },
  {
    nome: "tia Solange",
    itens: [
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 2, preco: 1, pago: true },
      { nome: "Sonho de valsa", quantidade: 5, preco: 2, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 2, preco: 5, pago: true }
    ]
  },
  {
    nome: "Tia Sueli",
    itens: [
      { nome: "Paçoquinha sem chocolate", quantidade: 4, preco: 1.5, pago: true },
      { nome: "Picolé maracujá", quantidade: 2, preco: 4, pago: true },
      { nome: "Pizza grande Q/P", quantidade: 1, preco: 30, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 2.5, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 3, pago: true },
      { nome: "Sorvete de frutas — Mini saia", quantidade: 1, preco: 2.5, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 3, preco: 5, pago: true },
      { nome: "Sorvete milho verde e chocolate", quantidade: 1, preco: 5, pago: true },
      { nome: "Pacotinho de massinha frita", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "Tia Zéila",
    itens: [
      { nome: "Amendoim", quantidade: 1, preco: 6, pago: false },
      { nome: "Doce de leite xupxup", quantidade: 2, preco: 2.5, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 3, pago: false },
      { nome: "Picolé de uva", quantidade: 1, preco: 4, pago: false }
    ]
  },
  {
    nome: "Tio Altair",
    itens: [
      { nome: "Amendoim alho", quantidade: 2, preco: 2.5, pago: false },
      { nome: "Doce de leite xupxup", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Mini trento", quantidade: 4, preco: 1.5, pago: false },
      { nome: "Paçoquinha com chocolate", quantidade: 1, preco: 1.5, pago: false },
      { nome: "Paçoquinha sem chocolate", quantidade: 1, preco: 1, pago: false },
      { nome: "Pingo de leite pequeno", quantidade: 10, preco: 1, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false },
      { nome: "Picolé chocolate", quantidade: 1, preco: 4, pago: false },
      { nome: "Pingo de leite pequeno", quantidade: 10, preco: 1, pago: false },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: false }
    ]
  },
  {
    nome: "Tio Anderson",
    itens: [
      { nome: "2 pizzas Frango e Catupiry + milho pequeno", quantidade: 1, preco: 36, pago: true },
      { nome: "Doce de leite xupxup", quantidade: 1, preco: 2.5, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 1, preco: 1.5, pago: true },
      { nome: "Saldo da semana passada", quantidade: 1, preco: 4, pago: true }
    ]
  },
  {
    nome: "Tio Phe",
    itens: [
      { nome: "2 pizzas grandes Q/P e milho", quantidade: 1, preco: 40, pago: true },
      { nome: "Amendoim alho", quantidade: 1, preco: 2.5, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 5, preco: 1, pago: true },
      { nome: "Pastel", quantidade: 9, preco: 10, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 3, pago: false }
    ]
  },
  {
    nome: "Vó Marli",
    itens: [
      { nome: "Amendoim alho", quantidade: 2, preco: 2.5, pago: true },
      { nome: "Paçoquinha sem chocolate", quantidade: 10, preco: 1, pago: true },
      { nome: "Picolé maracujá", quantidade: 1, preco: 4, pago: true },
      { nome: "Pingo de leite pequeno", quantidade: 6, preco: 1, pago: true },
      { nome: "Sonho de valsa", quantidade: 6, preco: 2, pago: true },
      { nome: "Sorvete milho pequeno", quantidade: 1, preco: 5, pago: true },
      { nome: "Sorvete de frutas — Brasileirinho", quantidade: 1, preco: 2.5, pago: false },
      { nome: "Sorvete de frutas — Limão", quantidade: 1, preco: 2.5, pago: false }
    ]
  },
  {
    nome: "Yuri",
    itens: [
      { nome: "Paçoquinha com chocolate", quantidade: 2, preco: 1.5, pago: false },
      { nome: "Picolé maracujá", quantidade: 2, preco: 4, pago: false }
    ]
  }
];

const TOTAL_MIGRADO = 1064.25;
const CONFIG_FIREBASE = Object.assign({}, window.CANTINA_FIREBASE_CONFIG || {});
const NUVEM_CONFIGURADA = Boolean(window.firebase && CONFIG_FIREBASE.apiKey && CONFIG_FIREBASE.projectId);

const $ = (seletor) => document.querySelector(seletor);

const el = {
  contador: $('#contador-carrinho'),
  botaoTema: $('#alternar-tema'),
  abrirCarrinho: $('#abrir-carrinho'),
  fecharCarrinho: $('#fechar-carrinho'),
  carrinho: $('#carrinho'),
  fundo: $('#fundo-carrinho'),
  filtros: $('#filtros'),
  grade: $('#grade-cardapio'),
  itensCarrinho: $('#itens-carrinho'),
  total: $('#total-carrinho'),
  formPedido: $('#form-pedido'),
  nome: $('#nome-cliente'),
  listaNomes: $('#lista-nomes'),
  btnFinalizar: $('#btn-finalizar'),
  filtrosContas: $('#filtros-contas'),
  listaContas: $('#lista-contas'),
  resumoContas: $('#resumo-contas'),
  tabelaContasCorpo: $('#tabela-contas-corpo'),
  secaoAdmin: $('#admin'),
  adminConteudo: $('#admin-conteudo'),
  formItem: $('#form-item'),
  itemNome: $('#item-nome'),
  itemDescricao: $('#item-descricao'),
  itemPreco: $('#item-preco'),
  itemEstoque: $('#item-estoque'),
  itemCategoria: $('#item-categoria'),
  itemEmoji: $('#item-emoji'),
  btnSalvarItem: $('#btn-salvar-item'),
  btnCancelarEdicao: $('#btn-cancelar-edicao'),
  listaAdmin: $('#lista-admin'),
  listaHistorico: $('#lista-historico'),
  btnLimpar: $('#btn-limpar'),
  btnExportar: $('#btn-exportar'),
  btnImportar: $('#btn-importar'),
  statusSync: $('#status-sincronizacao'),
  toast: $('#toast')
};

// ---------- Estado ----------
let db = null;
let nuvemIniciada = false;
let statusSincronizacao = NUVEM_CONFIGURADA ? 'conectando' : 'local';
let docsContas = [];
let docsLancamentos = [];
let historicoEventos = [];
let snapshotContasRecebido = false;
let snapshotLancamentosRecebido = false;
let cardapio = ler(CHAVES.cardapio, null);
let contas = ler(CHAVES.contas, null);
let carrinho = ler(CHAVES.carrinho, {});
let tema = ler(CHAVES.tema, 'claro');
let editandoId = null;
let filtroAtual = 'Todos';
let filtroContas = 'todas';
let contaDestaqueId = null;
let timerDestaque = null;
if (!Array.isArray(cardapio)) {
  cardapio = montarCardapioLocal();
  salvar(CHAVES.cardapio, cardapio);
} else {
  cardapio = cardapio.map(normalizarCardapioItem);
}

if (!Array.isArray(contas)) {
  contas = criarContasMigradas('planilha');
  salvar(CHAVES.semeado, true);
} else {
  contas = contas.map((conta) => normalizarConta(conta, conta.id || idConta(conta.nome)));
}

// Antes de a nuvem sobrescrever o localStorage, guarda uma cópia das contas
// que já existiam neste navegador (com os pagamentos antigos). O botão
// "Importar contas antigas deste navegador" usa essa cópia.
if (Array.isArray(contas) && contas.length && !ler(CHAVES.backupFeito, false)) {
  salvar(CHAVES.contasAntigas, contas);
  salvar(CHAVES.backupFeito, true);
}

if (!carrinho || typeof carrinho !== 'object' || Array.isArray(carrinho)) carrinho = {};

// ---------- Funções auxiliares ----------
function ler(chave, valorPadrao) {
  try {
    const dado = localStorage.getItem(chave);
    return dado === null ? valorPadrao : JSON.parse(dado);
  } catch (erro) {
    console.warn('Não foi possível ler os dados salvos:', erro);
    return valorPadrao;
  }
}

function salvar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (erro) {
    console.warn('Não foi possível salvar os dados:', erro);
  }
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (caractere) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[caractere]));
}

function dinheiro(valor) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0);
}

// Agrupa variações de nome: "Tio Phe"/"tio phe", "Tia Sueli"/"Sueli", "Altair"/"Tio Altair".
function normalizarNome(nome) {
  return String(nome || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(tio|tia)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function slug(texto) {
  return String(texto || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function idConta(nome) {
  return normalizarNome(nome).replace(/\s+/g, '-') || 'conta-sem-nome';
}

function idLancamento(contaId, nome, preco) {
  return `${contaId}-${slug(nome) || 'item'}-${Number(preco).toFixed(2).replace('.', '-')}`;
}

function timestampParaNumero(valor) {
  if (!valor) return null;
  if (typeof valor === 'number') return valor;
  if (valor instanceof Date) return valor.getTime();
  if (typeof valor.toDate === 'function') return valor.toDate().getTime();
  if (typeof valor.seconds === 'number') return valor.seconds * 1000;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data.getTime();
}

function carimboServidor() {
  return db ? firebase.firestore.FieldValue.serverTimestamp() : Date.now();
}

function incremento(valor) {
  return db ? firebase.firestore.FieldValue.increment(valor) : valor;
}

let timerToast;
function mostrarMensagem(texto) {
  if (!el.toast) return;
  el.toast.textContent = texto;
  el.toast.classList.add('visivel');
  clearTimeout(timerToast);
  timerToast = setTimeout(() => el.toast.classList.remove('visivel'), 3600);
}

function atualizarStatusSync() {
  if (!el.statusSync) return;
  const estados = {
    local: {
      titulo: 'Modo local',
      texto: 'Configure o Firebase para sincronizar entre dispositivos.'
    },
    conectando: {
      titulo: 'Conectando',
      texto: 'Buscando as contas atualizadas no banco...'
    },
    online: {
      titulo: 'Tempo real',
      texto: 'Contas e cardápio sincronizados entre todos os dispositivos.'
    },
    offline: {
      titulo: 'Sem conexão',
      texto: 'Mostrando os últimos dados salvos. As alterações serão enviadas quando a internet voltar.'
    }
  };
  const estado = estados[statusSincronizacao] || estados.local;
  el.statusSync.dataset.estado = statusSincronizacao;
  el.statusSync.innerHTML = `<strong>${escapar(estado.titulo)}</strong><span>${escapar(estado.texto)}</span>`;
}

// ---------- Normalização dos dados ----------
function normalizarCardapioItem(item) {
  const normalizado = {
    id: String(item.id || 'prod-' + Date.now()),
    nome: String(item.nome || 'Item'),
    descricao: String(item.descricao || ''),
    preco: Number(item.preco) || 0,
    categoria: String(item.categoria || 'Outros'),
    emoji: String(item.emoji || '🍽️'),
    estoque: Math.max(0, Number(item.estoque) || 0)
  };
  if (item.promo && Number(item.promo.qtd) > 0) {
    normalizado.promo = { ...item.promo };
  }
  return normalizado;
}

function normalizarLancamento(dados, id) {
  return {
    id: String(id || dados.id || 'item-' + Date.now()),
    contaId: String(dados.contaId || ''),
    nome: String(dados.nome || 'Item'),
    quantidade: Math.max(1, Number(dados.quantidade) || 1),
    preco: Number(dados.preco) || 0,
    pago: dados.pago === true,
    criadoEm: timestampParaNumero(dados.criadoEm),
    atualizadoEm: timestampParaNumero(dados.atualizadoEm)
  };
}

function totalConta(conta) {
  return (conta.itens || []).reduce((total, item) =>
    total + (Number(item.preco) || 0) * (Number(item.quantidade) || 0), 0);
}

function totalAbertoConta(conta) {
  return (conta.itens || []).filter((item) => !item.pago).reduce((total, item) =>
    total + (Number(item.preco) || 0) * (Number(item.quantidade) || 0), 0);
}

function qtdItensConta(conta) {
  return (conta.itens || []).reduce((soma, item) => soma + (Number(item.quantidade) || 0), 0);
}

function resumoItens(conta) {
  return (conta.itens || []).map((item) =>
    `${Number(item.quantidade)}× ${item.nome}`).join(', ');
}

function statusConta(conta) {
  if (!conta.itens || !conta.itens.length) return 'aberto';
  const pagos = conta.itens.filter((item) => item.pago).length;
  if (pagos === conta.itens.length) return 'pago';
  if (pagos === 0) return 'aberto';
  return 'parcial';
}

function finalizarConta(conta) {
  conta.total = totalConta(conta);
  conta.totalAberto = totalAbertoConta(conta);
  conta.qtdItens = qtdItensConta(conta);
  conta.status = statusConta(conta);
  conta.itensResumo = resumoItens(conta);
  if (!conta.atualizadoEm) conta.atualizadoEm = Date.now();
  return conta;
}

function normalizarConta(dados, id) {
  const conta = {
    id: String(id || dados.id || idConta(dados.nome)),
    nome: String(dados.nome || 'Sem nome').trim(),
    itens: Array.isArray(dados.itens)
      ? dados.itens.map((item, indice) => normalizarLancamento(item, item.id || 'item-' + indice))
      : [],
    migradoDe: dados.migradoDe || 'pedido',
    criadoEm: timestampParaNumero(dados.criadoEm),
    atualizadoEm: timestampParaNumero(dados.atualizadoEm) || Date.now()
  };
  return finalizarConta(conta);
}

function montarCardapioLocal() {
  const custom = ler(CHAVES.cardapioCustom, []);
  const editados = ler(CHAVES.cardapioEditados, {});
  const excluidos = ler(CHAVES.cardapioExcluidos, []);
  const estoque = ler(CHAVES.cardapioEstoque, {});
  const customValidos = Array.isArray(custom) ? custom : [];
  const editadosValidos = editados && typeof editados === 'object' ? editados : {};
  const excluidosValidos = Array.isArray(excluidos) ? excluidos : [];
  const estoqueValido = estoque && typeof estoque === 'object' ? estoque : {};

  return [...CARDAPIO_PADRAO, ...customValidos]
    .filter((item) => item && !excluidosValidos.includes(item.id))
    .map((item) => {
      const final = { ...item, ...(editadosValidos[item.id] || {}) };
      if (Object.prototype.hasOwnProperty.call(estoqueValido, item.id)) {
        final.estoque = estoqueValido[item.id];
      }
      return normalizarCardapioItem(final);
    });
}

function criarContasMigradas(origem = 'planilha') {
  return CONTAS_MIGRADAS.map(({ nome, itens }) => {
    const id = idConta(nome);
    const detalhados = (itens || []).map((item, indice) => ({
      id: `migrado-${id}-${indice}`,
      contaId: id,
      nome: item.nome,
      quantidade: Number(item.quantidade) || 1,
      preco: Number(item.preco) || 0,
      pago: item.pago === true,
      criadoEm: Date.now(),
      atualizadoEm: Date.now()
    }));

    return finalizarConta({
      id,
      nome,
      itens: detalhados,
      migradoDe: origem,
      atualizadoEm: Date.now()
    });
  });
}

// Se o navegador tiver exatamente as 16 contas atuais, migra os detalhes e
// os pagamentos reais. Caso contrário, usa o histórico detalhado da planilha.
function contaLocalValidaParaMigracao() {
  // Contas semeadas pelo próprio site não contam como histórico real: elas não
  // têm os pagamentos antigos e não devem substituir os dados do banco.
  if (ler(CHAVES.semeado, false)) return null;

  const locais = ler(CHAVES.contas, null);
  if (!Array.isArray(locais) || locais.length !== CONTAS_MIGRADAS.length) return null;

  const total = locais.reduce((soma, conta) => soma + totalConta(conta), 0);
  if (Math.abs(total - TOTAL_MIGRADO) > 0.02) return null;

  return locais.map((conta) => {
    const normalizada = normalizarConta({ ...conta, migradoDe: 'navegador' }, idConta(conta.nome));
    normalizada.itens = normalizada.itens.map((item, indice) => ({
      ...item,
      id: 'migrado-' + normalizada.id + '-' + indice
    }));
    return finalizarConta(normalizada);
  });
}

function salvarContas() {
  salvar(CHAVES.contas, contas);
}

function salvarCardapio() {
  salvar(CHAVES.cardapio, cardapio);
}

function aplicarContaLocal(conta) {
  const indice = contas.findIndex((item) => item.id === conta.id);
  if (indice >= 0) contas[indice] = conta;
  else contas.push(conta);
  salvarContas();
}

function aplicarCardapio(itens) {
  cardapio = itens.map(normalizarCardapioItem);
  salvarCardapio();
}

function baixarEstoqueLocal(itens) {
  itens.forEach(({ item, quantidade }) => {
    const produto = cardapio.find((produtoAtual) => produtoAtual.id === item.id);
    if (!produto) return;
    produto.estoque = Math.max(0, (Number(produto.estoque) || 0) - (Number(quantidade) || 0));
  });
  salvarCardapio();
}

function adicionarItensNaConta(conta, itens) {
  itens.forEach(({ item, quantidade, quantidadeGrupo }) => {
    const qtd = Number(quantidade) || 0;
    if (qtd <= 0) return;
    const preco = precoUnitarioItem(item, quantidadeGrupo || qtd);
    const existente = conta.itens.find((linha) =>
      linha.nome === item.nome && Number(linha.preco) === preco);

    if (existente) {
      existente.quantidade = (Number(existente.quantidade) || 0) + qtd;
      existente.pago = false;
      existente.atualizadoEm = Date.now();
    } else {
      conta.itens.push({
        id: idLancamento(conta.id, item.nome, preco),
        contaId: conta.id,
        nome: item.nome,
        quantidade: qtd,
        preco,
        pago: false,
        criadoEm: Date.now(),
        atualizadoEm: Date.now()
      });
    }
  });
  conta.atualizadoEm = Date.now();
  return finalizarConta(conta);
}

// ---------- Cardápio ----------
// Promoção "leve 2 sorvetes de frutas por R$ 5,00", válida entre os dois sabores.
function quantidadesPorGrupo(itens) {
  const grupos = {};
  itens.forEach(({ item, quantidade }) => {
    if (!item.promo || !item.promo.grupo) return;
    const chave = item.promo.grupo;
    grupos[chave] = (grupos[chave] || 0) + (Number(quantidade) || 0);
  });
  return grupos;
}

function precoUnitarioItem(item, quantidadeGrupo) {
  const q = Number(quantidadeGrupo) || 0;
  if (item.promo && q > 0) {
    const blocos = Math.floor(q / item.promo.qtd);
    const resto = q % item.promo.qtd;
    return (blocos * item.promo.preco + resto * item.preco) / q;
  }
  return item.preco;
}

function precoTotalItem(item, quantidade, quantidadeGrupo = quantidade) {
  return precoUnitarioItem(item, quantidadeGrupo) * (Number(quantidade) || 0);
}

function renderizarFiltros() {
  const categorias = ['Todos', ...new Set(cardapio.map((item) => item.categoria))];
  el.filtros.innerHTML = categorias.map((categoria) => `
    <button type="button" class="filtro ${categoria === filtroAtual ? 'ativo' : ''}"
            data-acao="filtrar" data-categoria="${escapar(categoria)}">
      ${escapar(categoria)}
    </button>
  `).join('');
}

function renderizarCardapio() {
  const itens = filtroAtual === 'Todos'
    ? cardapio
    : cardapio.filter((item) => item.categoria === filtroAtual);

  if (itens.length === 0) {
    el.grade.innerHTML = '<p class="vazio">Nenhum item nessa categoria ainda.</p>';
    return;
  }

  el.grade.innerHTML = itens.map((item) => {
    const estoque = Number(item.estoque) || 0;
    const esgotado = estoque === 0;
    return `
    <article class="item-card">
      <div class="item-emoji">${escapar(item.emoji)}</div>
      <div class="item-info">
        <span class="item-categoria">${escapar(item.categoria)}</span>
        <h3>${escapar(item.nome)}</h3>
        <p>${escapar(item.descricao)}</p>
      </div>
      <div class="item-bottom">
        <div>
          <strong class="preco">${dinheiro(item.preco)}</strong>
          ${item.promo ? `<span class="promo">Leve ${item.promo.qtd} por ${dinheiro(item.promo.preco)}</span>` : ''}
          <span class="item-estoque ${esgotado ? 'esgotado' : ''}">${esgotado ? 'Esgotado' : `Estoque: ${estoque}`}</span>
        </div>
        <button type="button" class="botao-primario botao-pequeno"
                data-acao="adicionar" data-id="${escapar(item.id)}" ${esgotado ? 'disabled' : ''}>${esgotado ? 'Esgotado' : 'Adicionar +'}</button>
      </div>
    </article>`;
  }).join('');
}

// ---------- Carrinho ----------
function itensDoCarrinho() {
  const itens = Object.entries(carrinho)
    .map(([id, quantidade]) => {
      const item = cardapio.find((produto) => produto.id === id);
      return item ? { item, quantidade } : null;
    })
    .filter(Boolean);
  const grupos = quantidadesPorGrupo(itens);

  return itens.map(({ item, quantidade }) => ({
    item,
    quantidade,
    quantidadeGrupo: item.promo && item.promo.grupo
      ? (grupos[item.promo.grupo] || 0)
      : quantidade
  }));
}

function totalCarrinho() {
  return itensDoCarrinho()
    .reduce((total, { item, quantidade, quantidadeGrupo }) => total + precoTotalItem(item, quantidade, quantidadeGrupo), 0);
}

function renderizarCarrinho() {
  const itens = itensDoCarrinho();
  const quantidadeTotal = itens.reduce((soma, entry) => soma + entry.quantidade, 0);

  el.contador.textContent = quantidadeTotal;
  el.total.textContent = dinheiro(totalCarrinho());
  el.btnFinalizar.disabled = itens.length === 0;

  if (itens.length === 0) {
    el.itensCarrinho.innerHTML = '<p class="vazio">Seu carrinho está vazio. Escolha algo no cardápio! 🍽️</p>';
    return;
  }

  el.itensCarrinho.innerHTML = itens.map(({ item, quantidade, quantidadeGrupo }) => `
    <div class="item-carrinho">
      <div class="emoji">${escapar(item.emoji)}</div>
      <div>
        <h4>${escapar(item.nome)}</h4>
        <small>${dinheiro(precoUnitarioItem(item, quantidadeGrupo))} cada${item.promo ? ` • leve ${item.promo.qtd} por ${dinheiro(item.promo.preco)}` : ''}<br><strong>${dinheiro(precoTotalItem(item, quantidade, quantidadeGrupo))}</strong></small>
      </div>
      <div class="controles">
        <button type="button" data-acao="diminuir" data-id="${escapar(item.id)}" aria-label="Diminuir quantidade">−</button>
        <span class="quantidade">${quantidade}</span>
        <button type="button" data-acao="aumentar" data-id="${escapar(item.id)}" aria-label="Aumentar quantidade" ${quantidade >= (Number(item.estoque) || 0) ? 'disabled' : ''}>+</button>
        <button type="button" class="remover" data-acao="remover" data-id="${escapar(item.id)}" aria-label="Remover item">✕</button>
      </div>
    </div>
  `).join('');
}

function alterarQuantidade(id, delta) {
  const item = cardapio.find((produto) => produto.id === id);
  const novaQuantidade = (carrinho[id] || 0) + delta;

  if (item && novaQuantidade > (Number(item.estoque) || 0)) {
    mostrarMensagem(`Só há ${item.estoque} unidades de ${item.nome} no estoque.`);
    return;
  }

  if (novaQuantidade <= 0) delete carrinho[id];
  else carrinho[id] = novaQuantidade;

  salvar(CHAVES.carrinho, carrinho);
  renderizarCarrinho();
}

function abrirCarrinho() {
  el.carrinho.classList.add('aberto');
  el.carrinho.setAttribute('aria-hidden', 'false');
  el.fundo.classList.add('visivel');
}

function fecharCarrinho() {
  el.carrinho.classList.remove('aberto');
  el.carrinho.setAttribute('aria-hidden', 'true');
  el.fundo.classList.remove('visivel');
}

// ---------- Contas ----------
function textoAtualizacao(conta) {
  const data = new Date(conta.atualizadoEm);
  if (!conta.atualizadoEm || Number.isNaN(data.getTime())) return '';

  const minutos = Math.floor((Date.now() - data.getTime()) / 60000);
  if (minutos < 1) return 'Atualizada agora';
  if (minutos < 60) return `Atualizada há ${minutos} min`;

  return 'Atualizada em '
    + new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(data);
}

// Destaca a conta que recebeu o pedido para a atualização ficar visível de imediato.
function destacarConta(conta, mensagem) {
  contaDestaqueId = conta.id;

  const status = statusConta(conta);
  if ((filtroContas === 'paga' && status !== 'pago') || (filtroContas === 'aberta' && status === 'pago')) {
    filtroContas = 'todas';
  }

  renderizarFiltrosContas();
  renderizarContas();

  const cartao = document.querySelector(`[data-conta-card="${conta.id}"]`);
  if (cartao) cartao.scrollIntoView({ behavior: 'smooth', block: 'center' });

  mostrarMensagem(mensagem);

  clearTimeout(timerDestaque);
  timerDestaque = setTimeout(() => {
    contaDestaqueId = null;
    renderizarContas();
  }, 6000);
}

function rotuloStatus(status) {
  if (status === 'pago') return '✅ Pago';
  if (status === 'parcial') return '🟡 Parcial';
  return '⏳ Em aberto';
}

function renderizarNomes() {
  const nomes = contas.map((conta) => conta.nome).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  el.listaNomes.innerHTML = nomes.map((nome) => `<option value="${escapar(nome)}"></option>`).join('');
}

function renderizarFiltrosContas() {
  el.filtrosContas.querySelectorAll('[data-acao="filtrar-conta"]').forEach((botao) => {
    const ativo = botao.dataset.status === filtroContas;
    botao.classList.toggle('ativa', ativo);
    botao.setAttribute('aria-pressed', String(ativo));
  });
}

function renderizarContas() {
  const todas = [...contas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const pagas = todas.filter((conta) => statusConta(conta) === 'pago').length;
  const totalGeral = todas.reduce((soma, conta) => soma + totalConta(conta), 0);
  const abertoGeral = todas.reduce((soma, conta) => soma + totalAbertoConta(conta), 0);

  el.resumoContas.textContent = todas.length
    ? `${todas.length} ${todas.length === 1 ? 'conta cadastrada' : 'contas cadastradas'} • ${pagas} ${pagas === 1 ? 'paga' : 'pagas'} • total ${dinheiro(totalGeral)} • em aberto ${dinheiro(abertoGeral)}`
    : 'Nenhuma conta ainda.';

  if (el.tabelaContasCorpo) {
    el.tabelaContasCorpo.innerHTML = todas.length
      ? todas.map((conta) => {
          const status = statusConta(conta);
          const aberto = totalAbertoConta(conta);
          const itens = resumoItens(conta);
          return `
            <tr>
              <td><strong>${escapar(conta.nome)}</strong><small>${escapar(itens || 'Sem itens')}</small></td>
              <td><span class="conta-status status-${status}">${rotuloStatus(status)}</span></td>
              <td>${qtdItensConta(conta)}</td>
              <td>${dinheiro(totalConta(conta))}</td>
              <td>${dinheiro(aberto)}</td>
            </tr>`;
        }).join('')
      : '<tr><td colspan="5" class="vazio-tabela">Nenhuma conta registrada.</td></tr>';
  }

  const visiveis = todas.filter((conta) => {
    const status = statusConta(conta);
    if (filtroContas === 'paga') return status === 'pago';
    if (filtroContas === 'aberta') return status !== 'pago';
    return true;
  });

  if (visiveis.length === 0) {
    el.listaContas.innerHTML = '<p class="vazio">Nenhuma conta nesse filtro.</p>';
    return;
  }

  const opcoesProdutos = cardapio.map((item) =>
    `<option value="${escapar(item.id)}">${escapar(item.nome)} — ${dinheiro(item.preco)}</option>`).join('');

  el.listaContas.innerHTML = visiveis.map((conta) => {
    const status = statusConta(conta);
    const pagoTotal = conta.itens.length > 0 && conta.itens.every((item) => item.pago);

    const linhas = conta.itens.map((item) => `
      <div class="conta-item ${item.pago ? 'item-pago' : 'item-aberto'}">
        <span class="nome-item"><strong>${Number(item.quantidade)}× ${escapar(item.nome)}</strong>
          <small>${dinheiro(item.preco)} cada${item.pago ? ' • pago' : ' • em aberto'}</small>
        </span>
        <span class="valor-item">${dinheiro((Number(item.preco) || 0) * (Number(item.quantidade) || 0))}</span>
        <span class="item-acoes">
          <input type="checkbox" class="pago-check" data-acao="toggle-pago"
                 data-conta="${escapar(conta.id)}" data-item="${escapar(item.id)}"
                 ${item.pago ? 'checked' : ''} title="Marcar como pago">
          <button type="button" class="remover-item" data-acao="remover-item-conta"
                  data-conta="${escapar(conta.id)}" data-item="${escapar(item.id)}" title="Remover item">✕</button>
        </span>
      </div>`).join('');

    const atualizacao = textoAtualizacao(conta);

    return `
      <article class="conta-card ${contaDestaqueId === conta.id ? 'conta-atualizada' : ''}"
               data-conta-card="${escapar(conta.id)}">
        <div class="conta-topo">
          <div>
            <h3>👤 ${escapar(conta.nome)}</h3>
            ${atualizacao ? `<small class="conta-atualizacao">🕒 ${escapar(atualizacao)}</small>` : ''}
          </div>
          <span class="conta-status status-${status}">${rotuloStatus(status)}</span>
        </div>
        <div class="conta-itens">${linhas || '<p class="secao-sub">Conta sem itens.</p>'}</div>
        <div class="conta-rodape">
          <span class="conta-total">Total: <strong>${dinheiro(totalConta(conta))}</strong></span>
          <span class="conta-acoes">
            ${pagoTotal
              ? '<button type="button" class="botao-secundario" data-acao="despagar-tudo" data-conta="' + escapar(conta.id) + '">Desmarcar pagamento</button>'
              : '<button type="button" class="botao-secundario" data-acao="pagar-tudo" data-conta="' + escapar(conta.id) + '">Marcar tudo pago</button>'}
            <button type="button" class="botao-texto" data-acao="excluir-conta" data-conta="${escapar(conta.id)}">Excluir conta</button>
          </span>
        </div>
        <details class="conta-detalhes">
          <summary>➕ Adicionar item à conta</summary>
          <div class="form-add-conta">
            <label class="campo">Produto
              <select data-produto-conta="${escapar(conta.id)}">${opcoesProdutos}</select>
            </label>
            <label class="campo">Qtd.
              <input type="number" min="1" step="1" value="1" data-qtd-conta="${escapar(conta.id)}">
            </label>
            <button type="button" class="botao-primario" data-acao="add-item-conta" data-conta="${escapar(conta.id)}">Adicionar</button>
          </div>
        </details>
      </article>`;
  }).join('');
}

// ---------- Sincronização com o Firestore ----------
function iniciarFirebase() {
  if (!NUVEM_CONFIGURADA) {
    statusSincronizacao = 'local';
    atualizarStatusSync();
    return;
  }

  try {
    if (!firebase.apps.length) firebase.initializeApp(CONFIG_FIREBASE);
    db = firebase.firestore();

    // Mantém os dados em cache e permite abrir o site mesmo sem internet.
    db.enablePersistence({ synchronizeTabs: true }).catch((erro) => {
      console.warn('Cache offline do Firestore indisponível:', erro);
    });

    statusSincronizacao = 'conectando';
    atualizarStatusSync();
    iniciarSincronizacao();
  } catch (erro) {
    console.error('Não foi possível iniciar o Firebase:', erro);
    db = null;
    statusSincronizacao = 'local';
    atualizarStatusSync();
    mostrarMensagem('Firebase não configurado corretamente. Usando o modo local.');
  }
}

async function iniciarSincronizacao() {
  if (!db || nuvemIniciada) return;
  nuvemIniciada = true;

  try {
    await garantirDadosIniciaisNuvem();
  } catch (erro) {
    console.warn('Não foi possível preparar os dados iniciais agora:', erro);
  }

  ouvirContas();
  ouvirLancamentos();
  ouvirCardapio();
  ouvirHistorico();
}

async function garantirDadosIniciaisNuvem() {
  const estadoRef = db.collection('config').doc('estado');
  let estado;
  try {
    estado = await estadoRef.get({ source: 'server' });
  } catch (erro) {
    console.warn('Sem conexão para verificar a migração inicial:', erro);
    return;
  }

  if (!estado.exists) {
    const locais = contaLocalValidaParaMigracao();
    const base = locais || criarContasMigradas('planilha');
    const batch = db.batch();

    base.forEach((conta) => {
      batch.set(db.collection('contas').doc(conta.id), {
        nome: conta.nome,
        nomeNormalizado: idConta(conta.nome),
        criadoEm: carimboServidor(),
        atualizadoEm: carimboServidor(),
        migradoDe: conta.migradoDe || 'planilha'
      });

      conta.itens.forEach((item, indice) => {
        batch.set(db.collection('lancamentos').doc(`migrado-${conta.id}-${indice}`), {
          contaId: conta.id,
          contaNome: conta.nome,
          nome: item.nome,
          quantidade: item.quantidade,
          preco: item.preco,
          pago: item.pago === true,
          criadoEm: carimboServidor(),
          atualizadoEm: carimboServidor()
        });
      });
    });

    CARDAPIO_PADRAO.forEach((item) => {
      batch.set(db.collection('cardapio').doc(item.id), {
        ...item,
        atualizadoEm: carimboServidor()
      });
    });

    batch.set(estadoRef, {
      migracaoInicial: true,
      cardapioInicial: true,
      contasMigradas: base.length,
      origem: locais ? 'navegador' : 'planilha',
      criadoEm: carimboServidor(),
      versao: 1
    });

    await batch.commit();
    mostrarMensagem(locais
      ? 'As contas deste navegador foram enviadas para o banco.'
      : '16 contas foram migradas para o banco.');
    return;
  }

  const dadosEstado = estado.data() || {};
  if (!dadosEstado.cardapioInicial) {
    const batch = db.batch();
    CARDAPIO_PADRAO.forEach((item) => {
      batch.set(db.collection('cardapio').doc(item.id), {
        ...item,
        atualizadoEm: carimboServidor()
      });
    });
    batch.set(estadoRef, { cardapioInicial: true, atualizadoEm: carimboServidor() }, { merge: true });
    await batch.commit();
  }
}

function ouvirContas() {
  db.collection('contas').onSnapshot({ includeMetadataChanges: true }, (snapshot) => {
    docsContas = snapshot.docs;
    snapshotContasRecebido = true;
    statusSincronizacao = snapshot.metadata.fromCache ? 'offline' : 'online';
    atualizarStatusSync();
    tentarReconstruirContas();
  }, (erro) => {
    console.error('Erro ao ouvir as contas:', erro);
    statusSincronizacao = 'offline';
    atualizarStatusSync();
  });
}

function ouvirLancamentos() {
  db.collection('lancamentos').onSnapshot({ includeMetadataChanges: true }, (snapshot) => {
    docsLancamentos = snapshot.docs;
    snapshotLancamentosRecebido = true;
    statusSincronizacao = snapshot.metadata.fromCache ? 'offline' : 'online';
    atualizarStatusSync();
    tentarReconstruirContas();
  }, (erro) => {
    console.error('Erro ao ouvir os lançamentos:', erro);
    statusSincronizacao = 'offline';
    atualizarStatusSync();
  });
}

function ouvirCardapio() {
  db.collection('cardapio').onSnapshot((snapshot) => {
    if (snapshot.empty && snapshot.metadata.fromCache) return;
    aplicarCardapio(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    renderizarFiltros();
    renderizarCardapio();
    renderizarCarrinho();
    renderizarContas();
    renderizarListaAdmin();
  }, (erro) => {
    console.error('Erro ao ouvir o cardápio:', erro);
  });
}

function ouvirHistorico() {
  db.collection('historico').orderBy('criadoEm', 'desc').limit(40).onSnapshot((snapshot) => {
    historicoEventos = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    renderizarHistorico();
  }, (erro) => {
    console.error('Erro ao ouvir o histórico:', erro);
  });
}

function renderizarHistorico() {
  if (!el.listaHistorico) return;

  if (!db) {
    el.listaHistorico.innerHTML = '<p class="vazio">O histórico com desfazer fica disponível quando o Firebase estiver configurado.</p>';
    return;
  }

  if (!historicoEventos.length) {
    el.listaHistorico.innerHTML = '<p class="vazio">Nenhuma alteração registrada ainda.</p>';
    return;
  }

  el.listaHistorico.innerHTML = historicoEventos.map((evento) => {
    const data = timestampParaNumero(evento.criadoEm);
    const quando = data
      ? new Intl.DateTimeFormat('pt-BR', {
          day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
        }).format(new Date(data))
      : 'agora';

    return `
      <div class="historico-evento ${evento.desfeito ? 'evento-desfeito' : ''}">
        <div>
          <strong>${escapar(evento.descricao || 'Alteração')}</strong>
          <small>🕒 ${escapar(quando)}${evento.desfeito ? ' • já desfeito' : ''}</small>
        </div>
        ${evento.desfeito
          ? '<span class="tag-desfeito">Desfeito</span>'
          : evento.semDesfazer
            ? '<span class="tag-desfeito">Importação</span>'
            : `<button type="button" class="botao-secundario botao-desfazer" data-acao="desfazer" data-id="${escapar(evento.id)}">↩️ Desfazer</button>`}
      </div>`;
  }).join('');
}

async function desfazerEvento(eventoId) {
  const evento = historicoEventos.find((item) => item.id === eventoId);
  if (!evento || evento.desfeito || !db) return;

  const dados = evento.dados || {};

  if (evento.tipo === 'pedido') {
    const itens = Array.isArray(dados.itens) ? dados.itens : [];
    await db.runTransaction(async (transacao) => {
      const refs = itens.map((item) => db.collection('lancamentos').doc(item.lancamentoId));
      const snapshots = [];
      for (const ref of refs) snapshots.push(await transacao.get(ref));

      snapshots.forEach((snapshot, indice) => {
        if (!snapshot.exists) return;
        const quantidade = Number(itens[indice].quantidade) || 0;
        const atual = Number(snapshot.data().quantidade) || 0;
        if (atual - quantidade <= 0) transacao.delete(refs[indice]);
        else transacao.update(refs[indice], {
          quantidade: atual - quantidade,
          atualizadoEm: carimboServidor()
        });
      });

      itens.forEach((item) => {
        if (!item.produtoId) return;
        transacao.set(db.collection('cardapio').doc(item.produtoId), {
          estoque: incremento(Number(item.quantidade) || 0),
          atualizadoEm: carimboServidor()
        }, { merge: true });
      });
    });
  }

  if (evento.tipo === 'pagamento') {
    await db.collection('lancamentos').doc(dados.lancamentoId).update({
      pago: dados.anterior === true,
      atualizadoEm: carimboServidor()
    });
  }

  if (evento.tipo === 'pagamento-conta') {
    const batch = db.batch();
    (dados.itens || []).forEach((item) => {
      batch.update(db.collection('lancamentos').doc(item.id), {
        pago: item.anterior === true,
        atualizadoEm: carimboServidor()
      });
    });
    await batch.commit();
  }

  if (evento.tipo === 'remocao-item') {
    const lancamento = dados.lancamento || {};
    await db.collection('lancamentos').doc(lancamento.id).set({
      contaId: lancamento.contaId,
      contaNome: lancamento.contaNome,
      nome: lancamento.nome,
      quantidade: Number(lancamento.quantidade) || 1,
      preco: Number(lancamento.preco) || 0,
      pago: lancamento.pago === true,
      criadoEm: carimboServidor(),
      atualizadoEm: carimboServidor()
    });
  }

  if (evento.tipo === 'exclusao-conta') {
    const conta = dados.conta || {};
    const batch = db.batch();
    batch.set(db.collection('contas').doc(conta.id), {
      nome: conta.nome,
      nomeNormalizado: conta.id,
      migradoDe: conta.migradoDe || 'pedido',
      criadoEm: carimboServidor(),
      atualizadoEm: carimboServidor()
    });
    (dados.itens || []).forEach((item) => {
      batch.set(db.collection('lancamentos').doc(item.id), {
        contaId: conta.id,
        contaNome: conta.nome,
        nome: item.nome,
        quantidade: Number(item.quantidade) || 1,
        preco: Number(item.preco) || 0,
        pago: item.pago === true,
        criadoEm: carimboServidor(),
        atualizadoEm: carimboServidor()
      });
    });
    await batch.commit();
  }

  if (evento.tipo === 'produto-salvar') {
    const ref = db.collection('cardapio').doc(dados.itemId);
    if (dados.anterior) {
      await ref.set({ ...dados.anterior, atualizadoEm: carimboServidor() });
    } else {
      await ref.delete();
    }
  }

  if (evento.tipo === 'produto-excluir') {
    await db.collection('cardapio').doc(dados.item.id).set({
      ...dados.item,
      atualizadoEm: carimboServidor()
    });
  }

  if (evento.tipo === 'cardapio-restaurar') {
    const snapshot = await db.collection('cardapio').get();
    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    (dados.anterior || []).forEach((item) => {
      batch.set(db.collection('cardapio').doc(item.id), {
        ...item,
        atualizadoEm: carimboServidor()
      });
    });
    await batch.commit();
  }

  await db.collection('historico').doc(eventoId).update({
    desfeito: true,
    desfeitoEm: carimboServidor()
  });

  mostrarMensagem('Alteração desfeita.');
}

function tentarReconstruirContas() {
  if (!snapshotContasRecebido || !snapshotLancamentosRecebido) return;
  reconstruirContasDaNuvem();
}

function reconstruirContasDaNuvem() {
  const mapa = new Map();

  docsContas.forEach((doc) => {
    const dados = doc.data();
    mapa.set(doc.id, {
      id: doc.id,
      nome: String(dados.nome || doc.id),
      itens: [],
      migradoDe: dados.migradoDe || 'pedido',
      criadoEm: timestampParaNumero(dados.criadoEm),
      atualizadoEm: timestampParaNumero(dados.atualizadoEm)
    });
  });

  docsLancamentos.forEach((doc) => {
    const dados = doc.data();
    if (!dados.contaId) return;

    if (!mapa.has(dados.contaId)) {
      mapa.set(dados.contaId, {
        id: dados.contaId,
        nome: String(dados.contaNome || dados.contaId),
        itens: [],
        migradoDe: 'pedido',
        atualizadoEm: null
      });
    }

    const conta = mapa.get(dados.contaId);
    const item = normalizarLancamento(dados, doc.id);
    conta.itens.push(item);
    if (!conta.nome || conta.nome === conta.id) {
      conta.nome = String(dados.contaNome || conta.nome);
    }
    const atualizacao = item.atualizadoEm || item.criadoEm;
    if (atualizacao && (!conta.atualizadoEm || atualizacao > conta.atualizadoEm)) {
      conta.atualizadoEm = atualizacao;
    }
  });

  contas = [...mapa.values()].map(finalizarConta);
  salvarContas();
  renderizarContas();
  renderizarNomes();
}

// ---------- Gravação local e remota ----------
function registrarPedidoLocal(nome, itens, valorAdicionado) {
  const id = idConta(nome);
  const existente = contas.find((conta) => conta.id === id);
  const conta = existente
    ? normalizarConta(existente, id)
    : normalizarConta({ nome, itens: [], atualizadoEm: Date.now() }, id);

  adicionarItensNaConta(conta, itens);
  aplicarContaLocal(conta);
  baixarEstoqueLocal(itens);

  return { conta, valorAdicionado, novaConta: !existente };
}

async function registrarPedido(nome, itens) {
  const nomeLimpo = String(nome || '').trim();
  const itensValidos = itens.filter(({ quantidade }) => (Number(quantidade) || 0) > 0);
  if (!nomeLimpo || !itensValidos.length) return null;

  const id = idConta(nomeLimpo);
  const valorAdicionado = itensValidos.reduce((total, { item, quantidade, quantidadeGrupo }) =>
    total + precoTotalItem(item, quantidade, quantidadeGrupo || quantidade), 0);

  if (!db) return registrarPedidoLocal(nomeLimpo, itensValidos, valorAdicionado);

  const existente = contas.find((conta) => conta.id === id);
  const contaRef = db.collection('contas').doc(id);
  const batch = db.batch();

  const dadosConta = {
    nome: nomeLimpo,
    nomeNormalizado: id,
    atualizadoEm: carimboServidor()
  };
  if (!existente) {
    dadosConta.criadoEm = carimboServidor();
    dadosConta.migradoDe = 'pedido';
  }
  batch.set(contaRef, dadosConta, { merge: true });

  const itensEvento = [];

  itensValidos.forEach(({ item, quantidade, quantidadeGrupo }) => {
    const qtd = Number(quantidade) || 0;
    const preco = precoUnitarioItem(item, quantidadeGrupo || qtd);
    const lancamentoId = idLancamento(id, item.nome, preco);

    batch.set(db.collection('lancamentos').doc(lancamentoId), {
      contaId: id,
      contaNome: nomeLimpo,
      nome: item.nome,
      preco,
      quantidade: incremento(qtd),
      pago: false,
      criadoEm: carimboServidor(),
      atualizadoEm: carimboServidor()
    }, { merge: true });

    if (item.id) {
      batch.set(db.collection('cardapio').doc(item.id), {
        estoque: incremento(-qtd),
        atualizadoEm: carimboServidor()
      }, { merge: true });
    }

    itensEvento.push({
      lancamentoId,
      produtoId: item.id || null,
      nome: item.nome,
      quantidade: qtd,
      preco
    });
  });

  batch.set(db.collection('historico').doc(), {
    tipo: 'pedido',
    descricao: `Pedido para ${nomeLimpo}: ${itensValidos
      .map(({ item, quantidade }) => `${Number(quantidade)}× ${item.nome}`)
      .join(', ')} (+ ${dinheiro(valorAdicionado)})`,
    contaId: id,
    contaNome: nomeLimpo,
    valor: valorAdicionado,
    desfeito: false,
    dados: { itens: itensEvento },
    criadoEm: carimboServidor()
  });

  await batch.commit();

  // Atualização otimista: a tela reage antes do próximo snapshot do Firestore.
  const conta = existente
    ? normalizarConta(existente, id)
    : normalizarConta({ nome: nomeLimpo, itens: [], atualizadoEm: Date.now() }, id);
  adicionarItensNaConta(conta, itensValidos);
  aplicarContaLocal(conta);
  baixarEstoqueLocal(itensValidos);

  return { conta, valorAdicionado, novaConta: !existente };
}

async function marcarLancamentoPago(contaId, itemId, pago) {
  const conta = contas.find((item) => item.id === contaId);
  const lancamento = conta?.itens.find((item) => item.id === itemId);

  if (db) {
    const batch = db.batch();
    batch.update(db.collection('lancamentos').doc(itemId), {
      pago,
      atualizadoEm: carimboServidor()
    });
    batch.set(db.collection('historico').doc(), {
      tipo: 'pagamento',
      descricao: `${conta?.nome || 'Conta'}: ${lancamento?.nome || 'item'} marcado como ${pago ? 'pago' : 'em aberto'}`,
      contaId,
      contaNome: conta?.nome || '',
      desfeito: false,
      dados: { lancamentoId: itemId, anterior: lancamento ? lancamento.pago === true : !pago },
      criadoEm: carimboServidor()
    });
    await batch.commit();
  }

  if (lancamento) {
    lancamento.pago = pago;
    lancamento.atualizadoEm = Date.now();
    conta.atualizadoEm = Date.now();
    finalizarConta(conta);
    aplicarContaLocal(conta);
  }
  renderizarContas();
}

async function marcarContaPago(contaId, pago) {
  const conta = contas.find((item) => item.id === contaId);
  if (!conta) return;

  if (db && conta.itens.length) {
    const batch = db.batch();
    conta.itens.forEach((item) => {
      batch.update(db.collection('lancamentos').doc(item.id), {
        pago,
        atualizadoEm: carimboServidor()
      });
    });
    batch.set(db.collection('historico').doc(), {
      tipo: 'pagamento-conta',
      descricao: `${conta.nome}: conta marcada como ${pago ? 'paga' : 'em aberto'}`,
      contaId: conta.id,
      contaNome: conta.nome,
      desfeito: false,
      dados: {
        itens: conta.itens.map((item) => ({ id: item.id, anterior: item.pago === true }))
      },
      criadoEm: carimboServidor()
    });
    await batch.commit();
  }

  conta.itens.forEach((item) => {
    item.pago = pago;
    item.atualizadoEm = Date.now();
  });
  conta.atualizadoEm = Date.now();
  finalizarConta(conta);
  aplicarContaLocal(conta);
  renderizarContas();
}

async function removerLancamento(contaId, itemId) {
  const conta = contas.find((item) => item.id === contaId);
  const lancamento = conta?.itens.find((item) => item.id === itemId);
  if (!conta || !lancamento) return;

  if (db) {
    const batch = db.batch();
    batch.delete(db.collection('lancamentos').doc(itemId));
    batch.set(db.collection('historico').doc(), {
      tipo: 'remocao-item',
      descricao: `${lancamento.nome} removido da conta de ${conta.nome}`,
      contaId,
      contaNome: conta.nome,
      desfeito: false,
      dados: {
        lancamento: {
          id: itemId,
          contaId,
          contaNome: conta.nome,
          nome: lancamento.nome,
          quantidade: lancamento.quantidade,
          preco: lancamento.preco,
          pago: lancamento.pago === true
        }
      },
      criadoEm: carimboServidor()
    });
    await batch.commit();
  }

  conta.itens = conta.itens.filter((item) => item.id !== itemId);
  conta.atualizadoEm = Date.now();
  finalizarConta(conta);
  aplicarContaLocal(conta);
  renderizarContas();
  mostrarMensagem(`${lancamento.nome} removido da conta de ${conta.nome}.`);
}

async function excluirConta(contaId) {
  const conta = contas.find((item) => item.id === contaId);
  if (!conta) return;

  if (db) {
    const batch = db.batch();
    conta.itens.forEach((item) => {
      batch.delete(db.collection('lancamentos').doc(item.id));
    });
    batch.delete(db.collection('contas').doc(conta.id));
    batch.set(db.collection('historico').doc(), {
      tipo: 'exclusao-conta',
      descricao: `Conta de ${conta.nome} excluída (${dinheiro(totalConta(conta))})`,
      contaId: conta.id,
      contaNome: conta.nome,
      desfeito: false,
      dados: {
        conta: {
          id: conta.id,
          nome: conta.nome,
          migradoDe: conta.migradoDe || 'pedido'
        },
        itens: conta.itens.map((item) => ({
          id: item.id,
          nome: item.nome,
          quantidade: item.quantidade,
          preco: item.preco,
          pago: item.pago === true
        }))
      },
      criadoEm: carimboServidor()
    });
    await batch.commit();
  }

  contas = contas.filter((item) => item.id !== conta.id);
  salvarContas();
  renderizarTudo();
  mostrarMensagem(`Conta de ${conta.nome} excluída.`);
}

async function adicionarItemConta(contaId, produtoId, quantidade) {
  const conta = contas.find((item) => item.id === contaId);
  const produto = cardapio.find((item) => item.id === produtoId);
  if (!conta || !produto || quantidade < 1) return null;

  return registrarPedido(conta.nome, [{ item: produto, quantidade, quantidadeGrupo: quantidade }]);
}

// ---------- Pedido ----------
async function finalizarPedido(evento) {
  evento.preventDefault();

  const itens = itensDoCarrinho();
  if (!itens.length) return;

  for (const { item, quantidade } of itens) {
    if (quantidade > (Number(item.estoque) || 0)) {
      mostrarMensagem(`Sem estoque suficiente de ${item.nome}.`);
      return;
    }
  }

  const nome = el.nome.value.trim();
  if (!nome) {
    mostrarMensagem('Informe o nome da pessoa.');
    return;
  }

  const textoOriginal = el.btnFinalizar.textContent;
  el.btnFinalizar.disabled = true;
  el.btnFinalizar.textContent = 'Registrando...';

  try {
    const pedido = await registrarPedido(nome, itens);
    if (!pedido) return;

    carrinho = {};
    salvar(CHAVES.carrinho, carrinho);
    el.nome.value = '';
    renderizarTudo();
    fecharCarrinho();

    const acao = pedido.novaConta ? 'Conta criada' : 'Conta atualizada';
    destacarConta(pedido.conta,
      `${acao} para ${pedido.conta.nome}: + ${dinheiro(pedido.valorAdicionado)} • total ${dinheiro(totalConta(pedido.conta))}.`);
  } catch (erro) {
    console.error('Erro ao registrar o pedido:', erro);
    mostrarMensagem('Não foi possível registrar o pedido. Tente novamente.');
  } finally {
    el.btnFinalizar.textContent = textoOriginal;
    renderizarCarrinho();
  }
}

// ---------- Tema ----------
function aplicarTema() {
  const escuro = tema === 'escuro';
  document.body.classList.toggle('tema-escuro', escuro);
  el.botaoTema.textContent = escuro ? '☀️' : '🌙';
  el.botaoTema.setAttribute('aria-label', escuro ? 'Mudar para o fundo claro' : 'Mudar para o fundo escuro');
}

// ---------- Gerenciamento de produtos ----------
function resetarFormItem() {
  editandoId = null;
  el.formItem.reset();
  el.itemEstoque.value = 20;
  el.btnSalvarItem.textContent = 'Adicionar item';
  el.btnCancelarEdicao.hidden = true;
}

function renderizarListaAdmin() {
  if (cardapio.length === 0) {
    el.listaAdmin.innerHTML = '<p class="vazio">Nenhum produto cadastrado.</p>';
    return;
  }

  el.listaAdmin.innerHTML = cardapio.map((item) => {
    const estoque = Number(item.estoque) || 0;
    return `
      <div class="produto-admin">
        <div>
          <strong>${escapar(item.emoji)} ${escapar(item.nome)}</strong>
          <small>${escapar(item.categoria)} • ${dinheiro(item.preco)}${item.promo ? ` • leve ${item.promo.qtd} por ${dinheiro(item.promo.preco)}` : ''}</small>
        </div>
        <div class="produto-admin-acoes">
          <span class="estoque ${estoque === 0 ? 'estoque-zero' : ''}">Estoque: ${estoque}</span>
          <button type="button" class="botao-secundario" data-acao="editar-item" data-id="${escapar(item.id)}">Editar</button>
          <button type="button" class="botao-texto" data-acao="excluir-item" data-id="${escapar(item.id)}">Excluir</button>
        </div>
      </div>`;
  }).join('');
}

async function salvarItemAdmin(evento) {
  evento.preventDefault();

  const nome = el.itemNome.value.trim();
  const preco = Number(el.itemPreco.value);
  const estoque = Number(el.itemEstoque.value);

  if (!nome || !Number.isFinite(preco) || preco <= 0) {
    mostrarMensagem('Informe um nome e um preço válidos.');
    return;
  }
  if (!Number.isInteger(estoque) || estoque < 0) {
    mostrarMensagem('Informe um estoque válido (número inteiro, pode ser 0).');
    return;
  }

  const dados = {
    nome,
    descricao: el.itemDescricao.value.trim() || 'Item do cardápio',
    preco,
    estoque,
    categoria: el.itemCategoria.value,
    emoji: el.itemEmoji.value.trim() || '🍽️'
  };

  const anterior = editandoId
    ? cardapio.find((item) => item.id === editandoId) || null
    : null;

  let itemFinal;
  if (editandoId) {
    const atual = cardapio.find((item) => item.id === editandoId);
    itemFinal = normalizarCardapioItem({ ...atual, ...dados, id: editandoId });
    cardapio = cardapio.map((item) => item.id === editandoId ? itemFinal : item);
    mostrarMensagem('Produto atualizado!');
  } else {
    itemFinal = normalizarCardapioItem({ ...dados, id: 'custom-' + Date.now() });
    cardapio.push(itemFinal);
    filtroAtual = 'Todos';
    mostrarMensagem('Produto adicionado ao cardápio!');
  }

  salvarCardapio();

  if (db) {
    try {
      const batch = db.batch();
      batch.set(db.collection('cardapio').doc(itemFinal.id), {
        ...itemFinal,
        atualizadoEm: carimboServidor()
      }, { merge: true });
      batch.set(db.collection('historico').doc(), {
        tipo: 'produto-salvar',
        descricao: `Produto ${itemFinal.nome} ${anterior ? 'editado' : 'adicionado'}`,
        desfeito: false,
        dados: {
          itemId: itemFinal.id,
          anterior: anterior ? { ...anterior } : null
        },
        criadoEm: carimboServidor()
      });
      await batch.commit();
    } catch (erro) {
      console.error('Erro ao salvar o produto no banco:', erro);
      mostrarMensagem('Produto salvo neste navegador, mas não foi enviado ao banco.');
    }
  }

  resetarFormItem();
  renderizarTudo();
}

function prepararEdicao(id) {
  const item = cardapio.find((produto) => produto.id === id);
  if (!item) return;

  editandoId = id;
  el.itemNome.value = item.nome;
  el.itemDescricao.value = item.descricao || '';
  el.itemPreco.value = item.preco;
  el.itemEstoque.value = Number(item.estoque) || 0;
  el.itemCategoria.value = item.categoria;
  el.itemEmoji.value = item.emoji || '🍽️';
  el.btnSalvarItem.textContent = 'Salvar alterações';
  el.btnCancelarEdicao.hidden = false;
  el.formItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.itemNome.focus();
}

async function excluirItem(id) {
  const item = cardapio.find((produto) => produto.id === id);
  if (!item) return;
  if (!confirm(`Excluir "${item.nome}" do cardápio?`)) return;

  cardapio = cardapio.filter((produto) => produto.id !== id);
  delete carrinho[id];
  salvarCardapio();
  salvar(CHAVES.carrinho, carrinho);

  if (db) {
    try {
      const batch = db.batch();
      batch.delete(db.collection('cardapio').doc(id));
      batch.set(db.collection('historico').doc(), {
        tipo: 'produto-excluir',
        descricao: `Produto ${item.nome} excluído`,
        desfeito: false,
        dados: { item: { ...item } },
        criadoEm: carimboServidor()
      });
      await batch.commit();
    } catch (erro) {
      console.error('Erro ao excluir o produto no banco:', erro);
      mostrarMensagem('Produto excluído neste navegador, mas não foi removido do banco.');
    }
  }

  if (editandoId === id) resetarFormItem();
  renderizarTudo();
  mostrarMensagem(`${item.nome} foi excluído.`);
}

function restaurarCardapioOriginal() {
  if (!confirm('Restaurar o cardápio para os itens originais? As contas e os pedidos NÃO serão apagados.')) return;

  const anteriores = cardapio.map((item) => ({ ...item }));
  cardapio = CARDAPIO_PADRAO.map(normalizarCardapioItem);
  salvarCardapio();
  resetarFormItem();
  renderizarTudo();
  mostrarMensagem('Cardápio original restaurado.');

  if (db) {
    const batch = db.batch();
    db.collection('cardapio').get().then((snapshot) => {
      snapshot.docs.forEach((doc) => batch.delete(doc.ref));
      CARDAPIO_PADRAO.forEach((item) => {
        batch.set(db.collection('cardapio').doc(item.id), {
          ...item,
          atualizadoEm: carimboServidor()
        });
      });
      batch.set(db.collection('historico').doc(), {
        tipo: 'cardapio-restaurar',
        descricao: 'Cardápio original restaurado',
        desfeito: false,
        dados: { anterior: anteriores },
        criadoEm: carimboServidor()
      });
      return batch.commit();
    }).catch((erro) => {
      console.error('Erro ao restaurar o cardápio no banco:', erro);
    });
  }
}

function csvCampo(valor) {
  return `"${String(valor ?? '').replace(/"/g, '""')}"`;
}

function exportarCSV() {
  const linhas = [['Conta', 'Status', 'Itens', 'Total (R$)', 'Em aberto (R$)', 'Atualizada em']];
  const todas = [...contas].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  todas.forEach((conta) => {
    linhas.push([
      conta.nome,
      rotuloStatus(statusConta(conta)).replace(/[^\wÀ-ÿ ]/g, '').trim(),
      resumoItens(conta),
      totalConta(conta).toFixed(2).replace('.', ','),
      totalAbertoConta(conta).toFixed(2).replace('.', ','),
      new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }).format(new Date(conta.atualizadoEm || Date.now()))
    ]);
  });

  const totalGeral = todas.reduce((soma, conta) => soma + totalConta(conta), 0);
  const abertoGeral = todas.reduce((soma, conta) => soma + totalAbertoConta(conta), 0);
  linhas.push([]);
  linhas.push(['TOTAL GERAL', '', '', totalGeral.toFixed(2).replace('.', ','), abertoGeral.toFixed(2).replace('.', ','), '']);

  const csv = '\ufeff' + linhas.map((linha) => linha.map(csvCampo).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const data = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `contas-cantina-${data}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  mostrarMensagem('CSV exportado com as contas atuais.');
}

async function importarContasDoNavegador() {
  if (!db) {
    mostrarMensagem('Configure o Firebase antes de importar as contas para o banco.');
    return;
  }

  const locais = ler(CHAVES.contasAntigas, null) || ler(CHAVES.contas, null);
  if (!Array.isArray(locais) || !locais.length) {
    mostrarMensagem('Nenhuma conta antiga encontrada neste navegador.');
    return;
  }

  const contasLocais = locais.map((conta, indice) =>
    normalizarConta(conta, conta.id || idConta(conta.nome) || `conta-${indice}`));
  const totalLocal = contasLocais.reduce((soma, conta) => soma + totalConta(conta), 0);
  const resumo = contasLocais.map((conta) => {
    const situacao = statusConta(conta);
    const rotulo = situacao === 'pago' ? 'paga' : situacao === 'parcial' ? 'parcial' : 'em aberto';
    return `• ${conta.nome} — ${dinheiro(totalConta(conta))} (${rotulo})`;
  }).join('\n');

  const snapContas = await db.collection('contas').get();
  const contasSoNoBanco = snapContas.docs
    .map((doc) => String(doc.data().nome || ''))
    .filter((nome) => nome && !contasLocais.some((conta) => conta.id === idConta(nome)));

  const totalBanco = contas.reduce((soma, conta) => soma + totalConta(conta), 0);

  const avisoExtras = contasSoNoBanco.length
    ? `\n\nO banco tem ${contasSoNoBanco.length} conta(s) que não estão neste navegador e vão ser mantidas: `
      + `${contasSoNoBanco.join(', ')}.`
    : '';

  const confirmar = confirm(
    `Este navegador tem ${contasLocais.length} conta(s), total ${dinheiro(totalLocal)}. `
    + `O banco tem ${contas.length} conta(s), total ${dinheiro(totalBanco)}:\n\n`
    + `${resumo}${avisoExtras}\n\n`
    + 'As contas encontradas aqui serão substituídas pelos produtos e pagamentos salvos neste navegador. '
    + 'Pedidos feitos depois no painel podem ser perdidos nessas contas.'
  );
  if (!confirmar) return;

  const operacoes = [];

  for (const conta of contasLocais) {
    operacoes.push({
      tipo: 'set',
      ref: db.collection('contas').doc(conta.id),
      dados: {
        nome: conta.nome,
        nomeNormalizado: conta.id,
        migradoDe: 'navegador',
        criadoEm: carimboServidor(),
        atualizadoEm: carimboServidor()
      }
    });

    const existentes = await db.collection('lancamentos').where('contaId', '==', conta.id).get();
    existentes.docs.forEach((doc) => operacoes.push({ tipo: 'delete', ref: doc.ref }));

    conta.itens.forEach((item, indice) => {
      operacoes.push({
        tipo: 'set',
        ref: db.collection('lancamentos').doc(`importado-${conta.id}-${indice}`),
        dados: {
          contaId: conta.id,
          contaNome: conta.nome,
          nome: item.nome,
          quantidade: Number(item.quantidade) || 1,
          preco: Number(item.preco) || 0,
          pago: item.pago === true,
          criadoEm: carimboServidor(),
          atualizadoEm: carimboServidor()
        }
      });
    });
  }

  for (let inicio = 0; inicio < operacoes.length; inicio += 450) {
    const lote = db.batch();
    operacoes.slice(inicio, inicio + 450).forEach((operacao) => {
      if (operacao.tipo === 'delete') lote.delete(operacao.ref);
      else lote.set(operacao.ref, operacao.dados);
    });
    await lote.commit();
  }

  await db.collection('historico').add({
    tipo: 'importacao-navegador',
    descricao: `Contas antigas deste navegador importadas (${contasLocais.length} contas • ${dinheiro(totalLocal)})`,
    semDesfazer: true,
    criadoEm: carimboServidor()
  });

  salvar(CHAVES.semeado, false);
  try { localStorage.removeItem(CHAVES.contasAntigas); } catch (erro) { /* ignora */ }
  mostrarMensagem(`${contasLocais.length} conta(s) atualizadas com os produtos e pagamentos deste navegador.`);
}

// ---------- Renderização geral ----------
function renderizarTudo() {
  renderizarFiltros();
  renderizarCardapio();
  renderizarCarrinho();
  renderizarFiltrosContas();
  renderizarContas();
  renderizarNomes();
  renderizarListaAdmin();
  renderizarHistorico();
}

// ---------- Eventos ----------
document.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (!botao || botao.tagName === 'INPUT') return;

  const acao = botao.dataset.acao;
  const id = botao.dataset.id;
  const idContaAtual = botao.dataset.conta;
  const idItem = botao.dataset.item;
  const conta = contas.find((item) => item.id === idContaAtual);

  if (acao === 'filtrar') {
    filtroAtual = botao.dataset.categoria;
    renderizarFiltros();
    renderizarCardapio();
  }

  if (acao === 'adicionar') {
    const item = cardapio.find((produto) => produto.id === id);
    if (!item) return;
    const quantidade = (carrinho[id] || 0) + 1;
    if (quantidade > (Number(item.estoque) || 0)) {
      mostrarMensagem(`Só há ${item.estoque} unidades de ${item.nome} no estoque.`);
      return;
    }
    carrinho[id] = quantidade;
    salvar(CHAVES.carrinho, carrinho);
    renderizarCarrinho();
    mostrarMensagem('Adicionado ao carrinho!');
  }

  if (acao === 'aumentar') alterarQuantidade(id, 1);
  if (acao === 'diminuir') alterarQuantidade(id, -1);

  if (acao === 'remover') {
    delete carrinho[id];
    salvar(CHAVES.carrinho, carrinho);
    renderizarCarrinho();
  }

  if (acao === 'filtrar-conta') {
    filtroContas = botao.dataset.status;
    renderizarFiltrosContas();
    renderizarContas();
  }

  if (acao === 'pagar-tudo' && conta) {
    try {
      await marcarContaPago(conta.id, true);
      mostrarMensagem(`Conta de ${conta.nome} marcada como paga.`);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível marcar a conta como paga.');
    }
  }

  if (acao === 'despagar-tudo' && conta) {
    try {
      await marcarContaPago(conta.id, false);
      mostrarMensagem(`Pagamento da conta de ${conta.nome} desmarcado.`);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível desmarcar o pagamento.');
    }
  }

  if (acao === 'remover-item-conta' && conta && idItem) {
    try {
      await removerLancamento(conta.id, idItem);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível remover o item.');
    }
  }

  if (acao === 'excluir-conta' && conta) {
    if (!confirm(`Excluir a conta de ${conta.nome}?`)) return;
    try {
      await excluirConta(conta.id);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível excluir a conta.');
    }
  }

  if (acao === 'add-item-conta' && conta) {
    const idProduto = document.querySelector(`[data-produto-conta="${conta.id}"]`)?.value;
    const quantidade = Number(document.querySelector(`[data-qtd-conta="${conta.id}"]`)?.value) || 0;
    const produto = cardapio.find((item) => item.id === idProduto);

    if (!produto || quantidade < 1) {
      mostrarMensagem('Escolha um produto e uma quantidade válida.');
      return;
    }

    try {
      const pedido = await adicionarItemConta(conta.id, produto.id, quantidade);
      if (pedido) {
        renderizarTudo();
        destacarConta(pedido.conta,
          `${produto.nome} adicionado à conta de ${pedido.conta.nome} • total ${dinheiro(totalConta(pedido.conta))}.`);
      }
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível adicionar o item à conta.');
    }
  }

  if (acao === 'desfazer' && id) {
    try {
      await desfazerEvento(id);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível desfazer a alteração.');
    }
  }

  if (acao === 'editar-item') prepararEdicao(id);
  if (acao === 'excluir-item') {
    try {
      await excluirItem(id);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('Não foi possível excluir o produto.');
    }
  }
});

document.addEventListener('change', async (evento) => {
  const check = evento.target.closest('[data-acao="toggle-pago"]');
  if (!check) return;

  try {
    await marcarLancamentoPago(check.dataset.conta, check.dataset.item, check.checked);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('Não foi possível alterar o pagamento.');
    check.checked = !check.checked;
  }
});

el.botaoTema.addEventListener('click', () => {
  tema = tema === 'escuro' ? 'claro' : 'escuro';
  salvar(CHAVES.tema, tema);
  aplicarTema();
});

el.abrirCarrinho.addEventListener('click', abrirCarrinho);
el.fecharCarrinho.addEventListener('click', fecharCarrinho);
el.fundo.addEventListener('click', fecharCarrinho);
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') fecharCarrinho();
});

el.formPedido.addEventListener('submit', finalizarPedido);
el.formItem.addEventListener('submit', salvarItemAdmin);
el.btnCancelarEdicao.addEventListener('click', resetarFormItem);

if (el.btnExportar) el.btnExportar.addEventListener('click', exportarCSV);
if (el.btnImportar) el.btnImportar.addEventListener('click', () => {
  importarContasDoNavegador().catch((erro) => {
    console.error('Erro ao importar as contas do navegador:', erro);
    mostrarMensagem('Não foi possível importar as contas deste navegador.');
  });
});
if (el.btnLimpar) el.btnLimpar.addEventListener('click', restaurarCardapioOriginal);

// Mantém o modo local atualizado entre abas do mesmo navegador.
window.addEventListener('storage', (evento) => {
  if (db) return;

  if (evento.key === CHAVES.contas) {
    const novasContas = ler(CHAVES.contas, contas);
    if (!Array.isArray(novasContas)) return;
    contas = novasContas.map((conta) => normalizarConta(conta, conta.id || idConta(conta.nome)));
    renderizarContas();
    renderizarNomes();
    mostrarMensagem('Contas atualizadas.');
  }

  if (evento.key === CHAVES.cardapio) {
    const novoCardapio = ler(CHAVES.cardapio, cardapio);
    if (!Array.isArray(novoCardapio)) return;
    aplicarCardapio(novoCardapio);
    renderizarTudo();
  }
});

// ---------- Início ----------
aplicarTema();
renderizarTudo();
atualizarStatusSync();
iniciarFirebase();




