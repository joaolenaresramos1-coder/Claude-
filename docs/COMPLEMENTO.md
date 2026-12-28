# Complemento: em que pé está, erros conhecidos e o que melhorar

O `CLAUDE.md` é o resumo. Aqui está o que não dá para descobrir só lendo o código.

## 1. O que eu estava fazendo quando parei

A última reclamação foi: "os personagens ainda têm movimentos estranhos". A solução que funcionou foi trocar golpe improvisado por **pose e caminho calculados**, em que o computador acha antes um movimento sem um corpo atravessar o outro.

| Golpe agarrado em pé | Situação |
| --- | --- |
| Clinch: cotovelada e soco curto (os dois lutadores) | pronto |
| Muay thai: joelhada no rosto e cotovelada de quem domina | pronto |
| Muay thai: soco curto de quem domina | pronto: a mão esquerda larga a nuca, o cotovelo desce colado e o punho entra na costela |
| Pelas costas: soco na costela | pronto |
| Joelhada no corpo (clinch, os dois lutadores; muay thai e costas, quem domina) | pronto |
| Volta dos golpes prontos acima | pronto: o caminho da ida tocado ao contrário, também quando o golpe é cortado no meio |
| Soco de quem está com a nuca puxada | pronto: dobrado, solta a mão esquerda do quadril do outro e bate de baixo para cima na barriga |
| Cotovelada para trás de quem foi pego pelas costas | pronto: gira o tronco para o lado da cabeça de quem agarra e o cotovelo esquerdo sobe até o rosto; a direita segura as mãos dele na cintura |

| Golpe no chão | Situação |
| --- | --- |
| De cima: soco, martelada, cotovelada e soco no corpo (lateral, guarda, meia-guarda, montada) | pronto: pose e caminho calculados, e a volta refaz o caminho da ida (antes era uma mistura reta, e na lateral a mão da cotovelada cruzava o próprio peito) |
| De cima, pelas costas | pose e caminho calculados; a volta ainda é a mistura reta (pelo caminho o braço empurra a cabeça do rival) |
| Soco da guarda | refeito: o antebraço chega menos a pique e o ombro não gira mais além do que gente gira |
| De baixo (`gUp`), na lateral, meia-guarda, montada e pelas costas | pronto: pose e caminho calculados (`side_ul`, `half_ul`, `mount_ul`, `back_ur`); a luva chega no rosto nos quatro pares |
| De baixo (`gUp`), na guarda, ou quando o de cima está de tronco erguido ou batendo | improvisado (`blow()`): com o tronco do rival erguido o rosto fica longe do caminho calculado |

Todos os golpes agarrados em pé agora têm pose e caminho calculados. Como funciona, para fazer outro:

- `pound()` em `js/gfx/duo.js` toca o caminho `posição>posição_golpe`. O nome do golpe vem de `HIT` (quem domina, papel A) ou de `HITB` (quem não manda, papel B: `thai.cPunch = 'lb'`, `cback.cElbow = 'el'`). Os papéis não trocam: `qb` é quem bate e só muda qual caminho é tocado. Se os dois batem em seguida, vale quem ainda não acertou.
- Golpe do papel B: em `tools/pose/ways.mjs` a armação leva `of: 1` (quem arma é o B), e a pose em `grips.js` descreve o lado `B:`. O braço esquerdo de quem bate entra em `LEFT` (duo.js) para fechar o punho certo.
- `ON` em `js/gfx/grips.js` diz o que nunca solta durante o golpe. `grips()` procura primeiro a lista do golpe (`ON.clinch_kb`, `ON.thai_kb`, `ON.cback_kb`, `ON.thai_kr`: sem o pé direito de quem bate; `ON.thai_bl`, `ON.thai_lb`, `ON.cback_el`: sem a mão que bate e com as outras pegadas firmes) e só depois a da posição.
- Na joelhada, `ride()` e `kq()` recebem `fre: 'r'`: só o pé direito de quem bate segue o caminho, os outros três ficam plantados. Sem isso o pé de apoio patina 4 a 14 cm.
- No muay thai, `NAPE` (grips.js) prende a cabeça de quem está com a nuca puxada ao peito do outro durante o soco: sem isso os dois se levantam na hora de bater.
- Joelhada na cabeça saindo do clinch comum foi retirada: dava um tranco enorme. Agora ela só sai com a nuca puxada, como na luta de verdade. A lista de golpes por posição é `CLST` em `js/sim/data.js`.

