# Complemento: em que pé está, erros conhecidos e o que melhorar

O `CLAUDE.md` é o resumo. Aqui está o que não dá para descobrir só lendo o código.

## 1. O que eu estava fazendo quando parei

A última reclamação foi: "os personagens ainda têm movimentos estranhos". A solução que funcionou foi trocar golpe improvisado por **pose e caminho calculados**, em que o computador acha antes um movimento sem um corpo atravessar o outro.

| Golpe agarrado em pé | Situação |
| --- | --- |
| Clinch: cotovelada e soco curto (os dois lutadores) | pronto |
| Muay thai: joelhada no rosto e cotovelada de quem domina | pronto |
| Muay thai: soco curto de quem domina | ainda improvisado |
| Pelas costas: soco na costela | pronto |
| Joelhada no corpo (clinch, muay thai e costas) | **falta**, ainda improvisada |
| Soco de quem está com a nuca puxada | **falta**, ainda improvisado |
| Cotovelada para trás de quem foi pego pelas costas | **falta**; o cotovelo para a uns 17 cm da cabeça |

Como fazer os que faltam:

- `pound()` em `js/gfx/duo.js` toca o golpe calculado, mas só de quem domina (papel A). Para o soco de quem está com a nuca puxada e a cotovelada para trás, precisa aceitar também o papel B.
- `ON` em `js/gfx/grips.js` diz o que nunca solta durante o golpe. Na joelhada o pé direito tem de ficar livre, então ela precisa de uma lista própria, sem esse pé. `grips()` escolhe a lista pelo nome da posição: dá para criar uma exceção por golpe.
- Alvos que eu ia usar: joelho direito na barriga (`B.bel`, frente) no clinch e no muay thai; joelho direito atrás da coxa (`B.thr`, lado de trás) pelas costas; punho esquerdo na barriga (`A.bel`) para quem está com a nuca puxada. Na cotovelada para trás, use o cotovelo do lado em que está a cabeça de quem agarra.
- Joelhada na cabeça saindo do clinch comum foi retirada: dava um tranco enorme. Agora ela só sai com a nuca puxada, como na luta de verdade. A lista de golpes por posição é `CLST` em `js/sim/data.js`.

## 2. Receita de uma pose nova

```bash
H="--import ./tools/pose/hook.mjs"; M=tools/pose/dados/medidas.json; G=tools/pose/guides.json
# 1. descreva a pose e os encaixes em js/gfx/grips.js e teste (custo até 0,15 é bom; mostra o que atravessa)
node $H tools/lab/rep.mjs nome 40
# 2. calcule com mais sorteios e grave em js/gfx/poses.js
node $H tools/pose/bake.mjs $M nome 60 > /tmp/p.json && node tools/pose/add.mjs /tmp/p.json
# 3. caminho até ela (o meio do golpe vem de armed() em tools/pose/ways.mjs). Bom: nota até 1,5 e "entra" até 3 cm
NN=10 PIOR=1 node $H tools/pose/band.mjs $M $G /tmp/c.json "clinch>clinch_kb" 20 3
# 4. veja a tira
node tools/pose/strip.mjs /tmp/c.json /tmp/c.jpg lado,quina 11 168 150 2.8 0.95
# 5. guarde com os outros e empacote (o pacote lê a pasta inteira, nunca apague os que já estão lá)
cp /tmp/c.json tools/pose/dados/caminhos/clinch_kb.json && node tools/pose/pack.mjs tools/pose/dados/caminhos $G
# 6. ligue em HIT (js/gfx/duo.js) e filme dentro do jogo
bash tools/lab/gc.sh teste "clinch|cKnee|0"
```

## 3. Erros conhecidos, do pior para o menor

Medidos com as ferramentas de `tools/lab`. Custo é o quanto o encaixe da dupla está forçado: até 3 passa despercebido.

