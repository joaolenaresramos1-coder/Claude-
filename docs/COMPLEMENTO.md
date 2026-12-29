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

Desempenho em computador com o freio de 4 vezes: cerca de 12 ms por quadro no chão e 2 ms em pé (só a conta do processador).

## 4. O que dá para melhorar

Ideias minhas, nada disso foi começado.

**Luta**
- Encostar o rival na grade: hoje a grade só segura o corpo, sem pose própria. Falta clinch na grade e levantar apoiado nela.
- Golpes especiais: os cinco primeiros entraram (seção 5b). Faltam a cotovelada giratória, o chute giratório na cabeça e a joelhada voadora saindo da grade.
- Por baixo: cotovelada da guarda, chute para cima e mais raspagens.
- Mais finalizações: omoplata, chave de perna, estrangulamentos de frente.
- Cansaço visível: feito (seção 5c). O que falta é alguém olhar num celular de verdade e dizer se está no ponto.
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

## 5b. Golpes novos em pé: joelhada, giratórios e voadores

Cinco golpes que saem dos botões de sempre, sem botão novo. Folha de fotos: `python3 tools/lab/folha_golpes.py saida.jpg` (depois de filmar cada um com `cena.sh`, ver abaixo).

| Golpe | Como sai | Risco de quem erra |
| --- | --- | --- |
| Joelhada em pé (`kneeB`) | Corpo + chute, colado no rival (o chute não cabe e vira joelhada) | nenhum a mais |
| Soco giratório (`spinF`) | Gancho + Upper + soco da frente | fica de costas: 0,35 s sem defesa |
| Chute giratório (`spinK`) | Gancho + Corpo + chute de trás | fica de costas: 0,4 s sem defesa; erra mais que o chute de frente (`ac`) |
| Soco voador (`super`) | direto durante o passo rápido para a frente (meio segundo) | cai sem base: 1,1 s em que a queda do rival entra muito mais fácil |
| Joelhada voadora (`flyK`) | chute alto, de perto, durante o passo rápido para a frente | o mesmo do soco voador |