## 2. Receita de uma pose nova

```bash
H="--import ./tools/pose/hook.mjs"; M=tools/pose/dados/medidas.json; G=tools/pose/guides.json
# 1. descreva a pose e os encaixes em js/gfx/grips.js e teste (custo até 0,15 é bom; mostra o que atravessa)
node $H tools/lab/rep.mjs nome 40
# 2. calcule com mais sorteios e grave em js/gfx/poses.js
node $H tools/pose/bake.mjs $M nome 60 > /tmp/p.json && node tools/pose/add.mjs /tmp/p.json
# 2b. só um ajuste numa pose já gravada? retoca.mjs parte dela e não troca o lado dos braços (o sorteio do bake pode cruzar os braços)
node $H tools/pose/retoca.mjs $M nome > /tmp/p.json && node tools/pose/add.mjs /tmp/p.json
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

1. **Cotovelada do clinch, o que sobrou:** a causa do braço dentro da cabeça é `free()` em `bind.js`: logo depois do golpe ele troca de solução e mistura as duas em linha reta, junta por junta, e a mistura passa por dentro da cabeça. A armação ficou mais aberta (`CLIN.er` em `tools/pose/ways.mjs`) e a pose ganhou meta de dobra do cotovelo, com isso entre pesados a volta caiu de 17 para 7 cm no pior de 24 instantes (ainda aparece 11 num deles) e a ida de 12 para 9 a 12. Entre mulheres, com a mais baixa batendo, o custo caiu de 4,9 para 1,9 e a batida de 14 para 4 cm, mas a volta piorou na média (de 5 para 10 cm). No alto contra o baixo o custo ainda é 4 a 6 (era até 8) e o cotovelo entra 9 a 12 cm. A armação nova torce a pele do ombro 19 graus além do limite por um instante. Proibir a troca de solução, ou recusar a troca que atravessa o corpo, foi testado e piora tudo (custo 5 a 13). O conserto de verdade é a mistura da troca desviar do corpo, em `free()`.
2. **Soco curto do muay thai, soco com a nuca puxada e cotovelada para trás, o que sobrou:** entre mulheres o cotovelo de quem está preso pelas costas entra até 10 cm na cabeça num quadro só, na batida (depois fica em 2); entre pesados a mão que bate encosta 4 cm no próprio peito. O corpo chega dois ou três quadros depois da hora do golpe (em `cels.mjs`, "alvo" é medido na hora e "perto" é o mais perto que chega). Se uma troca de posição começa enquanto o golpe arma, o golpe é abandonado sem bater (luta 33, 82,8 s); se o rival responde na hora da batida, a volta é cortada (tranco de 12 a 19 cm por quadro, igual aos outros golpes).
3. **Joelhada agarrada, o que sobrou:** no alto contra o baixo o custo é 3,1 e 3,7 (era 9,2). Quando os dois batem quase juntos no clinch, o segundo agora espera o primeiro recolher (`busy()` em `duo.js`; a volta do primeiro anda 1,3 vez mais depressa): a coxa passava 20 graus do limite em 4,9% do tempo de golpe no clinch e passa 9 graus em 1,5%. Sobrou, nesses dois golpes juntos, um giro brusco de até 15 graus num quadro e a pele do ombro 23 graus além do limite por um instante. Na cotovelada do muay thai a cabeça de quem leva desce 22 cm de uma vez: é da pose (`thai_er` põe a cabeça a 99 cm, a pegada parada a 122) e não foi refeita. Se a queda ou a separação começa no meio da joelhada, há um tranco de 12 a 23 cm por quadro (`corta.mjs`). No muay thai o pé que sobe anda 20 a 25 cm num quadro.
4. **Pesos-pesados** têm mais trocas forçadas que os outros. Piores: da lateral e da montada para o katagatame ou triângulo de mão (custo perto de 10), costas para montada (8,6), guarda para lateral (7,9).
5. **Tamanhos muito diferentes:** a cotovelada do baixinho no alto, no clinch, chega atrasada (16 cm na hora do golpe, 5 a 6 logo depois), e a joelhada no rosto entre pesados fica a 12 cm na hora e a 8 logo depois (era 23). Pelas costas, com o alto atrás, as cabeças subiam 14 a 22 cm no golpe: agora o tronco guarda o desvio que tinha quando o golpe começou (`keep` em `bind.js`, só no `cback`) e sobem 5 a 13 (13 é a reação de quem leva). Em troca, o soco pelas costas cortado por uma queda ficou um pouco mais brusco (tranco de 21 para 28 cm num quadro).
6. **Costas para em pé** tem um pico de custo 43 no meio. No filme parece liso, por isso deixei.
7. **Pé patinando** aparece em 26% a 45% do tempo no medidor, com pior caso de 8 cm, quase sempre em quedas e trocas. Não investiguei a fundo.
8. **Braço encostando demais no rival** em 8% a 23% do tempo, conforme a luta; pior caso perto de 15 cm.
9. **Golpes no chão, o que sobrou:** o soco de quem está por baixo (`gUp`) chega no rosto na lateral, meia-guarda, montada e pelas costas, mas só quando o de cima está parado: se ele está de tronco erguido ou batendo (em luta de computador contra computador é quase sempre: 11 de 12 socos), segue improvisado e curto, e na guarda é sempre improvisado. No alto contra o baixo, na lateral, a luva entra 12 cm na cabeça num instante; pelas costas o punho fica 5 a 6 cm dentro do outro braço e o braço cruza o corpo 15 graus além do possível; na montada, na hora em que o soco acerta, a coxa de quem está por cima gira 35 graus num quadro só. A martelada da guarda que começava atrasada e fazia o tronco desabar em 2 quadros agora tem teto de velocidade na ida (`pound()`), e a volta só começa depois de o golpe chegar. Golpe cortado por tentativa de troca um quadro depois de o encaixe trocar de solução ainda dá tranco (luta 33, 27,6 s: a mão anda 40 cm num quadro). No soco e na martelada da guarda a pele do ombro ainda torce 48 a 59 graus além do limite por 4 quadros, a caminho da armação com o braço quase esticado: uma armação mais aberta foi testada e só baixou para 53, então ficou como estava. Nos golpes de cima a luva ainda encosta 3 a 4 cm no próprio peito durante a armação (soco e cotovelada da lateral, cotovelada da guarda) e, no soco da guarda, o antebraço passa 6 a 7 cm por dentro da mão que segura o peito do rival. Pelas costas o braço que bate fica 4 a 6 cm dentro do outro braço (é da posição parada) e volta 10 a 13 cm por dentro da cabeça do rival. Se o round acaba no meio de um golpe no chão, os corpos dão um salto de 24 a 34 cm num quadro (já era assim antes; `CORTA=fim bash tools/lab/chs.sh x`). Golpe cortado por troca de posição (8 a 20 cm num quadro) ou por levantar (13 a 25) ficou igual ao que era: na luta inteira o medidor de juntas ainda acusa giro brusco de punho e cotovelo nesses cortes (até 37 graus num quadro).
10. **Lista de ordens do treinador** em janela baixa corta as últimas ordens. Rola com o dedo, mas nada avisa.
11. **Fotos do elenco** aparecem como quadrado vermelho por um instante até carregar.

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
- **Volta do golpe agarrado em pé** (`pound()` em `duo.js`): `back()` anda o caminho da ida para trás a partir do ponto em que o golpe estava (`this.hs.v`), no ritmo de `recoil()`, e termina mesmo depois de o golpe acabar no motor. A curva não pode ser mais rápida (a mão dos pesados corta por dentro da cabeça) e quem apanhou tem de voltar no mesmo ritmo (atrasado, a mão entra 15 cm nele).
- **Golpe agarrado improvisado** (`blow()`): `own()` tira mão e antebraço de dentro do próprio tronco e da própria cabeça, e se uma troca de posição começa no meio do golpe o braço se recolhe por fora em 0,22 s.
- **Golpe de cima no chão** (`pound()`): na lateral, na guarda e na meia-guarda o tronco ergue primeiro (`posição>posição_gp`) e o golpe sai da pose erguida (`posição_gp>posição_hr`, `_hl`, `_er`, `_bl`: soco, martelada, cotovelada, soco no corpo). A volta é `back()`, como em pé, mas anda por **distância** e não por `v`: `span()` tira do próprio caminho quanto a mão anda em cada trecho (giro do ombro, dobra do cotovelo, tronco) e a volta percorre isso em curva suave. Em `v` a mão parava na armação e fechava a pegada com um tranco de 20 cm num quadro. A volta também tem teto de velocidade (mais baixo no trecho final, em que as mãos refazem a pegada): sem ele o cotovelo dobrava 50 graus e o punho girava 60 num quadro só; por isso ela pode acabar um pouco depois do golpe. Pelas costas (`back`) a volta é a mistura reta antiga. Em `arms()`, `own()` também vale para esses golpes (menos pelas costas).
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
| `gc.sh nome "clinch\|cElbow\|0"` | golpe agarrado em pé (0 = quem domina, 1 = o outro); `TOP=1 VIEW=fp` filma pela câmera do jogo com o jogador no papel de quem não manda |
| `acha.mjs "1,2,3" 120` | acha em lutas de verdade a hora de cada golpe agarrado em pé (`thai-` = quem não manda), para filmar com `cz.sh` |
| `gs.sh nome "mount\|gPunch,gElbow"` | sequência de golpes no chão; `PAIR="$PES"` (de `pares.sh`) troca os corpos, `N`, `STEP`, `COLS`, `W`, `H`, `VIEW` mudam a tira |
| `chs.sh nome` | mede todos os golpes no chão nos quatro pares: braço no próprio corpo (ida, batida, volta), ombro, o mais perto que chega, quanto entra no rival e o passo por quadro; `CORTA=troca\|levanta\|fim` corta o golpe em seis instantes |
| `chq.mjs side gElbow` | um golpe no chão quadro a quadro (ponto do caminho, passo do punho e do cotovelo, custo, próprio corpo, rival) |
| `repose.sh nome` e `tools/pose/junta.mjs nome` | retoca uma pose de golpe já gravada com as metas novas, refaz o caminho e empacota; mede as juntas dos braços numa pose ou caminho sem abrir o jogo |
| `tr.sh nome "guard\|0\|half\|1.2"` | troca de posição; `half*` é feita por quem está embaixo |
| `tds.sh nome "double\|3\|s"` | tentativa de queda defendida |
| `end.sh nome "mount\|KO\|3"`, `kd.sh`, `kb.sh` | fim de luta, golpe que derruba, golpe no corpo ou na perna |
| `mt.sh`, `costs.sh` | medidor da luta inteira; custo de todas as trocas |
| `cels.mjs`, `cel.mjs`, `vel.mjs` | mede os golpes agarrados em pé: resumo (parado, ida, batida e volta separados, distância até o alvo na hora e o mais perto que chega, e quanto o pé de apoio patina), quadro a quadro (na joelhada, também a dobra dos dois joelhos e a canela dentro da coxa), e quanto cada junta anda por quadro |
| `corta.mjs` | corta o golpe agarrado em seis instantes, de oito jeitos (levou golpe, troca, separação, queda, nocaute, fim do round...), e mede o tranco; `SO=queda,separa` mede só esses jeitos e `FASE=n` muda o instante em que a luta começa (o resultado depende dele: compare sempre várias fases) |
| `rev_pulo.mjs`, `rev_var.py` | golpes agarrados em pé em vários instantes de partida (`SET=110,150,...`) e pares: custo, quanto as cabeças sobem, entrada no rival na ida, batida e volta; `rev_var.py novo antes` resume pior e mediana. `ONDE=1` diz que parte entrou em quê e quando; `ONDE=2` mostra a volta quadro a quadro com o número de trocas de solução do encaixe |
| `rev_gs.sh`, `rev_gc.sh` | filme de um golpe no chão ou em pé, num par de `pares.sh` |
| `dbg.mjs semente de até` | o que a dupla está fazendo a cada quadro |
| `perf.mjs`, `subsim.mjs` | desempenho; equilíbrio da finalização |

## 6b. Arenas: como cada lugar é montado

Cada arena é um prédio diferente, com a produção do tamanho do evento. A tabela `PROD` em `js/gfx/arena.js` diz o que cada uma tem (telão, saia de LED, treliça, fogo, quanta gente em 3D, som do lugar). O prédio e a arquibancada ficam em `js/gfx/places.js` (`PLACES[id]` devolve a lista de lugares) e a torcida em `js/gfx/crowd.js`.

| Arena | O que a faz diferente |
| --- | --- |
| Galpão da Vila | tijolo e janela, cadeira de plástico em fila reta, gente em pé na parede, tripé de luz, sem telão nem LED, porta do vestiário com lona |
| Ginásio do Estreito | quadra de madeira, arquibancada reta de concreto dos dois lados, mesas, bandeirolas, placar e tabela de basquete |
| Arena da Praia | céu aberto, três arquibancadas de tubo, gente em pé na areia, prédios da orla, barracas |
| Arena Guanabara | anel fechado em dois andares, faixa de LED verde e amarela, mosaico de camisas, muita bandeira, torcida que canta |
| Las Luces Arena | mesas redondas na beira da grade, anel de camarotes com janela acesa, neon, letreiro de lâmpadas |
| Kaminari Dome | arquibancada longe e baixa, cúpula clara, lanternas, plateia quieta que estoura no golpe |

- **Torcida no celular**: os lugares são ordenados de perto para longe. Os `n3` mais próximos viram gente em 3D e o resto vira busto chapado (14 triângulos, um desenho só). Na qualidade leve sobra 18% da gente em 3D, mas nenhum lugar fica vazio.
- **Luz**: a plateia fica escura e a grade clara (`uH` e `uK` em `update()`). Os cones de luz só aparecem na entrada e no intervalo. O anel da treliça muda de cor com `arena.mood('r' | 'b' | 'luta')`.
- **Lotação**: `arena.lot(f)` enche da frente para trás. `stage.match()` passa 1,1 em luta de cinturão, 1 em luta de 5 rounds e 0,86 nas outras; `o.lot` manda se vier.
- **Relógio do round** no dado central das arenas grandes: `arena.clk` devolve `[round, segundos]` e `tick()` redesenha 4 vezes por segundo.
- **Som do lugar**: `crowdPlace(id)` em `js/core/audio.js` (volume, timbre, gritos soltos, coro no Brasil, silêncio no Japão). Ninguém ouviu num aparelho de verdade.
- Conferir: `node tools/lab/arenas.mjs PASTA PREFIXO [arenas] [q]` tira as fotos dos mesmos ângulos e conta desenhos e triângulos; `node tools/lab/entradas.mjs PASTA PREFIXO [arenas] [q]` roda a cerimônia inteira e pula em cada batida; `python3 tools/lab/antesdepois.py PASTA` junta antes e depois.
- A entrada ainda usa o mesmo palco, rampa e corredor de antes (`A.zz`, `A.sy`, `D.stage`): mexer neles é a etapa seguinte.

## 7. Sobras para limpar

`key()` e `closest`/`cp` em `duo.js`; em `holds.js`, `HUG`, parte de `WAY`, `DROP.k`, `SUB.k`, `LIMP`; `tools/pose/guides.mjs`. (`knee()` de `duo.js` e os golpes em pé de `BLOW` já foram apagados.) Confira o uso antes de apagar: `Solo` ainda usa `KNEELUP`, `GETUP`, `STANCE` e `DOWN`, e `gUp` ainda usa `BLOW`.