1. **Volta da cotovelada e do soco no clinch.** Na ida a mão só encosta, mas na volta entra de 8 a 10 cm na cabeça ou no peito, porque o corpo volta direto para a pose parada. Tocar o caminho ao contrário deve resolver.
2. **Joelhada no corpo no clinch:** custo 5 a 8, os corpos dão um pulinho.
3. **Pesos-pesados** têm mais trocas forçadas que os outros. Piores: da lateral e da montada para o katagatame ou triângulo de mão (custo perto de 10), costas para montada (8,6), guarda para lateral (7,9).
4. **Tamanhos muito diferentes:** a joelhada no rosto entre pesados e a cotovelada do baixinho no alto param a uns 22 cm do alvo.
5. **Costas para em pé** tem um pico de custo 43 no meio. No filme parece liso, por isso deixei.
6. **Pé patinando** aparece em 26% a 45% do tempo no medidor, com pior caso de 8 cm, quase sempre em quedas e trocas. Não investiguei a fundo.
7. **Braço encostando demais no rival** em 8% a 23% do tempo, conforme a luta; pior caso perto de 15 cm.
8. **Soco de quem está por baixo no chão** (`gUp`) ainda é improvisado, e é o único golpe que ele tem.
9. **Lista de ordens do treinador** em janela baixa corta as últimas ordens. Rola com o dedo, mas nada avisa.
10. **Fotos do elenco** aparecem como quadrado vermelho por um instante até carregar.

Desempenho em computador com o freio de 4 vezes: cerca de 12 ms por quadro no chão e 2 ms em pé (só a conta do processador).

## 4. O que dá para melhorar

Ideias minhas, nada disso foi começado.

**Luta**
- Encostar o rival na grade: hoje a grade só segura o corpo, sem pose própria. Falta clinch na grade e levantar apoiado nela.
- Golpes especiais: cotovelada e chute giratórios, soco voador, joelhada voadora.
- Por baixo: cotovelada da guarda, chute para cima e mais raspagens.
- Mais finalizações: omoplata, chave de perna, estrangulamentos de frente.
- Cansaço visível: respiração, guarda caindo, passo pesado, perna mancando depois de muitos chutes baixos.
- Reações de golpe mais variadas para o mesmo soco não parecer repetido.

**Visual**
- Peito, costas e barriga com planos maiores e mais limpos: hoje há triângulos pequenos demais.
- Mãos e pés mais bem formados, principalmente os dedos na luva aberta e a mão em primeira pessoa.
- Público com silhuetas e gestos diferentes, celulares acesos, bandeiras. Equipe do córner e cinegrafista junto da grade.
- Mais diferença entre as arenas e luz de entrada com cara de cada lutador.

**Conteúdo**
- Encarada na pesagem, rivalidade que cresce, lesão que muda a preparação.
- Torneio, e duas pessoas na mesma tela com dois controles.

## 5. Como a luta desenhada funciona

- `js/sim` decide tudo sem gráfico e sempre igual para a mesma semente. `js/gfx` só mostra.
- Em pé, cada lutador se anima sozinho (`stand.js`) e `contact.js` impede de atravessar.
- Agarrados, `duo.js` manda nos dois. Papel A é quem domina. `ride.js` toca o caminho calculado e `bind.js` corrige na hora para o tamanho real dos dois corpos.
- No clinch de frente os dois são iguais: quem bate ou tenta algo vira o papel A (`etop()`). Trocar de papel não pode mexer o corpo.
- Agarrados em pé, um bate de cada vez: a resposta fica na fila e sai logo depois (`strike()` em `fight.js`).

Armadilhas que custaram tempo:

- Braço totalmente esticado gira ao contrário: deixe pelo menos 20 a 30 graus de dobra.
- Caminho bonito na tira pode ficar ruim no jogo: filme sempre dentro do jogo e com outros corpos (`tools/lab/pares.sh` tem pesado, mulher e alto contra baixo).
- Nas ferramentas escreva `0.4`, nunca `.4`.
- No máximo 3 navegadores de teste ao mesmo tempo, senão os tempos estouram.
- Nas fotos de teste os avisos ficam parados na tela porque o tempo é simulado. Não é defeito.

## 6. Ferramentas de `tools/lab`

Saídas em `tools/lab/saida` (fora do git). As que fazem filme juntam tudo em `rm.jpg`.

| Ferramenta | Para quê |
| --- | --- |
| `cz.sh nome "semente\|segundo"` | filme de um momento de uma luta de verdade |
| `gc.sh nome "clinch\|cElbow\|0"` | golpe agarrado em pé (0 = quem domina, 1 = o outro) |
| `gs.sh nome "mount\|gPunch\|0"` | golpe no chão |
| `tr.sh nome "guard\|0\|half\|1.2"` | troca de posição; `half*` é feita por quem está embaixo |
| `tds.sh nome "double\|3\|s"` | tentativa de queda defendida |
| `end.sh nome "mount\|KO\|3"`, `kd.sh`, `kb.sh` | fim de luta, golpe que derruba, golpe no corpo ou na perna |
| `mt.sh`, `costs.sh` | medidor da luta inteira; custo de todas as trocas |
| `cels.mjs`, `cel.mjs` | mede os golpes agarrados em pé, resumo ou quadro a quadro |
| `dbg.mjs semente de até` | o que a dupla está fazendo a cada quadro |
| `perf.mjs`, `subsim.mjs` | desempenho; equilíbrio da finalização |

