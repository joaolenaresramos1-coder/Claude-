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

`key()` e `closest`/`cp` em `duo.js`; em `holds.js`, `HUG`, parte de `WAY`, `DROP.k`, `SUB.k`, `LIMP` e os golpes de `BLOW` que já têm caminho calculado; `tools/pose/guides.mjs`. Confira o uso antes de apagar: `Solo` ainda usa `KNEELUP`, `GETUP`, `STANCE` e `DOWN`, e `gUp` ainda usa `BLOW`.
