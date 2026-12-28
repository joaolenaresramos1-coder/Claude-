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
4. **Pesos-pesados** têm mais trocas forçadas que os outros. O que foi feito (medida nos quatro pares de `pares.sh`, pior par): costas para montada agora passa pela lateral (custo 11,7 para 4,9 a 5,2 entre pesados; 6,5 no alto contra baixo) e guarda para lateral passa pela meia-guarda (6,7 para 4,3 a 5,7): `VIA` em `duo.js` toca dois caminhos bons em fila, freando no meio. Katagatame da lateral: 8,6 para 2,2. Katagatame da montada: 8,7 para 5,8 (o pico era ao SOLTAR a finalização, que agora leva 0,9 s em vez de 0,7; sobrou a entrada, em que a cabeça de quem ataca passa 11 a 16 cm pelo braço do outro por 2 quadros). Dupla pesada (soma acima de 170 kg) faz o resto da troca até 25% mais devagar e dupla leve (soma abaixo de 140 kg) até 8% mais depressa (`pace()`); as raspagens não, porque pioram. Em troca e finalização, com o custo acima de 3,5 a mão afrouxa antes do resto (`HAND` e `ez` em `bind.js`), mas isso só ajuda custo alto que dura: pico de 2 quadros não dá tempo. **Não cedeu:** virar das costas para a guarda (`back>guard*`: 8,4 entre pesados e 8,1 no alto contra baixo, no meio do rolamento), repor a guarda da lateral entre pesados (6,4), queda de uma perna para a lateral (6,6 no par padrão), triângulo de pernas entre pesados (5,2), guilhotina no alto contra baixo (5,4 a 5,9). O custo varia 1 a 2 pontos de uma medida para outra só por mudar um detalhe (a conta é caótica nesses picos): compare sempre os quatro pares e olhe o filme. Na tabela inteira (todas as trocas em fila) um pico pode ser bem maior que o do mesmo caso rodado sozinho, porque depende do caso que rodou antes: a queda de uma perna no alto contra baixo dá 10,0 na fila e 6,7 sozinha, e a queda dupla para a guarda entre pesados dá 6,6 na fila e 1,4 sozinha. A última tabela tem 37 casos acima de 4, o mesmo número de antes do pé de apoio. No filme, as duas piores que sobraram (virar das costas para a guarda entre pesados e a queda de uma perna no alto contra baixo) passam sem membro atravessado que se veja: o pico dura 2 quadros. **Pesado contra leve** (118 kg e 1,93 m contra 66 kg e 1,70 m, `tools/lab/costs_pl.sh`): 19 trocas acima de 4 antes desta frente e 18 depois, 6 acima de 6 nas duas; saíram a queda seguindo para a lateral (12,2), o katagatame da montada (8,6) e a subida da guarda para o clinch (6,4); sobram levantar das costas (8,2, era 10,5), montada para em pé (7,7, igual), sair das costas em pé para o clinch (8,0, era 4,9) e a queda de uma perna para a lateral, que dá de 4,6 a 13,8 conforme o caso que rodou antes. Deixar o primeiro pulso da tentativa mais lento foi testado e não muda nada (umas trocas melhoram 1 ponto, outras pioram 1 a 2). O que falta de verdade é o caminho calculado para cada faixa de tamanho e a pegada de corpo grande (pés no quadril em vez de guarda cruzada): não foram feitos. Um caminho novo de montada para costas calculado para o par pesado (`PAR=peso` no `band.mjs`) saiu tão ruim quanto o do par padrão (nota 4 a 5, entra 15 cm): por isso a saída foi passar pela lateral.
5. **Tamanhos muito diferentes:** a cotovelada do baixinho no alto, no clinch, chega atrasada (16 cm na hora do golpe, 5 a 6 logo depois), e a joelhada no rosto entre pesados fica a 12 cm na hora e a 8 logo depois (era 23). Pelas costas, com o alto atrás, as cabeças subiam 14 a 22 cm no golpe: agora o tronco guarda o desvio que tinha quando o golpe começou (`keep` em `bind.js`, só no `cback`) e sobem 5 a 13 (13 é a reação de quem leva). Em troca, o soco pelas costas cortado por uma queda ficou um pouco mais brusco (tranco de 21 para 28 cm num quadro).
6. **Costas para em pé** tinha um pico de custo de 34 a 45: consertado (agora 1,8 a 3,7; 5,6 no alto contra baixo, em outro ponto, no começo da tentativa). Não era o caminho: quando o quadril passa de 0,74 da altura as pernas passam a pisar, e o apoio nascia no tornozelo que o caminho pedia, com a perna de verdade até 29 cm longe (as canelas de quem levanta cruzam e a conta separa). O pé saltava em 2 quadros. Agora o apoio nasce onde o pé está (`legs()` em `duo.js`, `o.zero` em `bind.js`), só fora do clinch em pé. O pico só aparecia quando outro caso tinha rodado antes: `trq.mjs` aceita a fila de casos para reproduzir.
7. **Pé de apoio.** O que foi feito: na **queda**, até o corpo bater na lona, o pé que pisa fica plantado pela ponta (`g` em `kq()`, `ft` em `fall()`, em `duo.js`) e quem cede é o joelho e o quadril. Medido no ponto de contato do pé (`tools/lab/pes.mjs`), nas seis quedas do par padrão: antes o pé andava em 97% dos quadros em que tocava a lona (1,6 a 3,9 m somados por queda); agora há apoio plantado (156 quadros, anda em 23% deles, no máximo 2,4 cm por quadro) e passo (258 quadros); a perna ajoelhada do bote continua solta (340 quadros). O pé plantado em pé não roda mais no lugar (`tie()` devolve o rumo pedido depois da conta da dupla: rodava 10 a 25 graus), o primeiro quadro agarrado parte do giro que o pé tinha, e o tornozelo não vira mais de 38 graus da canela (`ankle()`): na saída da guarda para o clinch o pé virava 43 graus além do limite e vira 17; ao levantar depois do knockdown, o pé virado caiu de 3,9% para 0,7% do tempo. **O que não cedeu:** grudar o apoio também nas trocas de chão, no levantar e nos golpes de chão foi testado e tirado: o pé parava (2336 quadros soltos caíam para 883), mas o custo estourava (costas para montada de 3 para 24, lateral para costas de 0,8 para 46) e o tranco ao levantar dobrava, porque gancho e pé deitado viravam "apoio" e brigavam com o caminho. No medidor da luta inteira o pé patina quase igual (38,9% para 37,4% na luta 21, 59,6% para 58,2% na 33): ele conta como patinar o passo de verdade do clinch (a dupla gira 50 graus por segundo) e o corpo de cima que anda o tempo todo nos golpes de chão (pé de quem bate na guarda: quase 100% do tempo). Em luta de verdade, os dois casos que o medidor de juntas tinha achado: o pé de quem cai rolando (luta 3, 45 s) virava 67 graus além do limite e vira 5; o pé na saída do clinch para a luta em pé (mulheres, luta 90, 74 s) virava 62 e vira 2. **Mão plantada ao levantar:** a mão apoiada atrás do corpo ficava até 180 graus torcida no antebraço em 31% do tempo de quem levanta; agora o punho tem limite (`wrist()` em `duo.js`: a mão não gira mais de 95 graus em relação ao cotovelo, e vale para toda mão agarrada) e fica torcida em 3% do tempo, sempre com o contato empurrando o braço depois. Nas quedas com tamanhos muito diferentes o pé plantado não muda o custo (30 quedas, média 2,3 com e 2,2 sem no alto contra baixo; 2,2 com e 2,4 sem no pesado contra leve). Ao levantar do knockdown sobra um quadro com o pé 91 graus virado. Na cena de teste em que o nocaute acontece com o outro ainda levantando, a coxa gira 126 graus além do limite fora da câmera (era 37; a cena anda uns quadros diferente de uma medida para outra).
8. **Braço encostando demais no rival** em 8% a 23% do tempo, conforme a luta; pior caso perto de 15 cm.
9. **Golpes no chão, o que sobrou:** o soco de quem está por baixo (`gUp`) chega no rosto na lateral, meia-guarda, montada e pelas costas, mas só quando o de cima está parado: se ele está de tronco erguido ou batendo (em luta de computador contra computador é quase sempre: 11 de 12 socos), segue improvisado e curto, e na guarda é sempre improvisado. No alto contra o baixo, na lateral, a luva entra 12 cm na cabeça num instante; pelas costas o punho fica 5 a 6 cm dentro do outro braço e o braço cruza o corpo 15 graus além do possível; na montada, na hora em que o soco acerta, a coxa de quem está por cima gira 35 graus num quadro só. A martelada da guarda que começava atrasada e fazia o tronco desabar em 2 quadros agora tem teto de velocidade na ida (`pound()`), e a volta só começa depois de o golpe chegar. Golpe cortado por tentativa de troca um quadro depois de o encaixe trocar de solução ainda dá tranco (luta 33, 27,6 s: a mão anda 40 cm num quadro). No soco e na martelada da guarda a pele do ombro ainda torce 48 a 59 graus além do limite por 4 quadros, a caminho da armação com o braço quase esticado: uma armação mais aberta foi testada e só baixou para 53, então ficou como estava. Nos golpes de cima a luva ainda encosta 3 a 4 cm no próprio peito durante a armação (soco e cotovelada da lateral, cotovelada da guarda) e, no soco da guarda, o antebraço passa 6 a 7 cm por dentro da mão que segura o peito do rival. Pelas costas o braço que bate fica 4 a 6 cm dentro do outro braço (é da posição parada) e volta 10 a 13 cm por dentro da cabeça do rival. Se o round acaba no meio de um golpe no chão, os corpos dão um salto de 24 a 34 cm num quadro (já era assim antes; `CORTA=fim bash tools/lab/chs.sh x`). Golpe cortado por troca de posição (8 a 20 cm num quadro) ou por levantar (13 a 25) ficou igual ao que era: na luta inteira o medidor de juntas ainda acusa giro brusco de punho e cotovelo nesses cortes (até 37 graus num quadro).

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
- **Troca de posição** (`plan()` e `way()` em `duo.js`): enquanto o motor tenta (`F.tr`), toca só o começo do caminho (até 40%; `tw`); se dá certo, o resto anda em `d` segundos vezes `pace()` (mais lento em dupla pesada; `st.duo.tm` multiplica tudo, para testar). `VIA` manda uma troca passar por outra posição: dois caminhos em fila num só, freando na chegada ao meio e arrancando de novo (`ride()`). O motor não espera a animação, então é ela que se encaixa: dupla pesada (soma acima de 170 kg) faz o resto até 25% mais devagar e dupla leve (abaixo de 140 kg) até 8% mais depressa, e se um dos dois já começou um golpe o resto da troca apressa até 2,2 vezes para acabar antes de ele acertar (`go()` em `plan()`; `st.duo.hu=0` desliga). Só no motor, o golpe seguinte começa 0,77 a 0,87 s depois da troca na mediana e leva mais 0,24 a 0,30 s para acertar (`tools/lab/engole.mjs`); o resto da troca entre pesados leva 0,52 a 0,82 s. Numa luta de pesados de 2 minutos, 1 golpe em 23 acertava nesse resto e agora nenhum; os outros 8 que não são desenhados inteiros acertam durante a TENTATIVA de troca ou a volta dela, e isso é dos golpes agarrados (`tools/lab/engole_luta.mjs` lista cada um).
- **Pé de apoio agarrado** (`legs()`, `plant()`, `leg()` em `duo.js`): cada pé tem um tipo por quadro. `x` segue o caminho; `s` pisa (o apoio fica parado no mundo e só dá passo quando o erro passa de 6,5 cm); `k` ajoelha; `g`, só nas quedas, é o pé do caminho preso pela ponta: `plant()` guarda a ponta, `leg()` leva tornozelo e joelho do caminho juntos, e ao deixar de ser apoio a mola só daquele membro é cortada (`S.lt`). Pé que engancha ou deita na lona não pode virar `g` (é por isso que as trocas de chão não usam). Depois da conta da dupla, `tie()` devolve o rumo do pé plantado e `ankle()` segura o tornozelo. Para desligar e comparar: `st.duo.ftw=0` (apoio da queda), `st.duo.yf=0` (rumo), `st.duo.ak=0` (tornozelo), `st.duo.wk=0` (punho).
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
| `trq.mjs "back\|0\|mount" "$PES" 1`, `trf.mjs nome "back\|0\|mount" "$PES"` | uma troca, queda (`drop:tipo:pos`) ou finalização (`sub:id`) quadro a quadro: ponto do caminho, custo, o que pesa nele (pin = apoio do pé, lim = limite de junta, `A.x\|B.y` = corpo no corpo), quanto o quadril saiu do pedido e trocas de solução; e o filme de um trecho curto (`SKIP`, `T`). Vários casos separados por espaço rodam em fila; `PRE="st.duo.tm=1.4"` muda algo antes (vale em `costs.mjs` também, que ganhou `TMO`) |
| `tds.sh nome "double\|3\|s"` | tentativa de queda defendida |
| `end.sh nome "mount\|KO\|3"`, `kd.sh`, `kb.sh` | fim de luta, golpe que derruba, golpe no corpo ou na perna |
| `mt.sh`, `costs.sh` | medidor da luta inteira; custo de todas as trocas |
| `pes.mjs "stand\|0\|drop:double:side guard\|0\|side" ["$PES"]`, `dbgpe.mjs semente de até` | pé de apoio numa queda ou troca: quanto o ponto de contato anda, separado em pé plantado, passo, joelho e pé solto na lona (`T`, `QUADRO=1`, `PRE`); e os pés de quem está por cima numa luta de verdade, quadro a quadro |
| `engole.mjs [lutas]`, `engole_luta.mjs semente segundos ["$PES"]` | o tempo que o motor dá entre uma troca de posição e o golpe seguinte (sem desenho), e, numa luta desenhada, quantos golpes agarrados acertam com a animação da troca ainda andando (`LISTA=1` mostra cada um e quanto durou o resto de cada troca) |
| `cels.mjs`, `cel.mjs`, `vel.mjs` | mede os golpes agarrados em pé: resumo (parado, ida, batida e volta separados, distância até o alvo na hora e o mais perto que chega, e quanto o pé de apoio patina), quadro a quadro (na joelhada, também a dobra dos dois joelhos e a canela dentro da coxa), e quanto cada junta anda por quadro |
| `corta.mjs` | corta o golpe agarrado em seis instantes, de oito jeitos (levou golpe, troca, separação, queda, nocaute, fim do round...), e mede o tranco; `SO=queda,separa` mede só esses jeitos e `FASE=n` muda o instante em que a luta começa (o resultado depende dele: compare sempre várias fases) |
| `rev_pulo.mjs`, `rev_var.py` | golpes agarrados em pé em vários instantes de partida (`SET=110,150,...`) e pares: custo, quanto as cabeças sobem, entrada no rival na ida, batida e volta; `rev_var.py novo antes` resume pior e mediana. `ONDE=1` diz que parte entrou em quê e quando; `ONDE=2` mostra a volta quadro a quadro com o número de trocas de solução do encaixe |
| `rev_gs.sh`, `rev_gc.sh` | filme de um golpe no chão ou em pé, num par de `pares.sh` |
| `dbg.mjs semente de até` | o que a dupla está fazendo a cada quadro |
| `perf.mjs`, `subsim.mjs` | desempenho; equilíbrio da finalização |
| `festa.mjs saida.jpg '{...}'`, `fim3.mjs` | tirinha de pose, caminhada, comemoração, banco ou veredito; três nocautes seguidos medindo pernas e tranco (seção 6e) |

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
- A entrada usa o mesmo palco, rampa e corredor de antes (`A.zz`, `A.sy`, `D.stage`); o roteiro dela está na parte 6c.