## 7. Sobras para limpar

`key()` e `closest`/`cp` em `duo.js`; em `holds.js`, `HUG`, parte de `WAY`, `DROP.k`, `SUB.k`, `LIMP` e os golpes de `BLOW` que já têm caminho calculado; `tools/pose/guides.mjs`. Confira o uso antes de apagar: `Solo` ainda usa `KNEELUP`, `GETUP`, `STANCE` e `DOWN`, e `gUp` ainda usa `BLOW`.

## 8. Carreira: o lutador novo sabe poucos golpes e aprende

- **Onde fica.** Cada lutador da carreira tem `dom = { técnica: 0 a 100 }` na ficha (vai no save). Abaixo de 40 o golpe não sai e o botão de toque some; de 40 a 69 sai cru (10% a 25% mais lento, gasta mais fôlego, piora cansado); com 70 está afiado. **Sem `dom` o lutador sabe tudo afiado**: elenco, lutar agora, academia, treino dos botões e carreira salva antes disso continuam iguais.
- **A lista.** `TEC`, `TOF` e `OPTT` no fim de `js/sim/data.js`: 48 técnicas em boxe, chutes e clinch, quedas e jiu-jitsu, três degraus. Intermediário pede o fundamento afiado; avançado pede o intermediário afiado e o treinador da área ou um camp.
- **Aprender.** `js/world/golpes.js`: começo por origem, aula (ação da semana, um golpe escolhido na aba Golpes, jogada no ringue ou deixada com o treinador), treino da modalidade (leva junto o que está em andamento), sparring e luta (pelo que deu certo). **Cada golpe tem uma aula por semana** (`c.au`) e repetir o treino da mesma modalidade na semana ensina metade, depois um quarto (`c.tr`, `Golpes.repete`): um fundamento novo afia em 4 a 6 semanas, o avançado leva meses.
- **Na luta.** `Fighter.can()` e `raw()` em `js/sim/fight.js`; a IA escolhe só entre o que sabe (`pickKnown` em `js/sim/ai.js`). O rival novato também tem ficha. Ninguém fica sem resposta: jab, direto, bloquear, levantar, escapar de finalização e defender queda existem desde o começo.
- **Conferir.** `node tests/golpes.mjs 40` (regras e equilíbrio de cada origem contra os primeiros rivais), `node tests/world.mjs 7 carreira` (ritmo em 3 anos; `antiga` = carreira sem ficha) e `node tests/ui.mjs tests/roteiros/golpes.js pasta 1280 720` (tela, toque com `800 380 1`, luta jogada e save antigo).
- **Aula no ringue.** `js/ui/aula.js`. O jogador escolhe o golpe na aba Golpes (ou a aula sugerida) e decide: ir para o ringue ou deixar com o treinador. No ringue (arena `gym`, roupa de treino) o parceiro mostra o golpe devagar, visto de fora, com o treinador falando duas dicas; depois são 4 passos jogados com barra e limite de tempo. São 4 moldes (`molde()`): golpe (aparador, no corpo, ele reage, valendo), defesa (devagar, no ritmo, sem aviso, valendo), queda ou posição (sem resistência, ele segura, ele reage, valendo) e finalização. No fim o treinador diz UMA frase com número tirado do que o jogador fez (`frase()`). Nenhum aviso de resultado de golpe.
- **Quanto rende.** `Golpes.nota(feito, limpo)`: de 0,85 a 1,45 para quem faz tudo (fundamento ganha de 15 a 26 de domínio), proporcional para quem sai no meio, nada (e o treino não é gasto) para quem sai sem fazer. Deixar com o treinador vale 0,7 (`AUTO`). Cansaço e lesão são os de `DRILLS.aula`.
- **Treino da semana.** `DRILLS` de `js/world/data.js` marca com `ring` o que é no ringue da academia. Boxe, muay thai, wrestling e jiu-jitsu podem ser jogados (`sessao()`: um passo curto para cada golpe da pauta, até 4, crus primeiro) e rendem até 50% a mais (`Golpes.notaTreino`). Sparring leve (`sparl`: 1 minuto, bate menos, risco baixo) e duro (o de antes; o segundo da semana dobra o risco, `c.hs`). Com o rival estudado (`c.tape` de 34 para cima), o parceiro do sparring jogado entra com o estilo e o plano dele.
- **Aula zero.** Carreira nova começa com `c.zero = 0`: a tela chama para o ringue (jab, direto e guarda), não gasta treino e pode pular. Carreira antiga não tem o campo e nunca vê.
- **Treinador no ringue.** O palco não foi mexido: durante a sessão `ringue()` troca `st.ref` por `st.coach` (o corpo do treinador anda no lugar do juiz) e destroca no fim. Se o palco mudar esses nomes, a aula segue sem o treinador (está em `try`). Na demonstração somem a régua, a barra de finalização e os botões de toque (classe `au-d` no `body`).
- **Parceiro.** É o `Dummy` de `js/ui/learn.js`, com modos novos: `manopla` (aparador), `golpe` (bate uma lista no ritmo), `deixa` (fecha, solta o jab e abre), `cobre`, `foge`, `bate`, `sai` e `res` (resiste à finalização).
- **Conferir a aula.** `node tests/ui.mjs tests/roteiros/aula.js pasta 1280 720` (e `800 380 1`, `390 780 1`): um robô (`tests/roteiros/lib/robo_aula.js`) aperta os botões e joga aula zero, aula, treino e sparring; confere ganho, tempo, texto proibido, toque, tecla e controle. `node tests/ui.mjs tests/roteiros/aulas_todas.js pasta 1280 720` joga a aula de cada um dos 48 golpes até o fim (o parceiro é sorteado: vale rodar duas vezes).
- **Falta.** Os rivais novatos não aprendem com o tempo. Na demonstração quem faz o golpe é o parceiro, não o treinador. O sparring automático não usa o plano do rival estudado. Ninguém jogou a aula com a mão num celular de verdade: o robô acerta fácil, a dificuldade dos passos "ele reage" e "valendo" precisa de gente.

