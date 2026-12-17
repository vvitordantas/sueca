// Controle da partida e da interface.

const ATRASO_BOT = 700;   // ms entre jogadas dos bots
const ATRASO_VAZA = 1300; // ms para ver a vaza completa antes de recolher

const estado = {
  jogos: [0, 0],
  dador: 2, // novaMao avança para Oeste, que dá a primeira mão; então Você começa
  maos: [[], [], [], []],
  trunfo: null,
  cartaTrunfo: null,
  vaza: [],
  vez: 0,
  pontos: [0, 0],
  jogadas: new Set(),
  ultimaVaza: null,
  ocupado: false,
  rodada: 0, // muda a cada mão; cancela jogadas agendadas de mãos anteriores
};

const $ = (id) => document.getElementById(id);
const ehVermelho = (naipe) => naipe === '♥' || naipe === '♦';
const NOME_VALOR = { A: 'Ás', K: 'Rei', J: 'Valete', Q: 'Dama' };
const nomeCarta = (c) => `${NOME_VALOR[c.valor] || c.valor} de ${NOMES_NAIPE[c.naipe]}`;

// ---------- Desenho ----------

function elCarta(carta) {
  const el = document.createElement('div');
  el.className = 'carta' + (ehVermelho(carta.naipe) ? ' vermelho' : '');
  el.innerHTML = `<span class="canto">${carta.valor}<small>${carta.naipe}</small></span><span class="meio">${carta.naipe}</span>`;
  el.setAttribute('aria-label', nomeCarta(carta));
  return el;
}

function ordenarMao(mao) {
  // Naipes alternando cores, trunfo por último; dentro do naipe, do mais forte ao mais fraco.
  const ordem = NAIPES.filter((n) => n !== estado.trunfo).concat(estado.trunfo);
  return mao.slice().sort((a, b) =>
    ordem.indexOf(a.naipe) - ordem.indexOf(b.naipe) || forca(b) - forca(a));
}

function desenharMaos() {
  for (const j of [1, 2, 3]) {
    const el = $('mao-' + j);
    el.replaceChildren(...estado.maos[j].map(() => {
      const c = document.createElement('div');
      c.className = 'costa';
      return c;
    }));
  }

  const minhaVez = estado.vez === 0 && !estado.ocupado && estado.vaza.length < 4;
  const validas = minhaVez ? cartasValidas(estado.maos[0], estado.vaza).map((c) => c.id) : [];
  const el = $('mao-0');
  el.replaceChildren(...ordenarMao(estado.maos[0]).map((carta) => {
    const c = elCarta(carta);
    if (carta.id === estado.cartaTrunfo?.id) c.classList.add('trunfo-carta');
    if (minhaVez) {
      if (validas.includes(carta.id)) {
        c.classList.add('valida');
        c.tabIndex = 0;
        c.setAttribute('role', 'button');
        c.addEventListener('click', () => jogar(0, carta));
        c.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jogar(0, carta); }
        });
      } else {
        c.classList.add('invalida');
      }
    }
    return c;
  }));
}

function desenharVaza(vencedor) {
  for (let j = 0; j < 4; j++) {
    const slot = document.querySelector('.slot.s' + j);
    const jogada = estado.vaza.find((v) => v.jogador === j);
    slot.classList.toggle('vencedora', vencedor === j);
    if (!jogada) slot.replaceChildren();
    else if (!slot.firstChild || slot.dataset.id !== jogada.carta.id) {
      slot.replaceChildren(elCarta(jogada.carta));
    }
    slot.dataset.id = jogada ? jogada.carta.id : '';
  }
}

function desenharPlacar() {
  $('jogos-nos').textContent = estado.jogos[0];
  $('jogos-eles').textContent = estado.jogos[1];
  $('pontos-nos').textContent = estado.pontos[0];
  $('pontos-eles').textContent = estado.pontos[1];
  const t = $('trunfo');
  if (estado.trunfo) {
    t.textContent = `${estado.trunfo} ${NOMES_NAIPE[estado.trunfo]} (${estado.cartaTrunfo.valor}${estado.cartaTrunfo.naipe})`;
    t.className = 'trunfo ' + (ehVermelho(estado.trunfo) ? 'vermelho' : 'preto');
  }
  document.querySelectorAll('.assento').forEach((a) => {
    const j = Number(a.dataset.jogador);
    a.classList.toggle('vez', j === estado.vez && estado.vaza.length < 4);
    a.querySelector('.dador-marca').textContent = j === estado.dador ? 'dador' : '';
  });
}

function desenhar(vencedor) {
  desenharMaos();
  desenharVaza(vencedor);
  desenharPlacar();
}

const mensagem = (texto) => { $('mensagem').textContent = texto; };

// ---------- Fluxo do jogo ----------

function novaMao() {
  estado.rodada++;
  estado.dador = proximo(estado.dador);
  const { maos, cartaTrunfo, trunfo } = distribuir(estado.dador);
  Object.assign(estado, {
    maos, cartaTrunfo, trunfo,
    vaza: [], pontos: [0, 0], jogadas: new Set(), ultimaVaza: null,
    vez: proximo(estado.dador), ocupado: false,
  });
  $('btn-ultima').disabled = true;
  const quemDa = estado.dador === 0 ? 'Você deu as cartas' : `${NOMES_JOGADOR[estado.dador]} deu as cartas`;
  mensagem(`${quemDa}. Trunfo: ${NOMES_NAIPE[trunfo]}.`);
  desenhar();
  const r = estado.rodada;
  setTimeout(() => r === estado.rodada && seguir(), ATRASO_BOT);
}