## 6c. Entrada, apresentação e centro: o roteiro

Tudo em `js/gfx/entrance.js` (classes `Entrance` e `Center`); `js/gfx/stage.js` só decide a ordem (`redOf`, `plan`, `advance`).

- **Quem é o vermelho.** Um valor só, `st.red` (0 ou 1), decidido em `redOf`: quem a tela mandar (`o.red`), senão o campeão, senão o melhor cartel e fama; na carreira o novato 0-0 cai de azul sozinho. Ele decide a ordem (azul entra e é apresentado primeiro, vermelho por último), a fala (`def.corner` em `calls.js intro`), a cor do poste, do triângulo da lona e do banquinho (`arena.reds`), a camisa da equipe (`st.team(i)`) e a luz. Os índices da luta não mudam: o lutador 0 começa sempre em z negativo.
- **Batidas.** Cada entrada é uma lista de 11 cenas com tempo fixo (tabela `DUR`, por tamanho de arena: `big` 25 s, `mid`, `small`, e `res`, o resumo de 9 a 10 s): 0 apagão e nome, 1 aparição, 2 caminhada, 3 corte (olhos de perto, ou por cima do ombro de quem espera), 4 fim do corredor (em primeira pessoa quando é quem joga), 5 abraço, 6 vaselina, 7 dentes e luvas, 8 escada e portão, 9 ritual, 10 córner. Tempo 0 pula a cena. Luta comum: inteira só para quem joga (ou para o vermelho, se ninguém joga); `o.main`, cinturão ou 5 rounds: as duas inteiras.
- **Roupa.** A troca da roupa de entrada pela de luta acontece no corte da cena 5 (`swap`). Pular em qualquer cena cai em `advance()` e `begin()`: cada um no seu córner, roupa de luta, treinador escondido, luz normal.
- **Centro.** `Center`: duas apresentações de 3,6 s, fala do árbitro, toque de luvas (a distância é calculada pelo braço de cada um, para as luvas se encontrarem no meio sem atravessar), recuo andando de costas. Recusa do toque: `o.heat >= 60` (rivalidade; a tela ainda não manda esse valor) ou, sem ele, um lutador de gênio `wild` uma vez em três.
- **Luz.** Apagão pela exposição (`toneMappingExposure` 0,02) com os celulares acesos (`uP`), cor do lutador até o portão, branco quente depois. Em primeira pessoa: `fx.tunnel`, `crowdMuffle` e `SFX.inhale`.
- **Poses novas** ficam no fim de `js/gfx/show.js` e usam `s.limb` (cotovelo certo): `abraco`, `olhos`, `passa`, `dentes`, `confere`, `peito`, `aceno`, `toque`, `recua`. As antigas (`acena`, `musculo`, `grita`, `aquece`) ainda usam `s.arm`.
- **Conferir:** `node tools/lab/entradas.mjs pasta nome gym,hall,praia,rio,vegas,tokyo 1 '{"each":1.5,"film":0}'` roda a cerimônia inteira e depois pula em cada batida (tem de dar "certo" e "todos certos"); `node tools/lab/batida.mjs pasta nome vegas intro.3 8 4` filma uma batida de perto (`break` filma o intervalo); `node tools/lab/monta.mjs gym 0.3` mede o tempo de montar a luta.
- **Tela em pé** (mais alta que larga): a fala, o toque e o recuo usam `Center.tall()`, que afasta a câmera até os dois caberem na largura e desce a mira para a tabela não tapar os corpos. No recuo a câmera fica por trás de quem joga.
- **Primeira pessoa no corredor**: `Entrance.eyes()` aponta o canhão e as duas cores para a frente de quem anda, e `arena.hall` sobe um pouco a luz geral. Sem isso o corredor fica quase preto.
- **Sem engasgo nos cortes**: `Stage.warm()` desenha todos os corpos e a arena uma vez, num cantinho de 2 x 2 pontos, ainda na tela de carregar. Corpo novo que só aparece num corte tem de existir antes desse ponto, senão o engasgo volta. Medir: `node tools/lab/perto.mjs pasta nome vegas 0.3 '{"human":1,"freio":4}'` (terceiro número de cada batida).
- **Cor nas telas**: faixa do nome, tabela, placar e cartaz pintam pelo córner (`def.corner`), nunca pelo índice do lutador. Conferir: `node tests/ui.mjs tests/roteiros/revisao_show.js pasta 800 380 1` e, para o campeão, `revisao_show2.js`.
- **Falta:** as telas ainda não mandam `heat` (rivalidade) nem `main`; não há locutor dentro da grade; em tela em pé o nome no telão sai inteiro no começo, mas cortado na aparição e na caminhada; ninguém ouviu os sons novos.