- **Motor.** As linhas ficam em `STR` (`js/sim/data.js`) com as marcas `nv` (golpe especial: o rival nunca emenda dois), `open` (tempo sem defesa de quem erra), `fly` (voador), `near` (distância da aula) e `arm` (braço que bate quando não é o lado de onde a pancada chega: o soco giratório bate com o braço de trás e chega pelo lado da mão da frente). `alt()` em `js/sim/fight.js` troca o golpe do botão pelo novo (chute no corpo colado, direto e chute alto no passo rápido); a escolha dos dois botões juntos fica em `pickStrike()` de `js/ui/input.js`, que devolve o golpe antigo para quem não sabe o novo. Giratório e voador não emendam em sequência. Quem erra o voador fica com `offB` e `resolveTD` soma 26 pontos para a queda do rival. Giratório ou voador que para na guarda deixa metade do `open` sem defesa. `ac` soma na pontaria (o chute giratório tem -0,14). `cl` diz até onde o golpe fecha a distância: a joelhada voadora vai até a distância mínima dos dois mais 16 cm, senão o joelho não chega no queixo.
- **Rival.** `rare()` em `js/sim/ai.js`: pouco, só para abrir o ataque, com fôlego, na distância e sem o rival batendo; mais em kickboxer, nocauteador e contragolpeador, e o dobro com o rival balançado. A joelhada voadora quase só em rival balançado ou sem fôlego. Quem vê o rival errar um voador tenta a queda (um sorteio por erro). Conte com `node tools/lab/novos.mjs 40 [ordem|-] [estilo]`: hoje dá perto de 0,9 joelhada, 0,5 soco giratório, 0,3 chute giratório, 0,3 soco voador e 0,2 joelhada voadora por luta, e zero golpe especial logo depois de outro.
- **Liga amadora.** `ban` da Copa Galpão (`js/world/data.js`) proíbe giratório e voador, além de cotovelada e joelhada na cabeça. O botão volta a dar o golpe de antes.
- **Carreira.** Cinco técnicas avançadas a mais em `TEC` (53 no total): joelhada em pé e voadora e chute giratório nos chutes, soco giratório e voador no boxe. Quem vem do muay thai já tem a joelhada crua; quem vem do karatê, o chute giratório cru. Dica do treinador e jeito de fazer em `DICA` e `COMO` de `js/ui/aula.js`.
- **Desenho** (`js/gfx/stand.js`). Giratório (`SPIN`): o quadro inteiro do lutador gira em volta da planta do pé da frente (`turn` diz quantos graus em cada ponto do golpe, `pc` é o pivô); a cabeça olha o rival por cima de um ombro até 62 graus, vira depressa e reencontra por cima do outro (em `face()`); os pés andam com o corpo. O soco completa a volta; o chute vai meia-volta e volta por onde foi, com o tronco deitado para a coxa não passar do limite do quadril. Golpe cortado no meio termina a volta pelo lado mais curto. Voador (`FLY`): o quadril sobe em `hy` e `fly` diz o que cada pé faz no ar (altura, ponta do pé, para trás, giro). A joelhada usa o ramo `knee` de `kickLeg`: o alvo é do joelho, a canela pende. Na voadora (`hi`) a ponta do joelho sobe até a altura do queixo, para na frente do peito do rival (`J.kz`: embaixo do queixo ela ficaria dentro do peito e o contato a jogava para o lado) e, contra rival mais alto, o pulo sobe até 14 cm a mais (`J.ris`).
- **Primeira pessoa.** A câmera continua olhando o rival enquanto o corpo gira: o horizonte não roda.
- **Conferir.** `node tests/ui.mjs tests/roteiros/especiais.js pasta 1280 720` joga a lição "Golpes especiais" do treino dos botões só com os botões e confere que cada combinação solta o golpe certo. `bash tools/lab/juntas.sh nome golpes` mede as juntas de cada golpe novo limpo, na guarda e no vento (15 cenas). Filme: `VIEW=lado,frente,fp C=10 bash tools/lab/cena.sh nome def '[["spinF",1.15,{"T":0.95}]]'` (distâncias boas: kneeB 0.82, spinF 1.15, spinK 1.35, super 1.75, flyK 1.4). Botões de verdade: `MODO=tecla node tests/ui.mjs tests/roteiros/botoes_novos.js pasta 1280 720` (troque por `MODO=pad`, ou `MODO=toque ESPERA=3` com `800 380 1`); `botao_gancho.js pasta 800 380 1` confere que o botão Gancho aparece no celular para quem só sabe golpe novo; `resposta_novos.js` confere som e vibração em cada desfecho. Onde a ponta do golpe está no impacto: `bash tools/lab/onde.sh def` (ou PES, FEM, ALT). Canhoto: passe `'{"a":{"south":true}}'` como par (ou `PAR=` no `juntas.sh`); virar `F.f[0].south` com a cena já montada não vale, porque o boneco guarda a base ao nascer.
- **O que ainda dá para melhorar.** No soco voador a perna de trás encolhe mais do que estica; o ombro esquerdo torce uns 5 graus além do limite no meio do chute giratório (fora da câmera de quem joga); ninguém jogou os cinco num celular de verdade. No canhoto, o soco giratório que para na guarda volta com a mão virando depressa demais (3 ou 4 quadros com o ombro torcido no medidor; no filme é uma virada de punho). O chute alto de um lutador bem mais baixo que o rival (1,68 contra 1,96) para no peito. O painel inicial conta 6 lições no treino dos botões e agora são 7.

## 5c. Cansaço, descanso depois do gongo e chute sem espaço

Tudo desenho, em `js/gfx/stand.js`; o motor não muda.

