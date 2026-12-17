# Sueca

Jogo de cartas Sueca no navegador: você e seu parceiro contra dois adversários, todos controlados pelo computador, com as regras clássicas.

## Como jogar

Os scripts precisam ser servidos por HTTP, então abra o jogo com um servidor local:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Depois acesse http://localhost:8765.

## Instalar como app

O jogo é um PWA: dá para instalar no computador e no celular, e ele funciona sem internet depois de aberto pela primeira vez.

- **Chrome e Edge (computador e Android):** use o botão **Instalar app** no rodapé ou o ícone de instalar na barra de endereço.
- **iPhone e iPad:** abra no Safari, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**. O botão **Instalar app** mostra esse passo a passo.

A instalação só funciona com o jogo publicado em HTTPS, ou em `localhost` para testes.

Sempre que mudar algum arquivo do jogo, aumente `VERSAO` em `sw.js`. Assim os aparelhos baixam a versão nova.

## Regras usadas

- 4 jogadores em duplas. Você joga no Sul, com o parceiro no Norte, contra Leste e Oeste.
- Baralho de 40 cartas (sem 8, 9 e 10), 10 para cada jogador. A última carta do dador é o trunfo.
- Força das cartas: Ás, 7, Rei, Valete, Dama, 6, 5, 4, 3, 2.
- Pontos: Ás 11, 7 vale 10, Rei 4, Valete 3, Dama 2. São 120 pontos por mão.
- É obrigatório seguir o naipe puxado. Sem ele, pode-se jogar qualquer carta.
- Resultado da mão: 61 a 90 pontos vale 1 jogo, 91 a 119 (capote) vale 2 e 120 (bandeira) vale 4. Com 60 a 60 é empate.
- Vence a partida a primeira dupla a somar 4 jogos.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Mesa, placar e diálogos |
| `css/estilo.css` | Visual, incluindo o layout para celular |
| `js/regras.js` | Baralho, distribuição, cartas válidas, quem ganha a vaza e pontuação |
| `js/bots.js` | Decisão dos bots, que usam só a própria mão e as cartas já jogadas |
| `js/jogo.js` | Fluxo da partida e interface |
| `js/instalar.js` | Registro do service worker e botão de instalar |
| `sw.js` | Service worker, que guarda os arquivos para uso offline |
| `manifest.webmanifest` e `icones/` | Nome, cores e ícones do app instalado |

## Licença

MIT. Veja [LICENSE](LICENSE).