## 6d. Entrada: o que muda de um lutador para outro e de um lugar para outro

- **Jeito de andar e ritual na grade são dois campos.** `entryOf(ficha, show)` em `js/gfx/entrance.js` devolve `{ way, rit }`. `show.way` (ou o antigo `show.gait`) é o jeito no corredor; `show.rit` é o que ele faz ao pisar na lona. Sem os campos, sai do nome + temperamento, sempre igual para o mesmo lutador. Lutador criado (`custom`/`own`) fica com o jeito que escolheu.
- **Rituais** (`RITS`): `volta` (meia volta andando), `reverencia`, `lona` (ajoelha e toca), `corre` (volta correndo), `selar` (anda rente à grade com a mão nela), `subir` (senta no alto da grade; é corte de câmera, não mostra a subida), `fera` (anda como fera), `agacha` (espera de cócoras no córner), `ceu` (aponta para cima).
- **Jeitos novos** (`WAYS`): `bandeira` (pano nos ombros, cores do país em `NATC`), `tapas` (tapas no próprio corpo, com som), `torcida` (anda rente à grade do corredor chamando o público). Dentro da grade a bandeira e a torcida viram andar calmo.
- **Temperamento**: frio não para no corredor, quase não olha em volta, acena curto; humilde olha pouco, demora mais no abraço, mão no peito, toca as luvas com as duas mãos; falador olha muito em volta, abre os braços; explosivo ruge na apresentação e bate forte no toque. Tabelas `RITW`, `WAYW`, `GZ`, `GEST`.
- **Gente em volta** (`js/gfx/cast.js`, arquivo novo): `Cast.of(arena)` guarda a torcida debruçada na grade do corredor (um desenho só, parada), os figurantes de cada entrada (`Extra`: `balde`, `pano` = bandeira ou cinturão erguido, `camera` = cinegrafista de costas) e o pano da bandeira (`Cape`). Galpão: só o treinador. Ginásio e praia: mais um com balde e o cinegrafista. Arena grande: mais o da bandeira (cinturão se for o campeão). Tudo some em `Entrance.end()` e em `Stage.begin()`; na luta nada disso é desenhado.
- **Cada lugar**: galpão sem máquina nenhuma (cortina, uma luz, 14,7 s); ginásio e praia com pórtico e painel do nome; arenas sóbrias sem fogo (fogo e faísca viram fumaça); fogo e fogos só em `tokyo` e em luta de cinturão (`this.hot`).
- **Casa ou visitante**: `ARENAS[id].nat` (fim de `js/gfx/arena.js`) contra `ficha.nat`. Em casa: rugido mais forte. Visitante contra o da casa: vaia (`SFX.boo`). Sem lado: aplauso comum. Fica em `Entrance.cheer()`.
- **Som**: a música começa abafada (`Music.muffle(1)`), abre na aparição, corta seca para o locutor (`Music.stop(.1)`) e a torcida cala no último segundo antes do "lutem".
- **Folha de comparação**: `node tools/lab/tiras.mjs saida.jpg` faz uma tira por entrada (8 de exemplo, ou uma lista em JSON).
- **Falta nas telas** (não mexi em `js/ui` nem em `looks.js`): o criador não tem campo de ritual nem os 3 jeitos novos (`RITS` e `WAYS` estão exportados para isso), e a faixa de nome mostra o jeito base (`GAITS[show.gait]`), não o novo.