- **Quem está pior se vê.** `fd` = cansaço do motor mais 0,6 da diferença para o rival (no máximo 0,12); `fv` vai de 0 a 1 entre 0,06 e 0,44, porque o round 3 de uma luta comum fica entre 0,28 e 0,35. Com 0,30 contra 0,35 as mãos do pior ficam uns 5 cm mais baixas que as do outro, e a cabeça e o tronco dele caem 3 a 4 graus a mais.
- **O que muda com `fv`:** respiração no tronco, nos ombros, no quadril e nas mãos; entre as trocas (`idl`, ninguém batendo e sem correr) a cabeça pende e as mãos descem mais; o braço que bateu volta 15 cm mais baixo e demora a subir (`dr`, 0,2 a 0,45 s no round 3; bloquear levanta na hora); o quadril afunda mais no passo.
- **Medir:** `node tools/lab/cansaco.mjs 0.30,0.35 0.30` (a primeira lista é o cansaço de A, o segundo número o de B; `RAIZ=/outra/copia` mede outra cópia com a mesma régua). `folego.mjs` diz em que faixa o cansaço do motor fica em cada round. Não compare duas cópias quadro a quadro pela semente: depois de um nocaute o corpo caído devolve a posição ao motor e a luta muda.
- **Descanso em pé.** Round que acaba com os dois soltos em pé: `toRest()` em `js/gfx/stage.js` segura 1,8 s (`REST`) antes do banco. A fase continua `fight`, com `st.rst` ligado, e a tela recebe a fase `rest` (`js/ui/bout.js` mostra "Ir para o córner" na hora; apertar leva direto). Agarrado, no chão ou com bote no ar vai direto para o banco, como antes. Decisão em pé: descansa até o veredito (`st.rsd`), sem mudar a hora dele.
- **Pose do descanso** (`rs`), pelo cansaço do motor: até 0,16 só solta os braços; de 0,22 em diante mãos nos quadris (`RHP`); de 0,37 a 0,46 dobra e apoia nas coxas (`RKN`). A mão desce por fora e pela frente das costelas: em linha reta passava por dentro do corpo e o contato a empurrava.
- **Conferir o descanso:** `node tools/lab/descanso.mjs [folga] [semente]` (14 linhas, todas "certo") e `node tests/ui.mjs tests/roteiros/descanso.js pasta 1280 720`.
- **Chute lateral sem espaço** (`kickLeg()`). Com o rival colado ou entrando a perna não estica, e o joelho apontado para fora girava a coxa 126 graus além do limite. Abaixo de uma perna de distância (`SJ`) o joelho passa para a frente da bacia (`SJP`); com espaço o chute é o mesmo de antes. Medir: `juntas.sh nome golpes:side,teep`. Sobra até 10 graus com o rival entrando.
- **Rival nas pausas** (`vis` em `stand.js`): quem é visto por fora relaxa mais entre as trocas (guarda do olho para o queixo, ombros caídos) e volta assim que reage. No próprio corpo em primeira pessoa isso não vale.

## 5d. Câmera, nocaute e finalização: regras que já custaram caro