## 9. Carreira: a escada de ligas

- **Os degraus.** `LIGAS` no fim de `js/world/data.js`, e o degrau do jogador em `c.lg`: 0 Copa Galpão (amador), 1 Circuito Maré Alta (regional), 2 Liga Brasa (nacional), 3 Noite do Contrato (uma luta), 4 Na Grade. **Carreira salva sem `c.lg` está na Na Grade** e não vê nada disto (`lgOf` em `js/world/career.js`, `esc5()` em `js/ui/career.js`). Cada linha da tabela diz nível dos rivais, bolsa, intervalo, arenas, parte do custo semanal, peso da fama, ingresso e regras.
- **Rivais e propostas.** `Career.base()` monta as propostas dos degraus 0 a 3 com rivais gerados na hora (`Career.rival()`: nível exato, cartel e estilo próprios, ficha de golpes crua de `Golpes.rival`). São sempre três, do mais fácil ao mais duro, e sobem com as vitórias na liga (`c.lw`). No regional e no nacional, com 2 vitórias e vindo de vitória, aparece a disputa do cinturão da liga (5 rounds); o campeão só recebe defesa. O cinturão da liga fica em `c.lb` e não mexe no ranking nem no cinturão da Na Grade (`w.apply` recebe `title: 0`).
- **Regras por degrau.** `Career.sim()` devolve `{ roundSec, dmg, ban }` e a luta recebe isso em `bout({ sim })`. Amador: round de 180 s, dano 0,75 (luva grande e caneleira), sem cotovelada nem joelhada na cabeça, sem corte de peso, sem entrada com música. O proibido entra como `ban` no motor (`Fighter.can()` em `js/sim/fight.js`): o golpe não sai, a IA não escolhe e o botão de toque some, igual a golpe que ele não sabe. `Career.regras()` é a frase dita na proposta, na tela antes da luta, no carregamento e na ficha dos dois lutadores.
- **Subir e descer.** Tudo em `Career.result()` e `Career.climb()`. Amador: 4 vitórias, ou 3 com 2 por nocaute ou finalização; o cartel amador vai para `c.am` e o profissional começa em 0-0. Regional: cinturão e 1 defesa, ou olheiro em 100. Nacional: cinturão, ou olheiro em 100. Noite do Contrato: nocaute ou finalização dá contrato; por decisão só com o olheiro em 75; quem perde ou não convence volta para a Liga Brasa com o olheiro em 55. Na Grade: três derrotas seguidas (`c.dl`) devolvem à Liga Brasa com o olheiro em 35, a não ser o campeão. `Career.falta()` escreve o que falta, e a tela mostra isso na Semana, na aba Liga e nas propostas.
- **Olheiro.** `c.ol` de 0 a 100 por degrau, pontos em `OLH` (`js/world/data.js`): vitória +18, nocaute ou finalização +10, no 1º round +4, cada 3 vitórias seguidas +5, rival dos mais fortes da liga +5, ingressos vendidos até +6, derrota -15, falhar na balança -10. A última anotação fica em `c.oln` e aparece depois da luta e na aba Liga.
- **Dinheiro.** Custo semanal vezes `cost` da liga (0,3 no amador e no regional, 0,6 no nacional). Amador paga R$ 150 de ajuda de custo. `DRILLS.bico` (R$ 400 a 600, degraus 0 e 1, **um por semana**: `c.bw`) e `DRILLS.tix` (vender ingressos, degraus 0 a 2, só com luta marcada) ficam no lugar de mídia e patrocínio, que volta no degrau 3 valendo um quarto (`mk`). Cada luta tem uma **cota de ingressos** (`tk[2]`: 60 no amador, 150 no regional, 300 no nacional; `Career.cota()`): vendida a cota, o botão trava. Sem a cota e o limite do bico, quem não treinava juntava R$ 400 mil em três anos só vendendo ingresso. A **fama tem teto por liga** (`hc`: 20, 35, 60, 70): antes o lutador chegava a 100 de fama ainda no regional e o patrocínio da Noite do Contrato pagava cinco vezes a bolsa. Carreira nova começa com R$ 4.000 e 150 fãs.
- **Só na Na Grade.** Ranking, cinturão, bônus da noite, contrato e renovação, propostas de outra categoria e pedir rival ou aumento na entrevista. Entrevistas, redes e notícias usam o nome da liga (`x.lg` em `js/world/talk.js`).
- **Conferir.** `node tests/world.mjs 7 carreira` imprime a linha `escada:` (quando subiu, lutas por degrau, bicos, caixa mínimo) e falha se as regras não chegam ao motor, se o olheiro ou a bolsa saem errados ou se o cartel amador se mistura; `SEMBICO=1` na frente tira o bico do jogador simulado; `PREGUICA=1` é o jogador que nunca treina (só bico, ingresso e descanso), para ver a carreira que não chega lá e o dinheiro de quem só quer juntar. `node tests/ui.mjs tests/roteiros/ligas.js pasta 1280 720` (e `800 380 1`) anda a escada inteira na tela, joga uma luta amadora de verdade e abre uma carreira antiga.
- **Números medidos** (12 sementes, 3 anos, jogador que treina): todos chegaram à Na Grade, com 12 a 20 lutas (mediana 15) e 62 a 102 semanas; 5 dos 12 foram dispensados depois (três derrotas seguidas) e voltaram para a Liga Brasa. Caixa ao virar profissional de R$ 0,8 mil a 3,3 mil; ao chegar à Liga Brasa de R$ 5 mil a 12 mil; ao assinar com a Na Grade de R$ 20 mil a 60 mil. O caixa só ficou negativo em 1 das 12 (1 semana). Jogador que nunca treina (6 sementes): em três anos, 1 ficou no regional, 3 pararam na Liga Brasa e 2 chegaram à Na Grade e foram dispensados; terminam com R$ 50 mil a 150 mil, quase tudo de bico e bolsa.
- **Falta.** O desenho no centro da lona ainda é o da Na Grade em qualquer liga (é do palco, `js/gfx`); o nome da noite escrito na lona já é o da liga. Luva grande e caneleira do amador são só regra (dano menor), não aparecem no corpo. A regra "sem golpe na cabeça no chão nas primeiras lutas amadoras" não foi feita. Os rivais das ligas de base são gerados a cada proposta: não há elenco fixo por liga, só o rival declarado volta. Ninguém jogou a escada inteira com a mão: o ritmo de 12 a 20 lutas vem da simulação.