## 6e. Fora da luta: como o corpo passa de uma pose para outra

Banco do intervalo, comemoração, árbitro, veredito, caminhadas e poses da entrada. Tudo em `js/gfx/show.js`, `js/gfx/fighter.js` (`blend`, `stand`, `sit`) e, em `js/gfx/stage.js`, `toBreak`, `referee`, `verdict` e `stepVerdict`.

- **Corte de câmera nasce pronto, câmera que acompanha passa devagar.** Na ida para o banco a câmera corta: o lutador já aparece sentado (`toBreak` não mistura). Onde a câmera acompanha (vitória, árbitro, grade) a passagem é contínua.
- **Mistura junta por junta** (`FighterView.blend`): fora da luta cada osso vai pelo giro em relação ao osso de cima, não pelo giro no mundo. Era o giro no mundo que fazia o corpo torcer e voar entre duas poses sem parentesco.
- **Quem vai comemorar primeiro baixa a guarda e se vira** (`Show.turnIn`, `hold`): o corpo sai do rumo em que estava e chega ao novo com passos; a comemoração só começa depois.
- **Pés plantados** (`Show.plant`): nas poses em pé cada pé fica onde pisou e só sai com um passo, um de cada vez. Roda depois da mistura, por isso troca de pose não escorrega. Os pés plantados valem só enquanto o modo está ligado: ao religar, começam do zero (`start` zera `ft`). Com o joelho muito dobrado o calcanhar sobe o que faltar, com a ponta do pé no lugar (o tornozelo não passa de uns 33 graus).
- **Braço**: `Show.arm` monta o braço com a dobra no eixo do cotovelo (`hinge`), a mão vai até o alvo em arco em volta do ombro (`arc`) e mão e antebraço não entram no tronco (`clear`). Mãos com palma e dedo: `Show.hand`, `index`.
- **Reverência** (`Show.bow`): dobra no quadril com a perna quase reta e a bacia indo para trás; as mãos apoiam na frente das coxas dando a volta por fora.
- **Corrida** (`w_corre`) e outros clipes vinham da captura com joelho e pé espelhados acima de 90 graus. `node --import ./tools/pose/hook.mjs tools/lab/clipe_pe.mjs` conserta os clipes; pode repetir, e **tem de rodar de novo se alguém trocar `assets/clips.b64.json`**.
- **Grade** (`WIN.grade`): tabela de quadros-chave (tempo, bacia, giro, coluna, pescoço, mãos, cotovelos, pés, joelhos). Sobe de frente, vira de lado, ergue o joelho à frente, passa a perna, fica a cavalo e vira para dentro. Alvo de joelho ou pé nunca pode andar em linha reta rente ao quadril: põe um quadro-chave no meio.
- **Pulo com os braços no alto** (`WIN.bracos`, também no fim da estrela e do mortal): no agachamento os braços descem com o tronco e sobem no impulso.
- **Árbitro**: troca de pose com passos, olha para a frente, corre com passos. Corpo calmo que muda de lugar num corte zera a velocidade (`stand`), senão as pernas esticam por um quadro.
- **Veredito e fim de luta**: a câmera dá a volta por fora dos corpos (em `camera`, o trecho "a câmera contorna os corpos"). No fim de luta, se a reta até o lugar novo cruza alguém em pé (o alvo ficou do outro lado do vencedor, como no mata-leão pelas costas visto de fora), ela **corta** para lá: só empurrada para fora, ficava presa na borda do corpo, colada no peito. Conferir: o lote `cam.sh` das notas da frente (tempo a menos de 0,95 m de um corpo tem de dar zero).
- **Levantar da flexão** (`WIN.flexao`): quadros-chave como os da grade (`keyPose` serve aos dois): um pé de cada vez para baixo do corpo com o joelho à frente, agachado de pés paralelos, mãos saem do chão, sobe. O pé solto acompanha a canela; onde ele tem de ficar inteiro no chão é preciso mandar (o trecho do calcanhar que desce). Mão que apoia no chão vai na altura do punho (0,15), não em 0,03: lá embaixo quem a levanta é o conserto do chão, que dobra o cotovelo fora do eixo.
- **Conferir**: `node tools/lab/festa.mjs saida.jpg '{"L":["win:grade","walk:corrida","pose:curva"],"corpos":"mpf","guarda":1,"vistas":"fl"}'` faz a tirinha de qualquer pose, caminhada ou comemoração (ou de uma luta: `"cena":"ko"`, `"banco"`, `"pontos"`; as opções estão no começo do arquivo); `node tools/lab/fim3.mjs` roda três nocautes seguidos e mede pernas e tranco do árbitro, de quem perdeu e de quem venceu (tem de dar "certo"); `TMO=900 bash tools/lab/juntas.sh nome entrada festa intervalo` e `... nome fins nocautes` medem tudo, e `python3 tools/lab/juntas_fino.py tools/lab/saida/nome_juntas.json 'win:|entrada |intro |juiz |pose:'` dá a tabela pose por pose.
- **Sobrou** (medido, pequeno): o pulo da comemoração dobra a coluna num ponto só (vem do clipe `pulo`); o trono senta de pernas cruzadas com a coxa girada 36 graus além do limite; o cotovelo ainda rola fora do eixo em algumas caminhadas (`encarada`, `ginga`, `forte`, `ombro`), sem aparecer no filme. Levantar depois de cair (`up sobe`) é da frente do chão.