- **Queda sofrida.** Quando o rival leva você ao chão, a câmera corta de uma vez para fora (`camera()` em `stage.js`, `F.drop.by`), em vez de girar por dentro dos corpos. Durante o bote dele o olhar desce até uns 33 graus; no bote fundo, até uns 45 (50 em rival bem mais baixo), com o olho 12 cm atrás, para as costas dele continuarem à vista (`btv` em `eye()`). Já tentei cortar para fora antes do encaixe: quando a queda é defendida, a câmera sai e volta por dentro da cabeça e fica pior. Recuar mais de 12 cm mostra o próprio peito.
- **Rival bem mais baixo.** O olho sobe um pouco (`this.tall`, `hkv`, `hks`), mais ainda no chute alto, para o rival não sumir atrás da própria perna.
- **Juiz.** Com os dois colados ele fica um passo atrás do rival (`fw` em `referee()`).
- **Replay.** Duas tomadas de lado, perpendiculares à linha entre os dois. No celular em pé a câmera fica mais longe.
- **Entrada com o celular em pé.** A câmera do portão vai para a frente e para trás, e o texto do telão usa só a faixa do meio (`mw` em `show()` de `arena.js`).
- **Nocaute.** A física começa na pose do golpe, que pode ter junta além do limite. Esse excesso some aos poucos (`b.ex` em `ragdoll.js`): corrigir num passo só virava velocidade e o corpo decolava até 3 m. A queda dura (`tabua`) trava na pose do golpe e só endireita ao longo de 0,9 s; quem está agachado ou no bote desaba. A colisão com o corpo de quem bateu (`part()` em `ragdoll.js`) só freia quem entra e afasta devagar, sem virar velocidade: virando, a perna do chute alto de perto jogava o nocauteado por cima da grade. Mexeu em queda, rode `node tools/lab/nocaute.mjs` (todo golpe na cabeça de 1,0 a 1,5 m e no bote; tem de dar "certo").
- **Replay.** As duas tomadas saem de lado para a linha entre os dois. `angle()` em `stage.js` passa o trecho gravado antes de mostrar e fica com o primeiro ângulo em que ninguém passa a menos de 1,6 m da lente nem tapa quem caiu.
- **Cor do uniforme.** `notSkin()` em `js/world/look.js` troca a cor principal do uniforme sorteado quando ela se confunde com a pele (e a segunda, se a estampa cobre meia peça). Não usa o sorteio, então ninguém mais muda; o que se escolhe no criador fica como está.
- **Finalização.** Bater rápido ajuda, mas acima do fôlego só rende um quarto (`subPress` em `fight.js`); técnica e cansaço decidem. `node tools/lab/finaliza.mjs` mostra a chance por toques por segundo (`RAIZ=../outra` compara com outra cópia).
- **Celular deitado** (`max-height: 520px`): faixas de aviso no alto (classe `alto` no `banner()`), córner do intervalo numa fila (`.crn`), listas com três linhas (`.lst`), caixa do treino no canto (`.aup`). No agarrado, botões que dariam o mesmo golpe viram um só (`rep()` em `hud.js`).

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
| `novos.mjs n [ordem] [estilo]` | conta os golpes novos por luta: quantos saem, entram limpos, param na guarda, erram, e se o rival emenda dois |
| `juntas.sh nome golpes`, `folha_golpes.py saida.jpg` | juntas de cada golpe novo em pé (limpo, na guarda, no vento); folha de fotos dos cinco em três momentos |
| `cansaco.mjs`, `descanso.mjs`, `torcida.mjs` | cansaço que se vê, descanso depois do gongo (seção 5c), torcida comemorando em cada arena e qualidade |
| `perf.mjs`, `subsim.mjs` | desempenho; equilíbrio da finalização |
| `finaliza.mjs`, `nocaute.mjs` | finalização: chance por toques por segundo; nocaute em pé e no bote: ninguém decola (seção 5d) |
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

- **Torcida no celular**: os lugares são ordenados de perto para longe. Os `n3` mais próximos viram gente em 3D e o resto vira busto chapado (18 triângulos, um desenho só). Quatro desses triângulos são os dois braços (parte `aP` 3 em `js/gfx/crowd.js`, altura em `BA`): com a casa calma ficam recolhidos no ombro, sem área; na comemoração o shader estica, balança e o busto pula mais alto. São tiras só de frente, que trocam de lado quando a câmera está atrás. Custo: 8% a 10% de triângulos a mais nas arenas grandes, até uns 3 ms por quadro num navegador sem placa de vídeo. Conferir: `node tools/lab/torcida.mjs` (fotos e tempo, vegas, rio e gym) e `node tests/ui.mjs tests/roteiros/torcida.js pasta 800 380 1`. Na qualidade leve sobra 18% da gente em 3D, mas nenhum lugar fica vazio.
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
- **Falta:** as telas ainda não mandam `heat` (rivalidade) nem `main`; não há locutor dentro da grade; ninguém ouviu os sons novos.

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

- **Corte de câmera nasce pronto, câmera que acompanha passa devagar.** Na ida para o banco (depois do descanso em pé, seção 5c) a câmera corta: o lutador já aparece sentado (`toBreak` não mistura). Onde a câmera acompanha (vitória, árbitro, grade) a passagem é contínua.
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

## 6f. Entrevista no centro da grade (depois da luta jogada da carreira)

