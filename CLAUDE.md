# Na Grade: guia rápido para quem vai continuar

Jogo de MMA em primeira pessoa no navegador (three.js, sem instalar nem compilar). Está jogável do começo ao fim. O detalhe de cada coisa (o que estava sendo feito, erros conhecidos, melhorias) está em **`docs/COMPLEMENTO.md`**: leia antes de mexer na luta.

## O que o dono do jogo quer

- Luta em primeira pessoa com a mecânica completa de um jogo tipo UFC. Tática e ordem do córner têm de acontecer de verdade, nunca ser enfeite.
- **Movimento natural é o que mais importa.** As reclamações foram sempre de braço torto, mão atravessando corpo e luta confusa.
- Low poly limpo, cor chapada, "só que um pouco mais detalhado". Cada lutador diferente do outro. Tudo modelado por código aqui: nada de modelo pronto do Blender ou MakeHuman.
- Proporção de corpo e categorias de peso como na vida real.
- Modos: lutar agora, carreira, academia (treinador), criar lutador, elenco e treino dos botões.
- Na carreira o lutador começa 0-0 e não se escolhe vitória nem derrota. Isso só existe no criador do elenco.
- Na carreira ele começa numa liga amadora de bairro, sabendo poucos golpes, aprende cada golpe em aula jogada no ringue com o treinador e sobe de liga até chegar na Na Grade. Nos outros modos todo mundo sabe tudo.
- Entrada, música e comemoração próprias de cada lutador.
- Tudo funciona com controle de videogame, teclado e toque.
- Nomes e marcas inventados: nada de UFC, "Octagon" ou lutador real.
- Conversa em português, curta e simples. Ele costuma usar o celular e gosta de ver fotos do resultado.

## Primeiro pedido dele: feito

**Os avisos que pulavam na tela a cada golpe saíram**: "Acertou", "Em cheio!", "Contragolpe!", "Bloqueou", "Travou", "Errou", "Longe", "Esquivou", "Pegou no rosto", "Pegou no corpo", "Você bloqueou" e parecidos, e também as frases de golpe da legenda. Não volte com texto nenhum de resultado de golpe.

- Quem conta o que aconteceu é o som (um para cada desfecho: limpo, bloqueio, canela, vento do erro), a tremida, a parada no impacto do golpe forte, o respingo, a poeira na guarda, a reação do corpo e a vibração. Fica em `handle()` e `whiff()` de `js/gfx/stage.js`, `js/core/audio.js`, `js/gfx/fx.js`, `js/gfx/stand.js` (`hit`, `miss`, `jar`) e `js/ui/pad.js`.
- Ficaram, e desligam na opção "Avisos na tela": a seta vermelha de onde vem o golpe, o aviso "Queda! Segure..." e a régua de distância.
- Ficaram as legendas que dizem algo novo: queda, posição, corte, knockdown, finalização, árbitro. As duas de defesa ("X defendeu a queda." e "X não deixou passar.") também saíram, a pedido dele: a queda defendida responde com o baque dos corpos, a torcida e a vibração; a passagem barrada no chão, com o som da pegada (claro quando é você que trava, surdo quando é o rival), a piscada da caixa de posição e um toque de vibração.
- Ninguém ouviu os sons novos nem sentiu a vibração num celular de verdade: o teste só confere que cada um toca na hora certa. Se ele reclamar de volume ou timbre, é em `js/core/audio.js`.

## Começar

O jogo inteiro está no ramo `claude/blissful-cannon-oghzn6`, com pedido de envio aberto para o `main` (nº 1). Enquanto ele não entrar, o `main` só tem o arquivo inicial.

```bash
git fetch origin claude/blissful-cannon-oghzn6 && git merge FETCH_HEAD   # se a pasta js/ não existir
python3 -m http.server 8080                                           # joga em http://localhost:8080
```

## Conferir antes de entregar (cada um leva 1 minuto ou menos)