## 7. Sobras para limpar

`key()` e `closest`/`cp` em `duo.js`; em `holds.js`, `HUG`, parte de `WAY`, `DROP.k`, `SUB.k`, `LIMP`; `tools/pose/guides.mjs`. (`knee()` de `duo.js` e os golpes em pé de `BLOW` já foram apagados.) Confira o uso antes de apagar: `Solo` ainda usa `KNEELUP`, `GETUP`, `STANCE` e `DOWN`, e `gUp` ainda usa `BLOW`.

## 8. Cabelos: como criar um corte

Guia completo em `docs/CABELO.md`. O resumo:

1. Receita em `tools/sculpt/hair.mjs` (`cut('id', M => { ... })`): casca com `cap`, mechas com `thatch`, tufos com `tufts`, cordas com `rope`. Copie a de um corte parecido.
2. Gerar e pôr no pacote: `node tools/sculpt/hair.mjs m PASTA && node tools/sculpt/hair.mjs f PASTA && node tools/sculpt/troca.mjs PASTA` (a troca confere que corpo, barba, roupa e chapéu ficaram idênticos).
3. Catálogo em `js/gfx/looks.js`: nome em `HAIRS`, dados em `HAIRX` (degradê que o corte traz, parte que balança) e o grupo da aba Cabelo em `HAIRG`.
4. Elenco: peso em `HNEW` de `js/world/look.js`. Não mexa em mais nada de `genLook`, senão o corpo e a roupa de todos os lutadores mudam.
5. Olhar: `node tools/lab/cabelos.mjs SAIDA g=m cortes=id` (de perto), com `chapeu=bone,gorro,faixaH`, `extremos=1` e `modo=jogo`. A folha de todos: `bash tools/lab/cabelo_final.sh m SAIDA.jpg PASTA`.
6. Provar: `node tools/lab/elenco_cabelo.mjs grava X.json` e `compara` com o de antes (só cabelo pode mudar), `node tests/ui.mjs tests/roteiros/cabelo.js pasta 800 380 1` e as telas.
7. Se `assets/human.b64.json` crescer, ajuste `TOTAL` em `js/main.js` (soma dos arquivos de `assets/`).


## 9. Carreira: o lutador novo sabe poucos golpes e aprende