- **Quando acontece**: só depois de uma luta **jogada** da carreira. A ordem não mudou: resultado, bolsa, entrevista, centro da carreira. Luta simulada continua com a entrevista do estúdio (tela `press` de `js/ui/career.js`); Lutar agora e academia não têm entrevista.
- **Onde está**: a cena é `js/gfx/interview.js` (classe `Interview`, poses `iv_host`, `iv_luta`, `iv_rival`), ligada ao palco por `st.talk()` em `js/gfx/stage.js` (fase `talk`; `endMatch()` desmonta). O painel de baixo e a regra das respostas ficam em `js/ui/entrevista.js`. `js/ui/bout.js` ganhou a opção `pos` (roda entre o "Continuar" do resultado e o fim da luta) e `js/ui/career.js` passa a entrevista por ela.
- **Regra das respostas**: cada resposta chama `Career.answer` uma vez, sai da fila `c.q` e é salva na hora. A **última** resposta já fecha a conta antes de salvar (`Career.afterCall` e `c.q = null`): fechar o jogo na tela da reação não perde a proposta do rival desafiado. Fechar antes disso e voltar abre a entrevista do estúdio com o que sobrou na fila. Quem perde ouve uma pergunta só; no empate a pergunta é outra (`DRAWQ` em `js/world/talk.js`).
- **Botão de seguir**: não responde nos primeiros 0,7 s (fica apagado) porque a resposta de baixo, ou da direita, fica exatamente embaixo dele e o segundo toque de um toque duplo caía ali. A conta usa a hora do toque (`e.timeStamp`), não a hora em que a página atendeu. A reação escrita aparece quando a torcida reage (`onReact` da cena, no relógio do palco); se a pessoa tocar em seguir antes disso, o toque só mostra a reação e o seguinte é que segue. A página da reação chama `0r`, `1r` (a pergunta a que ela responde).
- **Apresentador**: `HOSTS[arena.A.prod]`: camiseta e boné no galpão, camisa social no ginásio, terno e gravata nas arenas grandes (estampas `social` e `terno` em `js/gfx/cloth.js`). O microfone é uma peça do `Kit` presa na mão direita; `holdMic` resolve o braço para a cabeça do microfone parar na frente da boca. Ele para onde o braço chega à boca do lutador com 74% do alcance, para qualquer altura dos dois, **lado a lado** com o lutador (à mesma distância da câmera). Corpo de gente comum (músculo .16 a .2) e altura de no máximo 9 cm a mais que a do lutador: com corpo de lutador e meio passo à frente ele parecia um gigante ao lado de um peso leve na tela em pé. Na tela em pé a câmera do plano dos dois ainda vai 45 cm para o lado do lutador.
- **Medida que custou caro**: `rig.P[SI.head]` fica na altura do **queixo**. A boca está 5 cm acima, o nariz 10, os olhos 15, a sobrancelha 19; a pele do rosto fica 12 cm à frente. `faceP(v, x, y, z)` parte daí.
- **Lutador**: mãos na cintura, respira (mais fundo quanto mais cansado), passa a luva na testa, acena; ao responder, o gesto vem de `tomDe(resposta)`: provoca (aponta a câmera; o falador varre até a torcida), agradece (mão no peito; os expansivos abrem os braços), fama (punho no peito), calma (a mão marca a fala). O temperamento muda o tamanho do gesto. Quem perdeu fala de cabeça baixa; no empate (`iv.draw`) a postura é neutra: cabeça erguida, gesto menor, quase sem sorriso, e o rival fica parado (não cabisbaixo).
- **Torcida e câmera**: som por efeito (palmas, vaia, risada, coro, grito), braços na arquibancada (`A.cheer`), música baixa e a pergunta lida pelo locutor (se a opção estiver ligada). Plano dos dois, plano fechado na resposta e corte curto para a fatia mais cheia da arquibancada (`crowdAim`), com a câmera acima da grade para nenhum poste ficar na frente. Nas arenas grandes o chão em volta da grade é área de mesas, com gente de preto que não levanta o braço: `crowdAim` só conta quem está acima do chão de fora (a arquibancada começa a 16 m), somando os bonecos de perto (`cw.people`) e os de longe (`cw.busts`; no celular, com qualidade .6, a arquibancada é quase toda de bonecos de longe). Quando o alvo fica a mais de 15 m, a câmera voa para fora da grade, por cima das mesas, e para a 10 m da arquibancada (grudada nos bonecos de longe ela mostrava tábuas); em Tóquio, onde a arquibancada começa a 28 m, o alvo é o chão depois das mesas. No galpão, no ginásio e na praia a câmera continua dentro da grade, acima dela. No corte a casa acende (`lit()`: `A.hH` sobe para .82 e volta depois) e `A.cheer` já está alto quando a câmera chega. Nenhuma câmera gira. O olhar dos dois segue a lente do plano dos dois, nunca o corte (senão a cabeça salta).
- **Rival desafiado**: resposta com `e.call` chama `iv.rival(look, same)`: ele aparece na beira da grade, de moletom e calça, balança a cabeça e aponta de volta; a reação corta para ele no lugar da arquibancada. Se o desafiado é o rival **desta** luta (`same`: a revanche pedida depois da derrota ou do empate), não nasce corpo novo: quem responde é `iv.op`, que já está na grade de calção e luva (antes ele aparecia duas vezes).
- **Conferir**: `node tests/ui.mjs tests/roteiros/entrevista.js pasta 1280 720` (também `800 380 1` e `390 844 1`; `SO=vence,perde,empate,mem,grande,fecha,ultima` roda só um trecho; `QL=0.6` fixa a qualidade do celular, senão o teste cai para a mais baixa; uns 10 minutos inteiro). Filme: `node tools/lab/entrevista.mjs saida.jpg '{"arena":"gym","T":[["ask",2.2,1],["s",6,12],["answer","provoca","ooh",2.6],["s",8,10]]}'` (`["rival",1]` antes do `answer` = revanche com o rival da luta; `"draw":1` = empate; `"w":390,"h":700` = tela em pé). Juntas: `FOTOS=0 CADA=1 bash tools/lab/juntas.sh nome entrevista` (o apresentador entra como `E0`).
- **Falta**: no controle, Start com o cursor numa resposta responde (como em todo menu do jogo). `hub.enter` de `career.js` não trata fila vazia (`c.q = []`): esse estado não é mais salvo por ninguém. O cinturão continua na cintura, onde o veredito o põe (não há peça de ombro). Os figurantes de `cast.js` não têm rosto: ficam perto da grade, longe da câmera. Ninguém ouviu a risada e o coro num celular de verdade.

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
- **A lista.** `TEC`, `TOF` e `OPTT` no fim de `js/sim/data.js`: 53 técnicas em boxe, chutes e clinch, quedas e jiu-jitsu, três degraus. Intermediário pede o fundamento afiado; avançado pede o intermediário afiado e o treinador da área ou um camp.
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
| Lista dos 53 golpes, degraus e pré-requisitos | `TEC`, `TOF`, `OPTT` no fim de `js/sim/data.js` |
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

