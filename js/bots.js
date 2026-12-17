// Inteligência dos bots. Eles só usam informação pública
// (cartas já jogadas e o trunfo) e a própria mão.

if (typeof module !== 'undefined' && typeof forca === 'undefined') {
  Object.assign(globalThis, require('./regras.js'));
}

// Carta "dona": nenhuma carta mais forte do mesmo naipe está fora,
// ou seja, todas as mais fortes já saíram ou estão na mão do próprio jogador.
function eDona(carta, mao, jogadas) {
  const idx = VALORES.indexOf(carta.valor);
  for (let i = 0; i < idx; i++) {
    const id = VALORES[i] + carta.naipe;
    if (!jogadas.has(id) && !mao.some((c) => c.id === id)) return false;
  }
  return true;
}

// Ordena da carta "mais barata" para a mais cara: não-trunfo antes, menos pontos, menos força.
function custo(carta, trunfo) {
  return (carta.naipe === trunfo ? 1000 : 0) + pontos(carta) * 10 + forca(carta);
}
const maisBarata = (cartas, trunfo) =>
  cartas.slice().sort((a, b) => custo(a, trunfo) - custo(b, trunfo))[0];

function escolherSaida(mao, validas, trunfo, jogadas) {
  const naoTrunfo = validas.filter((c) => c.naipe !== trunfo);
  // 1) Cartas donas fora do trunfo com pontos (ases, setes já seguros).
  const donas = naoTrunfo
    .filter((c) => pontos(c) > 0 && eDona(c, mao, jogadas))
    .sort((a, b) => pontos(b) - pontos(a));
  if (donas.length) return donas[0];
  // 2) Carta baixa do naipe mais comprido (fora do trunfo), sem arriscar o 7 sozinho.
  if (naoTrunfo.length) {
    const porNaipe = {};
    for (const c of naoTrunfo) (porNaipe[c.naipe] ||= []).push(c);
    const naipes = Object.keys(porNaipe).sort((a, b) => porNaipe[b].length - porNaipe[a].length);
    for (const n of naipes) {
      const baratas = porNaipe[n].filter((c) => pontos(c) === 0);
      if (baratas.length) return maisBarata(baratas, trunfo);
    }
    return maisBarata(naoTrunfo, trunfo);
  }
  // 3) Só tem trunfo: puxa o mais forte se for dono, senão o mais fraco.
  const trunfos = validas.slice().sort((a, b) => forca(b) - forca(a));
  return eDona(trunfos[0], mao, jogadas) ? trunfos[0] : trunfos[trunfos.length - 1];
}

function escolherCarta(jogador, mao, vaza, trunfo, jogadas) {
  const validas = cartasValidas(mao, vaza);
  if (validas.length === 1) return validas[0];
  if (vaza.length === 0) return escolherSaida(mao, validas, trunfo, jogadas);

  const ganhando = quemGanha(vaza, trunfo);
  const ultimo = vaza.length === 3;
  const pontosNaMesa = somaPontos(vaza.map((j) => j.carta));

  if (dupla(ganhando.jogador) === dupla(jogador)) {
    // Parceiro ganhando: se a vaza está garantida, "carrega" pontos; senão, descarta barato.
    const naipePuxado = vaza[0].carta.naipe;
    const segura = ultimo || (
      eDona(ganhando.carta, mao, jogadas) &&
      (ganhando.carta.naipe === trunfo || naipePuxado !== trunfo || vaza.length === 2)
    );
    if (segura) {
      const semTrunfo = validas.filter((c) => c.naipe !== trunfo);
      const opcoes = semTrunfo.length ? semTrunfo : validas;
      return opcoes.slice().sort((a, b) => pontos(b) - pontos(a) || forca(a) - forca(b))[0];
    }
    return maisBarata(validas, trunfo);
  }

  // Adversário ganhando: tenta vencer com a carta mais barata que resolve.
  const vencedoras = validas.filter((c) => vence(c, ganhando.carta, trunfo));
  if (vencedoras.length) {
    if (ultimo) return maisBarata(vencedoras, trunfo);
    const donas = vencedoras.filter((c) => eDona(c, mao, jogadas));
    if (donas.length) return maisBarata(donas, trunfo);
    const barata = maisBarata(vencedoras, trunfo);
    if (pontosNaMesa >= 10 || (pontosNaMesa >= 3 && pontos(barata) === 0)) return barata;
  }
  return maisBarata(validas, trunfo);
}

if (typeof module !== 'undefined') module.exports = { escolherCarta, eDona };
