# Na Grade: guia rápido para quem vai continuar

Jogo de MMA em primeira pessoa no navegador (three.js, sem instalar nem compilar). Está jogável do começo ao fim. O detalhe de cada coisa (o que estava sendo feito, erros conhecidos, melhorias) está em **`docs/COMPLEMENTO.md`**: leia antes de mexer na luta.

## O que o dono do jogo quer

- Luta em primeira pessoa com a mecânica completa de um jogo tipo UFC. Tática e ordem do córner têm de acontecer de verdade, nunca ser enfeite.
- **Movimento natural é o que mais importa.** As reclamações foram sempre de braço torto, mão atravessando corpo e luta confusa.
- Low poly limpo, cor chapada, "só que um pouco mais detalhado". Cada lutador diferente do outro. Tudo modelado por código aqui: nada de modelo pronto do Blender ou MakeHuman.
- Proporção de corpo e categorias de peso como na vida real.
- Modos: lutar agora, carreira, academia (treinador), criar lutador, elenco e treino dos botões.
- Na carreira o lutador começa 0-0 e não se escolhe vitória nem derrota. Isso só existe no criador do elenco.
- Entrada, música e comemoração próprias de cada lutador.
- Tudo funciona com controle de videogame, teclado e toque.
- Nomes e marcas inventados: nada de UFC, "Octagon" ou lutador real.
- Conversa em português, curta e simples. Ele costuma usar o celular e gosta de ver fotos do resultado.

## Primeiro pedido dele, ainda por fazer

**Tirar os avisos que pulam na tela a cada golpe**: "Acertou", "Em cheio!", "Contragolpe!", "Bloqueou", "Travou", "Errou", "Longe", "Esquivou", "Pegou no rosto", "Pegou no corpo", "Você bloqueou" e parecidos. Ele não quer nada disso.

- Saem de `on(e)` em `js/ui/hud.js`, na parte dos eventos `hit` e `miss` (as chamadas de `this.pop`).
- A legenda no alto da tela repete a mesma coisa ("acertou em cheio!", "entrou limpo!"): são as frases de golpe em `js/ui/calls.js` (`big`, `cnt`, `leg`, `body`). Tire do texto também. As de queda, posição e corte dizem algo novo: confirme com ele se ficam.
- Sem o texto, quem conta que o golpe pegou é o som, a tremida, o respingo e a reação do corpo. Reforce isso se a luta ficar sem resposta.
- A seta vermelha que mostra de onde vem o golpe ele não citou: não mexa sem perguntar.

## Começar

O jogo inteiro está no ramo `claude/elegant-cray-qbsz1h`. O `main` só tem o arquivo inicial.

```bash
git fetch origin claude/elegant-cray-qbsz1h && git merge FETCH_HEAD   # se a pasta js/ não existir
python3 -m http.server 8080                                           # joga em http://localhost:8080
```

## Conferir antes de entregar (cada um leva 1 minuto ou menos)

| Comando | Confere |
| --- | --- |
| `node tests/sim.mjs 30` | cada ordem do córner muda a luta (tudo tem de dar OK) |
| `node tests/world.mjs 7 carreira` | anos de carreira sem erro (troque por `academia`) |
| `node tests/ui.mjs tests/roteiros/telas.js pasta 1280 720` | todas as telas, com foto |
| `node tests/ui.mjs tests/roteiros/clinch.js pasta 800 380 1` | botões de toque em cada posição |
| `bash tools/lab/cz.sh nome "21\|7"` | filme quadro a quadro de uma luta em `tools/lab/saida/rm.jpg` |
| `MT=40 bash tools/lab/mt.sh m 21 33` | mede braço atravessando, tranco e pé escorregando |

**Olhe sempre o filme quadro a quadro.** Número bom com movimento feio já aconteceu, e o contrário também.

## Onde mexer

| Assunto | Arquivo |
| --- | --- |
| Regras da luta, golpes, rival | `js/sim/fight.js`, `data.js`, `ai.js` |
| Luta em pé (guarda, passo, soco, chute) | `js/gfx/stand.js`, `contact.js` |
| Clinch, quedas, chão, finalização | `js/gfx/duo.js`, `bind.js`, `ride.js`, `grips.js` |
| Nocaute e queda do corpo | `js/gfx/falls.js`, `ragdoll.js` |
| Corpo, rosto, cabelo, roupa, luva | `js/gfx/human.js`, `looks.js`, `gear.js`, `tattoo.js`, `tools/sculpt` |
| Câmera, juiz, entrada, comemoração | `js/gfx/stage.js`, `show.js`, `entrance.js` |
| Telas e botões | `js/ui`, `css/game.css` |
| Carreira e academia | `js/world`, `js/ui/career.js`, `gym.js` |

## Por onde continuar

1. O primeiro pedido, ali em cima.
2. Terminar os golpes agarrados em pé que ainda são improvisados (lista e receita no complemento).
3. Fazer a volta do golpe usar o mesmo caminho da ida, para a mão não raspar na cabeça.
4. Corrigir as trocas de posição mais feias dos pesos-pesados.
5. Depois, detalhe visual e conteúdo novo: a lista de ideias está no complemento.