**O que a tela diz tem de bater com o que acontece.**

- Golpe que a liga proíbe (`Golpes.veta(c, k)`, a mesma lista `ban` de `LIGAS` que vai para o motor) aparece como "Proibido no amador" na aba Golpes, avisa na janela da aula, sai da conta "Você usa N golpes na luta" e nunca é a aula sugerida. A aula continua liberada.
- Preço de treinador sempre com a conta da liga e da origem (na escolha inicial, `pc0`; na aba Equipe, `pr`).
- As telas mostram só o sobrenome. `semXara(w, f, 1)` (rival da base) evita o sobrenome do jogador, o de quem está na mesa e o dos últimos 12 rivais; `SOB` tem sobrenomes só para eles. O cartão da proposta traz o nome inteiro e diz "Revanche" quando os dois já lutaram (`ja()` em `career.js` das telas).
- Resposta que mexe no olheiro devolve `ol` em `Career.efeito`, aparece como "Olheiro +2" e entra na conta da última luta na aba Liga. A conversa para em 99: quem enche o medidor é a luta.
- Comentário da torcida (`feed()`): a frase que ainda está no mural não sai de novo, e a aposta segue o estilo do lutador.
- Na aula de posição ou finalização, a plaquinha pedida fica dourada (`hud.alvo`, classe `al`).