| Comando | Confere |
| --- | --- |
| `node tests/sim.mjs 30` | cada ordem do córner muda a luta (tudo tem de dar OK) |
| `node tests/world.mjs 7 carreira` | anos de carreira sem erro (troque por `academia`) |
| `node tests/ui.mjs tests/roteiros/telas.js pasta 1280 720` | todas as telas, com foto |
| `node tests/ui.mjs tests/roteiros/clinch.js pasta 800 380 1` | botões de toque em cada posição |
| `node tests/ui.mjs tests/roteiros/semavisos.js pasta 1280 720` | nenhuma palavra de resultado de golpe na tela |
| `node tests/ui.mjs tests/roteiros/resposta.js pasta 1280 720` | cada desfecho de golpe responde por som, câmera, partícula, corpo e vibração |
| `node tests/ui.mjs tests/roteiros/cabelo.js pasta 1280 720` | aba Cabelo do criador (corte, degradê, risco), com foto |
| `node tests/ui.mjs tests/roteiros/ligacao.js pasta 1280 720` | o que se escolhe nas telas chega na luta: jeito de andar e ritual do criador, ingresso que enche a casa, rivalidade sem toque de luvas |
| `node tests/ui.mjs tests/roteiros/entrevista.js pasta 1280 720` | a entrevista no centro da grade depois da luta jogada da carreira: toque e controle, cada resposta entra uma vez só, toque duplo não pula a reação, revanche e empate, fechar e voltar (no meio e na última reação), três lutas seguidas sem pesar (também `800 380 1` e `390 844 1`; uns minutos) |
| `node tests/ui.mjs tests/roteiros/ligas.js pasta 800 380 1` | a escada de ligas da carreira, do amador de bairro até a Na Grade, com foto (uns minutos) |
| `node tests/ui.mjs tests/roteiros/aula.js pasta 800 380 1` | a aula jogada no ringue, o treino e o sparring da carreira (troque por `golpes.js` para a aba Golpes e a luta só com o que ele sabe) |
| `node tests/ui.mjs tests/roteiros/uniao.js pasta 800 380 1` | a carreira no celular depois da revisão: pausa para a aula, toque de luvas à vista, luva grande e caneleira no amador, lona da liga, conta no vermelho (troque por `saves.js pasta 1280 720` para fechar e reabrir no meio de tudo) |
| `node tests/ui.mjs tests/roteiros/descanso.js pasta 1280 720` | os dois descansam em pé depois do gongo, antes do banco (troque por `torcida.js pasta 800 380 1` para a torcida de longe no celular) |
| `node tests/textos.mjs 20` | textos da carreira: sobrenome ou notícia repetida, golpe proibido sem aviso, efeito que a tela não mostra |
| `node tools/lab/nocaute.mjs` | nenhum nocauteado voa, de perto, de longe ou no bote (tem de dar "certo") |
| `node tests/amador.mjs 20` | só a liga amadora: quanto se vence por origem e por luta, com quantas lutas sobe, quem fica preso (com `20 fraco,comum,bom 0,1,2,3` mede quem joga na mão, em cada dificuldade; uns minutos) |
| `node tests/ui.mjs tests/roteiros/amador.js pasta 800 380 1` | propostas do amador: rival que cresce, o que "viu suas lutas" e o que ele vem fazer, ajuda de custo |
| `node tools/lab/luvatela.mjs tools/lab/saida/luva` | quanto da tela a luva de quem joga ocupa, em três tamanhos de tela, e se o soco encosta |
| `node tests/golpes.mjs 40` | regras dos golpes aprendidos e equilíbrio do novato de cada origem |
| `node tools/lab/cabelos.mjs` (veja `docs/CABELO.md`) | folha de fotos de todos os cortes, de quatro lados |
| `node tools/lab/entradas.mjs pasta nome vegas,gym 0.3` | a cerimônia inteira e o pulo em cada batida terminam no estado certo (troque os nomes das arenas) |
| `JT=120 TMO=900 bash tools/lab/juntas.sh nome lutas:21,33` | mede cada junta contra o limite de gente (braço e perna virando errado) e filma o pior caso |
| `bash tools/lab/cz.sh nome "21\|7"` | filme quadro a quadro de uma luta em `tools/lab/saida/rm.jpg` |
| `MT=40 bash tools/lab/mt.sh m 21 33` | mede braço atravessando, tranco e pé escorregando |
| `node tools/lab/pegada.mjs "kim\|side\|a,rnc\|back\|a" REF,PES` | nota de cada finalização: mão que chega na pegada, braço dentro de corpo, junta e pulo (sem nada, roda tudo e demora) |
| `node tools/lab/fim3.mjs` | três nocautes seguidos: árbitro, perdedor e vencedor sem perna torta nem tranco (tem de dar "certo"); tirinha de qualquer pose com `tools/lab/festa.mjs` (complemento, 6e) |