- **Onde fica.** Cada lutador da carreira tem `dom = { técnica: 0 a 100 }` na ficha (vai no save). Abaixo de 40 o golpe não sai e o botão de toque some; de 40 a 69 sai cru (10% a 25% mais lento, gasta mais fôlego, piora cansado); com 70 está afiado. **Sem `dom` o lutador sabe tudo afiado**: elenco, lutar agora, academia, treino dos botões e carreira salva antes disso continuam iguais.
- **A lista.** `TEC`, `TOF` e `OPTT` no fim de `js/sim/data.js`: 48 técnicas em boxe, chutes e clinch, quedas e jiu-jitsu, três degraus. Intermediário pede o fundamento afiado; avançado pede o intermediário afiado e o treinador da área ou um camp.
- **Aprender.** `js/world/golpes.js`: começo por origem, aula (ação da semana, um golpe escolhido na aba Golpes, jogada no ringue ou deixada com o treinador), treino da modalidade (leva junto o que está em andamento), sparring e luta (pelo que deu certo). **Cada golpe tem uma aula por semana** (`c.au`) e repetir o treino da mesma modalidade na semana ensina metade, depois um quarto (`c.tr`, `Golpes.repete`): um fundamento novo afia em 4 a 6 semanas, o avançado leva meses.
- **Na luta.** `Fighter.can()` e `raw()` em `js/sim/fight.js`; a IA escolhe só entre o que sabe (`pickKnown` em `js/sim/ai.js`). O rival novato também tem ficha. Ninguém fica sem resposta: jab, direto, bloquear, levantar, escapar de finalização e defender queda existem desde o começo.
- **Conferir.** `node tests/golpes.mjs 40` (regras e equilíbrio de cada origem contra os primeiros rivais), `node tests/world.mjs 7 carreira` (ritmo em 3 anos; `antiga` = carreira sem ficha) e `node tests/ui.mjs tests/roteiros/golpes.js pasta 1280 720` (tela, toque com `800 380 1`, luta jogada e save antigo).
- **Aula no ringue.** `js/ui/aula.js`. O jogador escolhe o golpe na aba Golpes (ou a aula sugerida) e decide: ir para o ringue ou deixar com o treinador. No ringue (arena `gym`, roupa de treino) o parceiro mostra o golpe devagar, visto de fora, com o treinador falando duas dicas; depois são 4 passos jogados com barra e limite de tempo. São 4 moldes (`molde()`): golpe (aparador, no corpo, ele reage, valendo), defesa (devagar, no ritmo, sem aviso, valendo), queda ou posição (sem resistência, ele segura, ele reage, valendo) e finalização. No fim o treinador diz UMA frase com número tirado do que o jogador fez (`frase()`). Nenhum aviso de resultado de golpe.
- **Quanto rende.** `Golpes.nota(feito, limpo)`: de 0,85 a 1,45 para quem faz tudo (fundamento ganha de 15 a 26 de domínio), proporcional para quem sai no meio, nada (e o treino não é gasto) para quem sai sem fazer. Deixar com o treinador vale 0,7 (`AUTO`). Cansaço e lesão são os de `DRILLS.aula`. **A tela promete com a conta da aula**: `Golpes.rende(f, k, nota, mult)` com `Career.multAula(w, k)` (origem, cansaço e o teto de 69 da primeira aula); antes a pergunta mostrava a faixa sem a vantagem da origem e a aula entregava mais do que prometia.
- **Treino da semana.** `DRILLS` de `js/world/data.js` marca com `ring` o que é no ringue da academia. Boxe, muay thai, wrestling e jiu-jitsu podem ser jogados (`sessao()`: um passo curto para cada golpe da pauta, até 4, crus primeiro) e rendem até 50% a mais (`Golpes.notaTreino`). Sparring leve (`sparl`: 1 minuto, bate menos, risco baixo) e duro (o de antes; o segundo da semana dobra o risco, `c.hs`). Com o rival estudado (`c.tape` de 34 para cima), o parceiro do sparring jogado entra com o estilo e o plano dele.
- **Aula zero.** Carreira nova começa com `c.zero = 0`: a tela chama para o ringue (jab, direto e guarda), não gasta treino e pode pular. Carreira antiga não tem o campo e nunca vê.
- **Treinador no ringue.** O palco não foi mexido: durante a sessão `ringue()` troca `st.ref` por `st.coach` (o corpo do treinador anda no lugar do juiz) e destroca no fim. Se o palco mudar esses nomes, a aula segue sem o treinador (está em `try`). Na demonstração somem a régua, a barra de finalização e os botões de toque (classe `au-d` no `body`). **Pausa**: com a pausa aberta a tela da luta (`js/ui/bout.js`) não chama o `tick` de quem montou a luta, então o relógio do passo para (antes a aula andava sozinha e acabava). **Pular**: o botão é `pular()` de `bout.js`; no teclado diz "Enter" e o Enter pula mesmo com os comandos ligados (`key()` em `js/ui/app.js`). **Celular deitado**: a caixa do passo (classe `aup`) fica no canto de cima à direita, estreita, fora da cabeça do parceiro e dos botões (CSS no fim de `css/game.css`).
- **Parceiro.** É o `Dummy` de `js/ui/learn.js`, com modos novos: `manopla` (aparador), `golpe` (bate uma lista no ritmo), `deixa` (fecha, solta o jab e abre), `cobre`, `foge`, `bate`, `sai` e `res` (resiste à finalização).
- **Conferir a aula.** `node tests/ui.mjs tests/roteiros/uniao.js pasta 800 380 1` (pausa, Enter, caixa do passo, promessa igual ao ganho) e `node tests/ui.mjs tests/roteiros/aula.js pasta 1280 720` (e `800 380 1`, `390 780 1`): um robô (`tests/roteiros/lib/robo_aula.js`) aperta os botões e joga aula zero, aula, treino e sparring; confere ganho, tempo, texto proibido, toque, tecla e controle. `node tests/ui.mjs tests/roteiros/aulas_todas.js pasta 1280 720` joga a aula de cada um dos 48 golpes até o fim (o parceiro é sorteado: vale rodar duas vezes).
- **Falta.** Os rivais novatos não aprendem com o tempo. Na demonstração quem faz o golpe é o parceiro, não o treinador. O sparring automático não usa o plano do rival estudado. Ninguém jogou a aula com a mão num celular de verdade: o robô acerta fácil, a dificuldade dos passos "ele reage" e "valendo" precisa de gente.

## 10. Carreira: a escada de ligas