**Regras que a revisão mudou.** Cada golpe tem uma aula por semana; a primeira aula de um golpe bem cru (abaixo de 55) para em 69, para ninguém ver "Afiado!" no primeiro dia. Repetir o treino da mesma modalidade na semana ensina metade e depois um quarto. Mudar de categoria fora da Na Grade deixa o cinturão da liga vago e zera a conta de vitórias. O que a entrevista mostra na tela sai de `Career.efeito`, a mesma conta que `Career.answer` aplica (fãs vezes o peso da liga, fama no teto da liga). Os rivais das ligas ficaram mais fortes (`lv` em `LIGAS`) e o olheiro paga mais por vitória, para a subida ter derrota sem alongar o caminho.

**Conferir.**

| Comando | Confere |
| --- | --- |
| `node tests/sim.mjs 30` | elenco sabe tudo e as ordens do córner mudam a luta |
| `node tests/golpes.mjs 40` | regras de saber golpe e a primeira luta de cada origem |
| `node tests/textos.mjs 20` | o que o jogador lê: sobrenome repetido entre rivais da base, frase da torcida repetida no mural, pergunta com letra minúscula, frase para o olheiro que não diz quanto somou, golpe proibido contado como usado (`RAIZ=../outra` mede outra cópia) |
| `node tests/world.mjs 7 carreira` (`academia`, `antiga`; `PREGUICA=1`, `SEMBICO=1`) | 3 anos de carreira: aprende, sobe de liga, dinheiro |
| `node tests/revisao_carreira.mjs 40 20` | ritmo de afiar golpe e vitórias por liga em 40 carreiras |
| `node tests/ui.mjs tests/roteiros/carreira_consertos.js pasta 1280 720` (e `800 380 1`, `390 780 1`) | inscrição, demonstração, botões da aula, uma aula por semana, entrevista, cinturão vago, relógio |
| `node tests/ui.mjs tests/roteiros/golpes.js pasta 1280 720` | aba Golpes, luta com poucos golpes, save antigo |
| `node tests/ui.mjs tests/roteiros/aula.js pasta 800 380 1` e `aulas_todas.js pasta 1280 720` | aula zero, aula, treino e sparring jogados; as 53 aulas fecham |
| `node tests/ui.mjs tests/roteiros/ligas.js pasta 1280 720` | a escada inteira na tela, luta amadora de verdade, save antigo |
| `node tests/ui.mjs tests/roteiros/uniao.js pasta 800 380 1` (e `1280 720`, `390 780 1`; `PARTES=aula,noite,contas,toque`) | consertos da revisão da carreira juntada: pausa para a aula, Enter pula, toque de luvas à vista, caixa do passo, luva grande e caneleira, lona da liga, ajuda de custo, promessa da aula, vermelho, rival daqui sem nome repetido, alvos de 44 px |
| `node tests/ui.mjs tests/roteiros/saves.js pasta 1280 720` | fechar e reabrir no meio da semana, da aula, da entrevista, da luta e do resultado; levar para o elenco; apagar |
| `ORG=box node tests/ui.mjs tests/roteiros/revisao_carreira.js pasta 1280 720`, `revisao_detalhes.js`, `revisao_controle.js` | os roteiros do revisor (criador até a primeira luta; detalhes; controle) |

O parceiro e o rival são sorteados: se um roteiro falhar uma vez num passo jogado, rode de novo antes de mexer.

**Consertos da revisão da carreira juntada (união).** Dois revisores jogaram a carreira junto com o cabelo e as entradas e acharam 18 defeitos; 17 foram consertados e estão no roteiro `uniao.js`. Além dos já citados nas seções 9 e 10: o quadro dos dois lutadores sai quando o árbitro manda tocar as luvas (`st.ist >= 3` no `tick` de `js/ui/bout.js`; no celular deitado ele cobria o toque e a recusa); os botões de toque já nascem certos no primeiro quadro da luta (`vis()` de `js/ui/hud.js` chama `tickTouch`); o resultado do amador diz "Ajuda de custo" e o método não repete a palavra (`how()` em `js/ui/calls.js`); a pergunta da imprensa não fala mais em cinco rounds; no toque, cores, barrinhas dos passos, botões de câmera do boneco e barras de arrastar têm 44 px (`html.tc` no fim de `css/game.css`). O que ficou de fora, de propósito: fechar a página no meio da luta (ver "Falta" da seção 10).