function seguir() {
  desenhar();
  if (estado.vez === 0) {
    const puxado = estado.vaza[0]?.carta.naipe;
    const tem = puxado && estado.maos[0].some((c) => c.naipe === puxado);
    mensagem(estado.vaza.length === 0 ? 'Sua vez de puxar.'
      : tem ? `Sua vez. Siga o naipe: ${NOMES_NAIPE[puxado]}.` : 'Sua vez. Você não tem o naipe: jogue qualquer carta.');
    return;
  }
  mensagem(`${NOMES_JOGADOR[estado.vez]} está jogando…`);
  const r = estado.rodada;
  setTimeout(() => {
    if (r !== estado.rodada) return;
    const j = estado.vez;
    jogar(j, escolherCarta(j, estado.maos[j], estado.vaza, estado.trunfo, estado.jogadas));
  }, ATRASO_BOT);
}

function jogar(jogador, carta) {
  if (estado.ocupado || jogador !== estado.vez) return;
  const validas = cartasValidas(estado.maos[jogador], estado.vaza);
  if (!validas.some((c) => c.id === carta.id)) return;

  estado.maos[jogador] = estado.maos[jogador].filter((c) => c.id !== carta.id);
  estado.vaza.push({ jogador, carta });
  estado.jogadas.add(carta.id);

  if (estado.vaza.length < 4) {
    estado.vez = proximo(jogador);
    seguir();
    return;
  }
  recolherVaza();
}

function recolherVaza() {
  estado.ocupado = true;
  const g = quemGanha(estado.vaza, estado.trunfo);
  const pts = somaPontos(estado.vaza.map((v) => v.carta));
  const nome = g.jogador === 0 ? 'Você ganhou' : `${NOMES_JOGADOR[g.jogador]} ganhou`;
  mensagem(`${nome} a vaza (${pts} ${pts === 1 ? 'ponto' : 'pontos'}).`);
  desenhar(g.jogador);

  const r = estado.rodada;
  setTimeout(() => {
    if (r !== estado.rodada) return;
    estado.pontos[dupla(g.jogador)] += pts;
    estado.ultimaVaza = { vaza: estado.vaza, vencedor: g.jogador, pontos: pts };
    estado.vaza = [];
    estado.vez = g.jogador;
    estado.ocupado = false;
    $('btn-ultima').disabled = false;
    if (estado.maos.every((m) => m.length === 0)) fimDaMao();
    else seguir();
  }, ATRASO_VAZA);
}

function fimDaMao() {
  estado.vez = -1; // ninguém joga até a próxima mão
  desenhar();
  const [nos, eles] = estado.pontos;
  const r = resultadoDaMao(nos, eles);
  if (r.vencedor !== null) estado.jogos[r.vencedor] += r.jogos;
  desenharPlacar();

  const fimPartida = estado.jogos.some((j) => j >= JOGOS_PARA_VENCER);
  let titulo, texto;
  if (r.vencedor === null) {
    titulo = 'Empate!';
    texto = '60 a 60. Ninguém marca jogo nesta mão.';
  } else {
    const ganhamos = r.vencedor === 0;
    titulo = ganhamos ? 'Vocês ganharam a mão!' : 'Eles ganharam a mão.';
    texto = `${r.tipo}: ${r.jogos} ${r.jogos === 1 ? 'jogo' : 'jogos'} para ${NOMES_DUPLA[r.vencedor]}.`;
  }
  texto = `Nós ${nos} × ${eles} Eles. ${texto} Placar: ${estado.jogos[0]} × ${estado.jogos[1]}.`;
  if (fimPartida) {
    titulo = estado.jogos[0] >= JOGOS_PARA_VENCER ? '🏆 Vocês venceram a partida!' : 'Eles venceram a partida.';
  }
  $('res-titulo').textContent = titulo;
  $('res-texto').textContent = texto;
  $('res-botao').textContent = fimPartida ? 'Nova partida' : 'Próxima mão';
  $('res-botao').onclick = () => {
    $('dlg-resultado').close();
    if (fimPartida) novaPartida(); else novaMao();
  };
  $('dlg-resultado').showModal();
}

function novaPartida() {
  estado.jogos = [0, 0];
  estado.dador = 2;
  novaMao();
}

// ---------- Botões ----------

function mostrarUltimaVaza() {
  const u = estado.ultimaVaza;
  if (!u) return;
  $('ultima-cartas').replaceChildren(...u.vaza.map(({ jogador, carta }) => {
    const f = document.createElement('figure');
    const c = elCarta(carta);
    if (jogador === u.vencedor) c.classList.add('trunfo-carta');
    const cap = document.createElement('figcaption');
    cap.textContent = NOMES_JOGADOR[jogador];
    f.append(c, cap);
    return f;
  }));
  $('ultima-texto').textContent = `${NOMES_JOGADOR[u.vencedor]} ganhou, ${u.pontos} pontos.`;
  $('dlg-ultima').showModal();
}

$('btn-ultima').addEventListener('click', mostrarUltimaVaza);
$('btn-regras').addEventListener('click', () => $('dlg-regras').showModal());
$('btn-nova').addEventListener('click', () => {
  if (confirm('Começar uma nova partida? O placar atual será perdido.')) novaPartida();
});
document.querySelectorAll('[data-fechar]').forEach((b) =>
  b.addEventListener('click', () => b.closest('dialog').close()));
// O diálogo de resultado só fecha pelo botão.
$('dlg-resultado').addEventListener('cancel', (e) => e.preventDefault());

novaPartida();
