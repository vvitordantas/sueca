// Regras da Sueca clássica: baralho de 40 cartas, 4 jogadores em duplas.
// Jogadores: 0 = Você (Sul), 1 = Leste, 2 = Norte (parceiro), 3 = Oeste.
// O jogo corre no sentido anti-horário: Sul → Leste → Norte → Oeste.

const NAIPES = ['♠', '♥', '♣', '♦'];
const NOMES_NAIPE = { '♠': 'Espadas', '♥': 'Copas', '♣': 'Paus', '♦': 'Ouros' };
// Do mais forte para o mais fraco.
const VALORES = ['A', '7', 'K', 'J', 'Q', '6', '5', '4', '3', '2'];
const PONTOS = { A: 11, '7': 10, K: 4, J: 3, Q: 2 };
const NOMES_JOGADOR = ['Você', 'Leste', 'Parceiro', 'Oeste'];
const NOMES_DUPLA = ['Nós', 'Eles'];
const JOGOS_PARA_VENCER = 4;

function criarBaralho() {
  const baralho = [];
  for (const naipe of NAIPES) {
    for (const valor of VALORES) baralho.push({ naipe, valor, id: valor + naipe });
  }
  return baralho;
}

function embaralhar(cartas) {
  const a = cartas.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const forca = (carta) => VALORES.length - VALORES.indexOf(carta.valor);
const pontos = (carta) => PONTOS[carta.valor] || 0;
const dupla = (jogador) => jogador % 2;
const proximo = (jogador) => (jogador + 1) % 4;

// A carta `a` vence a carta `b` (que já está ganhando a vaza)?
function vence(a, b, trunfo) {
  if (a.naipe === b.naipe) return forca(a) > forca(b);
  return a.naipe === trunfo;
}

// vaza: lista de { jogador, carta } na ordem em que foram jogadas.
function quemGanha(vaza, trunfo) {
  let melhor = vaza[0];
  for (const jogada of vaza.slice(1)) {
    if (vence(jogada.carta, melhor.carta, trunfo)) melhor = jogada;
  }
  return melhor;
}

// É obrigatório seguir o naipe puxado; sem ele, joga-se qualquer carta.
function cartasValidas(mao, vaza) {
  if (vaza.length === 0) return mao.slice();
  const naipePuxado = vaza[0].carta.naipe;
  const doNaipe = mao.filter((c) => c.naipe === naipePuxado);
  return doNaipe.length ? doNaipe : mao.slice();
}

const somaPontos = (cartas) => cartas.reduce((t, c) => t + pontos(c), 0);

// Resultado de uma mão: 61–90 vale 1 jogo, 91–119 vale 2 (capote), 120 vale 4 (bandeira).
// 60 a 60 é empate e ninguém marca.
function resultadoDaMao(pontosNos, pontosEles) {
  if (pontosNos === pontosEles) return { vencedor: null, jogos: 0, tipo: 'Empate' };
  const vencedor = pontosNos > pontosEles ? 0 : 1;
  const p = Math.max(pontosNos, pontosEles);
  if (p === 120) return { vencedor, jogos: 4, tipo: 'Bandeira' };
  if (p >= 91) return { vencedor, jogos: 2, tipo: 'Capote' };
  return { vencedor, jogos: 1, tipo: 'Vitória simples' };
}

// Distribui 10 cartas para cada jogador. O trunfo é a última carta do dador.
function distribuir(dador) {
  const baralho = embaralhar(criarBaralho());
  const maos = [[], [], [], []];
  let j = proximo(dador);
  for (const carta of baralho) {
    maos[j].push(carta);
    j = proximo(j);
  }
  const cartaTrunfo = maos[dador][maos[dador].length - 1];
  return { maos, cartaTrunfo, trunfo: cartaTrunfo.naipe };
}

if (typeof module !== 'undefined') {
  module.exports = {
    NAIPES, VALORES, criarBaralho, forca, pontos, dupla, proximo, vence,
    quemGanha, cartasValidas, somaPontos, resultadoDaMao, distribuir,
  };
}