- **Os degraus.** `LIGAS` no fim de `js/world/data.js`, e o degrau do jogador em `c.lg`: 0 Copa Galpão (amador), 1 Circuito Maré Alta (regional), 2 Liga Brasa (nacional), 3 Noite do Contrato (uma luta), 4 Na Grade. **Carreira salva sem `c.lg` está na Na Grade** e não vê nada disto (`lgOf` em `js/world/career.js`, `esc5()` em `js/ui/career.js`). Cada linha da tabela diz nível dos rivais, bolsa, intervalo, arenas, parte do custo semanal, peso da fama, ingresso e regras.
- **Rivais e propostas.** `Career.base()` monta as propostas dos degraus 0 a 3 com rivais gerados na hora (`Career.rival()`: nível exato, cartel e estilo próprios, ficha de golpes crua de `Golpes.rival`; no amador e no regional o rival é sempre do Brasil, na Liga Brasa 7 em 10; `semXara()` de `js/world/world.js` troca o nome se já existe alguém com ele no mundo ou entre os que o jogador enfrentou, e vale também para os novatos que entram na Na Grade). São sempre três, do mais fácil ao mais duro, e sobem com as vitórias na liga (`c.lw`). No regional e no nacional, com 2 vitórias e vindo de vitória, aparece a disputa do cinturão da liga (5 rounds); o campeão só recebe defesa. O cinturão da liga fica em `c.lb` e não mexe no ranking nem no cinturão da Na Grade (`w.apply` recebe `title: 0`).
- **Regras por degrau.** `Career.sim()` devolve `{ roundSec, dmg, ban }` e a luta recebe isso em `bout({ sim })`. Amador: round de 180 s, dano 0,75 (luva grande e caneleira), sem cotovelada nem joelhada na cabeça, sem corte de peso, sem entrada com música. **A luva grande e a caneleira aparecem no corpo**: `kit: 'amador'` na liga, `Career.kit()`, `bout({ outfit })` e a roupa `amador` de `js/gfx/gear.js` (luva de boxe e caneleira na cor do córner, nos dois). **A lona leva a marca da liga** (`lona` em `LIGAS`, pintada em `canvas()` de `js/gfx/arena.js`; sem o campo, a da Na Grade). A ficha de inscrição, a aba Liga e a tela "Tudo pronto" avisam que entrada com música é só a partir do profissional. O proibido entra como `ban` no motor (`Fighter.can()` em `js/sim/fight.js`): o golpe não sai, a IA não escolhe e o botão de toque some, igual a golpe que ele não sabe. `Career.regras()` é a frase dita na proposta, na tela antes da luta, no carregamento e na ficha dos dois lutadores.
- **Subir e descer.** Tudo em `Career.result()` e `Career.climb()`. Amador: 4 vitórias, ou 3 com 2 por nocaute ou finalização; o cartel amador vai para `c.am` e o profissional começa em 0-0. Regional: cinturão e 1 defesa, ou olheiro em 100. Nacional: cinturão, ou olheiro em 100. Noite do Contrato: nocaute ou finalização dá contrato; por decisão só com o olheiro em 75; quem perde ou não convence volta para a Liga Brasa com o olheiro em 55. Na Grade: três derrotas seguidas (`c.dl`) devolvem à Liga Brasa com o olheiro em 35, a não ser o campeão. `Career.falta()` escreve o que falta, e a tela mostra isso na Semana, na aba Liga e nas propostas.
- **Olheiro.** `c.ol` de 0 a 100 por degrau, pontos em `OLH` (`js/world/data.js`): vitória +18, nocaute ou finalização +10, no 1º round +4, cada 3 vitórias seguidas +5, rival dos mais fortes da liga +5, ingressos vendidos até +6, derrota -15, falhar na balança -10. A última anotação fica em `c.oln` e aparece depois da luta e na aba Liga.
- **Dinheiro.** Custo semanal vezes `cost` da liga (0,3 no amador e no regional, 0,6 no nacional). Amador paga R$ 150 de ajuda de custo. `DRILLS.bico` (R$ 400 a 600, degraus 0 e 1, **um por semana**: `c.bw`) e `DRILLS.tix` (vender ingressos, degraus 0 a 2, só com luta marcada) ficam no lugar de mídia e patrocínio, que volta no degrau 3 valendo um quarto (`mk`). **Conta no vermelho custa um treino**: em `Career.week`, se o caixa fica negativo e ele não está machucado, a semana já começa com um trabalho pago (bico nas ligas de baixo, aula particular nas de cima; `c.vm` guarda o valor), sobram 2 treinos e a tela avisa. A aba Equipe mostra o preço que ele paga na liga dele, não o cheio. Cada luta tem uma **cota de ingressos** (`tk[2]`: 60 no amador, 150 no regional, 300 no nacional; `Career.cota()`): vendida a cota, o botão trava. Sem a cota e o limite do bico, quem não treinava juntava R$ 400 mil em três anos só vendendo ingresso. A **fama tem teto por liga** (`hc`: 20, 35, 60, 70): antes o lutador chegava a 100 de fama ainda no regional e o patrocínio da Noite do Contrato pagava cinco vezes a bolsa. Carreira nova começa com R$ 4.000 e 150 fãs.
- **Só na Na Grade.** Ranking, cinturão, bônus da noite, contrato e renovação, propostas de outra categoria e pedir rival ou aumento na entrevista. Entrevistas, redes e notícias usam o nome da liga (`x.lg` em `js/world/talk.js`).
- **Conferir.** `node tests/world.mjs 7 carreira` imprime a linha `escada:` (quando subiu, lutas por degrau, bicos, caixa mínimo) e falha se as regras não chegam ao motor, se o olheiro ou a bolsa saem errados ou se o cartel amador se mistura; `SEMBICO=1` na frente tira o bico do jogador simulado; `PREGUICA=1` é o jogador que nunca treina (só bico, ingresso e descanso), para ver a carreira que não chega lá e o dinheiro de quem só quer juntar. `node tests/ui.mjs tests/roteiros/ligas.js pasta 1280 720` (e `800 380 1`) anda a escada inteira na tela, joga uma luta amadora de verdade e abre uma carreira antiga.
- **Números medidos** (`node tests/revisao_carreira.mjs 40 20`: 40 carreiras de 3 anos de quem treina, com a IA lutando por ele): 36 de 40 chegam à Na Grade, com 12 a 25 lutas (mediana 18) e perto de 113 semanas; vence 89% das lutas no amador, 78% no regional, 76% na nacional, 80% na Noite do Contrato e 58% na Na Grade. Caixa ao assinar perto de R$ 46 mil; nenhuma das 40 fica no vermelho. Quem perde 3 de cada 4 lutas não chega (8 de 10 ficam no regional). Medido depois dos consertos da união (rival daqui, nome sem repetir e trabalho pago no vermelho mudam o sorteio). Caixa negativo: com a regra do trabalho pago no vermelho, quem nunca faz bico por conta própria (`SEMBICO=1`, sementes 4, 13, 31 e 47) fica de 0 a 4 semanas no vermelho, com fundo de R$ 549 negativos (antes eram até 23 semanas e R$ 2,2 mil, sem nada acontecer). Jogador que nunca treina (`PREGUICA=1`): fica no regional ou na Liga Brasa.
- **Falta.** Na encarada antes da luta amadora (estúdio) os dois ainda aparecem de luva pequena. Em primeira pessoa a luva grande ocupa bastante da tela na guarda: ver se o dono gosta. Fechar a página no meio da luta deixa lutar de novo sem perder nada (decisão do dono: no celular o navegador fecha a aba sozinho, e punir isso seria injusto). A regra "sem golpe na cabeça no chão nas primeiras lutas amadoras" não foi feita. Os rivais das ligas de base são gerados a cada proposta: não há elenco fixo por liga, só o rival declarado volta. Ninguém jogou a escada inteira com a mão: o ritmo de 12 a 20 lutas vem da simulação.

## 11. Carreira: golpes aprendidos, aula no ringue e ligas

Mapa curto das seções 9 e 10, para achar rápido.