**Olhe sempre o filme quadro a quadro.** Número bom com movimento feio já aconteceu, e o contrário também.

## Onde mexer

| Assunto | Arquivo |
| --- | --- |
| Regras da luta, golpes, rival | `js/sim/fight.js`, `data.js`, `ai.js` |
| Luta em pé (guarda, passo, soco, chute) | `js/gfx/stand.js`, `contact.js` |
| Clinch, quedas, chão, finalização | `js/gfx/duo.js`, `bind.js`, `ride.js`, `grips.js`; briga e batida da finalização em `struggle.js` |
| Nocaute e queda do corpo | `js/gfx/falls.js`, `ragdoll.js` |
| Corpo, rosto, roupa | `js/gfx/human.js`, `looks.js`, `gear.js`, `tattoo.js`, `tools/sculpt` |
| Mãos e luvas | `js/gfx/hands.js`, `fingers()` de `pose.js`; confira com `tools/lab/maos.mjs` (complemento, 7b) |
| Planos do tronco, braço, canela e pé; mão e luva | `tools/sculpt/tronco.mjs`, `planos.mjs`; `js/gfx/hands.js` (seções 7b e 7c do complemento) |
| Cabelo (65 cortes, degradê, risco, mechas) | `js/gfx/hair.js`, `tools/sculpt/hair.mjs`, `hairkit.mjs`; guia em `docs/CABELO.md` |
| Arenas e torcida | `js/gfx/arena.js`, `places.js`, `crowd.js` |
| Câmera, juiz, entrada, comemoração | `js/gfx/stage.js`, `show.js`, `entrance.js`, `cast.js` (equipe, cinegrafista, bandeira) |
| Entrevista no centro da grade | `js/gfx/interview.js` (cena), `js/ui/entrevista.js` (painel e respostas); seção 6f do complemento |
| Telas e botões | `js/ui`, `css/game.css` |
| Carreira e academia | `js/world` (ligas em `data.js`, golpes aprendidos em `golpes.js`), `js/ui/career.js`, `aula.js` (aula no ringue), `gym.js`; mapa nas seções 9 a 11 do complemento |

## Por onde continuar

Já feitos: golpes agarrados em pé, volta do golpe pelo caminho da ida, trocas de posição dos pesos-pesados, as seis finalizações com pegada de verdade e os dois fazendo força (o que sobrou de cada um está na seção 3 do complemento).

1. Finalizações, só restos: a guilhotina saindo da nuca, com corpos de tamanho diferente, ainda afunda a mão no ombro do outro por uns 0,3 s; a pele do ombro torce em três pegadas; o juiz encosta um pouco demais por alguns quadros.
2. Clinch: na troca para as costas o braço ainda dá uma volta larga; alto contra baixo ainda força a pose.
3. Cansaço ainda discreto quando os dois não param de bater.
4. Provar num celular de verdade: som, vibração e velocidade nunca foram conferidos fora do navegador de teste.
5. Depois, conteúdo novo: a lista de ideias está no complemento.