| Assunto | Onde fica |
| --- | --- |
| Lista dos 48 golpes, degraus e pré-requisitos | `TEC`, `TOF`, `OPTT` no fim de `js/sim/data.js` |
| Saber ou não saber na luta (não sai, sai cru, afiado, proibido pela liga) | `Fighter.can()`, `raw()`, `ban` em `js/sim/fight.js`; a IA em `pickKnown` de `js/sim/ai.js`; botão de toque some em `tickTouch` de `js/ui/hud.js` |
| Quanto cada coisa ensina | `js/world/golpes.js` (`AULA` 18, `TREINO` 4, `aula`, `treino`, `luta`, `feita`, `repete`, `nota`) |
| Aula no ringue, treino jogado, aula zero | `js/ui/aula.js`; parceiro em `Dummy` de `js/ui/learn.js`; robô de teste em `tests/roteiros/lib/robo_aula.js` |
| Ligas, bolsas, regras, olheiro, começo da carreira | `LIGAS`, `OLH`, `INICIO` no fim de `js/world/data.js` |
| Subir, descer, propostas, rivais, ingressos, bico | `js/world/career.js` (`result`, `climb`, `base`, `rival`, `sim`, `regras`, `falta`, `cota`, `efeito`, `move`) |
| Telas (abas Golpes e Liga, semana, propostas, depois da luta) | `js/ui/career.js`; CSS com prefixos `gl-`, `au-` e `lg-` no fim de `css/game.css` |
| Ficha de inscrição do criador | `t_contrato` em `js/ui/maker.js` (lê `LIGAS[0]` e `INICIO`, os mesmos de `Career.start`) |

**Campos do save.** Tudo vai dentro do mundo salvo; campo ausente quer dizer carreira antiga.

| Campo | O que é | Se não existe |
| --- | --- | --- |
| `w.f[id].dom` | domínio de cada golpe, 0 a 100 | sabe tudo afiado |
| `c.lg` | degrau, 0 a 4 | está na Na Grade |
| `c.zero` | aula zero: 0 pendente, 1 feita ou pulada | nunca oferece |
| `c.au`, `c.tr` | golpes que já tiveram aula e treinos por modalidade nesta semana (zeram em `Career.week`) | nada feito |
| `c.ol`, `c.oln` | olheiro (0 a 100) e a última anotação dele | 0 |
| `c.lw`, `c.lf`, `c.lb`, `c.lt` | vitórias e nocautes na liga atual, cinturão da liga `{ ch, defs }`, cinturões de liga já ganhos | 0, sem cinturão |
| `c.am` | cartel amador `{ w, l, d }`, guardado ao virar profissional | não teve amador |
| `c.tix`, `c.bw`, `c.hs`, `c.dl` | ingressos vendidos para a luta marcada, bico da semana, sparrings duros da semana, derrotas seguidas na Na Grade | 0 |
| `c.vm` | quanto rendeu o trabalho pago com que a semana começou, por a conta estar no vermelho (zera em `Career.week`) | 0 |
| `next.lg`, `next.pl`, `f.lg`, `f.rookie` | degrau e lugar da luta marcada; rival gerado para a liga | luta da Na Grade |

**Regras que a revisão mudou.** Cada golpe tem uma aula por semana; a primeira aula de um golpe bem cru (abaixo de 55) para em 69, para ninguém ver "Afiado!" no primeiro dia. Repetir o treino da mesma modalidade na semana ensina metade e depois um quarto. Mudar de categoria fora da Na Grade deixa o cinturão da liga vago e zera a conta de vitórias. O que a entrevista mostra na tela sai de `Career.efeito`, a mesma conta que `Career.answer` aplica (fãs vezes o peso da liga, fama no teto da liga). Os rivais das ligas ficaram mais fortes (`lv` em `LIGAS`) e o olheiro paga mais por vitória, para a subida ter derrota sem alongar o caminho.

**Conferir.**

| Comando | Confere |
| --- | --- |
| `node tests/sim.mjs 30` | elenco sabe tudo e as ordens do córner mudam a luta |
| `node tests/golpes.mjs 40` | regras de saber golpe e a primeira luta de cada origem |
| `node tests/world.mjs 7 carreira` (`academia`, `antiga`; `PREGUICA=1`, `SEMBICO=1`) | 3 anos de carreira: aprende, sobe de liga, dinheiro |
| `node tests/revisao_carreira.mjs 40 20` | ritmo de afiar golpe e vitórias por liga em 40 carreiras |
| `node tests/ui.mjs tests/roteiros/carreira_consertos.js pasta 1280 720` (e `800 380 1`, `390 780 1`) | inscrição, demonstração, botões da aula, uma aula por semana, entrevista, cinturão vago, relógio |
| `node tests/ui.mjs tests/roteiros/golpes.js pasta 1280 720` | aba Golpes, luta com poucos golpes, save antigo |
| `node tests/ui.mjs tests/roteiros/aula.js pasta 800 380 1` e `aulas_todas.js pasta 1280 720` | aula zero, aula, treino e sparring jogados; as 48 aulas fecham |
| `node tests/ui.mjs tests/roteiros/ligas.js pasta 1280 720` | a escada inteira na tela, luta amadora de verdade, save antigo |
| `node tests/ui.mjs tests/roteiros/uniao.js pasta 800 380 1` (e `1280 720`, `390 780 1`; `PARTES=aula,noite,contas,toque`) | consertos da revisão da carreira juntada: pausa para a aula, Enter pula, toque de luvas à vista, caixa do passo, luva grande e caneleira, lona da liga, ajuda de custo, promessa da aula, vermelho, rival daqui sem nome repetido, alvos de 44 px |
| `node tests/ui.mjs tests/roteiros/saves.js pasta 1280 720` | fechar e reabrir no meio da semana, da aula, da entrevista, da luta e do resultado; levar para o elenco; apagar |
| `ORG=box node tests/ui.mjs tests/roteiros/revisao_carreira.js pasta 1280 720`, `revisao_detalhes.js`, `revisao_controle.js` | os roteiros do revisor (criador até a primeira luta; detalhes; controle) |

O parceiro e o rival são sorteados: se um roteiro falhar uma vez num passo jogado, rode de novo antes de mexer.

**Consertos da revisão da carreira juntada (união).** Dois revisores jogaram a carreira junto com o cabelo e as entradas e acharam 18 defeitos; 17 foram consertados e estão no roteiro `uniao.js`. Além dos já citados nas seções 9 e 10: o quadro dos dois lutadores sai quando o árbitro manda tocar as luvas (`st.ist >= 3` no `tick` de `js/ui/bout.js`; no celular deitado ele cobria o toque e a recusa); os botões de toque já nascem certos no primeiro quadro da luta (`vis()` de `js/ui/hud.js` chama `tickTouch`); o resultado do amador diz "Ajuda de custo" e o método não repete a palavra (`how()` em `js/ui/calls.js`); a pergunta da imprensa não fala mais em cinco rounds; no toque, cores, barrinhas dos passos, botões de câmera do boneco e barras de arrastar têm 44 px (`html.tc` no fim de `css/game.css`). O que ficou de fora, de propósito: fechar a página no meio da luta (ver "Falta" da seção 10).
