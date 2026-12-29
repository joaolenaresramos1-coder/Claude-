# Cabelos: guia para quem vai continuar

O cabelo antigo era um volume liso reduzido às cegas: touca com faixa preta na testa, nuca em dentes e nenhum degradê de verdade. O sistema novo monta cada corte triângulo por triângulo, com a linha do cabelo desenhada, tom por faixa e degradê que raspa a lateral de fato.

**Estado: os 65 cortes do catálogo são do sistema novo** (homem e mulher); o careca é só a pele. Não sobrou desenho antigo: o cabelo esculpido em volume saiu de `tools/sculpt/parts.mjs` e de `js/gfx/gear.js`. A lista do que cada etapa fez e do que ficou fraco está na última seção.

## Como funciona

O cabelo de um lutador é a soma de duas partes, montadas em `drawHairNew` (`js/gfx/gear.js`):

1. **Camada da pele** (`scalpLayer` em `js/gfx/hair.js`). São os próprios triângulos da cabeça e da nuca, recortados na linha do cabelo, fatiados nos degraus do degradê e levantados 1,2 mm. Ela desenha a linha do cabelo, o raspado, os degraus do degradê e o risco de navalha (uma fenda na camada). Nunca fura, porque é a própria pele.
2. **Malha do corte** (peça `p.NOME.m` e `p.NOME.f` em `assets/`). Feita pela receita do corte em `tools/sculpt/hair.mjs`, com as ferramentas de `tools/sculpt/hairkit.mjs`.

O que cada ponto e cada face da malha guardam:

| Dado | Para que serve |
| --- | --- |
| `.pos` | posição do ponto |
| `.sk` | o ponto da pele debaixo dele: é para lá que ele vai quando o degradê passa |
| `.lv` | a partir de qual degradê ele cola na pele (1 baixo, 2 médio, 3 alto; 0 nunca; 4 = preso à pele mas nunca some, como a base da crista) |
| `.tw` | quanto ele balança com os ossos do rabo (0 = cabeça, até 3 = ponta) |
| `.col` (por face) | tom: 0 base, 1 claro, 2 escuro, 3 sombra · +4 = ponta ou mecha (pega a segunda cor) · +8 = elástico · +16 = fica debaixo de boné e gorro |

- **Degradê** (`look.fade` 0 a 3; `look.fadeS` = na pele): as fileiras até a linha escolhida colam na pele e as faces coladas somem. Os degraus quem desenha é a camada.
- **Pontos presos** (`lv > 0`) são colados no triângulo da pele debaixo deles (`hairFit`) e herdam os ossos dele. Sem isso a nuca fura: a cabeça cresce 27% na proporção do jogo e o pescoço não.
- **Chapéu**: boné, gorro e capuz deixam só as faces marcadas `fica` e a camada cobre a cabeça toda. A faixa aperta o cabelo contra a cabeça.
- **Barba**: com degradê, a costeleta volta a escurecer para baixo até encontrar a barba.
- **Balanço**: os ossos `tail1`, `tail2` e `tail3` (uma fila só, atrás da cabeça) balançam na luta se o corte tiver `tail: 1` na tabela `HAIRX` (ou se o id casar com a regra antiga em `setTails`, `js/gfx/fighter.js`).
- **Primeira pessoa**: a cabeça de quem joga some inteira, com cabelo, barba e chapéu. Cabelo comprido não tampa a visão.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `tools/sculpt/hair.mjs` | a receita de cada corte e as peças compostas (`crest`, `curls`, `tail`) |
| `tools/sculpt/hairkit.mjs` | o kit: crânio, casca (`cap`), tubo, espeto, pedra, folga sobre a pele, gravação da peça |
| `tools/sculpt/troca.mjs` | põe as peças refeitas no pacote sem tocar nas outras; `--confere` compara com o git |
| `js/gfx/hair.js` | linhas do cabelo e do degradê (`HL`, `FD`), camada da pele, montagem da peça no jogo |
| `js/gfx/gear.js` | `drawHairNew`: junta camada e malha, tons e cores |
| `js/gfx/looks.js` | `HAIRS` (nome na tela) e `HAIRX` (dados de cada corte novo) |
| `js/world/look.js` | `hairPlus` e a tabela `HNEW`: sorteio do cabelo novo no elenco |
| `js/ui/maker.js` | aba Cabelo do criador (corte, cor, mechas, degradê, na pele, risco) |
| `tools/lab/cabelos.mjs` | folha de fotos dos cortes |
| `tools/lab/antes_depois.py` | folha de antes e depois |
| `tools/lab/elenco_cabelo.mjs` | prova de que o sorteio só mudou o cabelo |
| `tests/roteiros/cabelo.js` | roteiro da aba Cabelo |

## Ferramentas (comandos exatos)

Rode da pasta do jogo. `T` é uma pasta de rascunho qualquer.

```bash
# 1. refazer as peças e pôr no pacote (1 s cada)
node tools/sculpt/hair.mjs m $T/n1 && node tools/sculpt/hair.mjs f $T/n1 && node tools/sculpt/troca.mjs $T/n1
node tools/sculpt/hair.mjs m $T/n1 curto,rabo            # só alguns cortes (o arquivo da pasta passa a ter só esses)

# 2. folha de fotos (3 a 12 s). Sai em SAIDA_1.jpg, SAIDA_2.jpg...
# sem fade=, a folha usa o degradê que o corte traz (HAIRX); cor2 aceita uma cor só; vistas=@giro:altura (graus) = vista qualquer
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto,midfade fade=0 w=250 h=320 vistas=frente,quina,lado,quina2,costas,cima lado=1 por=6
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto fade=0,1,2,3 vistas=quina,costas lado=4 por=16     # os quatro degradês
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto fade=1,2,3 'extra={"fadeS":1}'                      # degradê na pele
node tools/lab/cabelos.mjs SAIDA g=m cortes=midfade fade=2 risco=1,2,3 zoom=1.7 dy=.02 vistas=quina,lado,lado2
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto pele=0,9 cor=0,7,10 fade=2 vistas=quina,lado       # pele clara e escura, preto, loiro, grisalho
node tools/lab/cabelos.mjs SAIDA g=f cortes=rabo cor=1 cor2=14 vistas=quina,quina2                    # segunda cor (cor2 aceita um valor só)
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto extremos=1 fade=2                                   # medidas da cabeça no máximo e no mínimo
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto chapeu=bone,gorro,faixaH,capuz vistas=quina,lado,costas
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto barba=cheia fade=0,2 zoom=1.25 vistas=quina,lado
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto 'f={"headW":1}'                                     # uma medida do rosto de cada vez
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto,rabo modo=jogo por=6                               # dentro da luta: olhos de quem joga, de perto e câmera de TV
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto,rabo fade=0,2 modo=elenco                          # foto pequena do elenco
node tools/lab/cabelos.mjs SAIDA g=f cortes=rabo modo=balanco quadros=6 passo=5 olho=lado lado2=320 espera=420   # rabo balançando na luta
node tools/lab/cabelos.mjs SAIDA g=m cortes=curto fade=0 zoom=3.4 dy=-.082 w=640 h=400 vistas=costas,quina2 cor=7 ss=2 'extra={"hdbg":2}'   # de perto, só a camada

# 3. antes e depois (as folhas de depois têm de ser lado=1, com as 4 vistas padrão)
node tools/lab/cabelos.mjs $T/d g=m cortes=curto,moicano fade=1 lado=1 por=2
python3 tools/lab/antes_depois.py PASTA_DAS_FOTOS m SAIDA.jpg $T/d_1.jpg curto,moicano

# 4. provas
node tools/sculpt/troca.mjs --confere 816ebb0 '^p\.(curto|midfade|moicano|cacheado|rabo|raspado)\.'   # nada mudou no pacote fora dessas peças
node tools/lab/elenco_cabelo.mjs grava DEPOIS.json && node tools/lab/elenco_cabelo.mjs compara ANTES.json DEPOIS.json     # os 176 do elenco de World.create(2026)
node tools/lab/elenco_cabelo.mjs conta                                                                               # quantos lutadores com cada corte, agora
node tests/ui.mjs tests/roteiros/cabelo.js PASTA 1280 720      # aba Cabelo (também com 800 380 1)
```

Opções da folha de fotos: `g` m ou f · `cortes` ids com vírgula ou `todos` · `modo` folha, jogo, elenco ou balanco · `pele`, `cor`, `fade`, `risco`, `barba`, `chapeu` aceitam vários valores com vírgula (uma linha para cada) · `vistas` frente, quina, lado, costas, lado2, quina2, cima, baixo · `zoom`, `dy` (sobe ou desce o quadro) · `w`, `h` tamanho de cada vista · `por` cortes por folha · `lado` colunas · `ss` nitidez · `extra` qualquer campo do visual em JSON.

`hdbg` (só para conferir): `1` tira a camada da pele e mostra só a malha; `2` tira a malha e mostra só a camada. Serve para saber de qual das duas vem um defeito.

O "antes" do elenco (`ANTES.json`) se faz no código de antes da frente: `git archive 816ebb0 js tools/lab assets/human.json | tar -x -C PASTA`, copiar `tools/lab/elenco_cabelo.mjs` para lá e rodar `grava` dentro dela.

## Criar um corte, do começo ao fim

1. **Receita** em `tools/sculpt/hair.mjs`, no bloco do tipo do corte:

   ```js
   // militar: máquina 3 em cima e 1 dos lados, linha feita na máquina
   cut('militar', M => { const T = prof([0, 1.5, 2, 3, 5, 5.5, 5.5, 5]); cap(M, K, { ln: 'q', crown: 26, T: (a, v) => T(v), tone: (a, v) => v === 4 && a < 80 ? claro | ponta : base }); }, { ln: 'q' });
   ```

   Esse é o esqueleto mais simples (330 triângulos); o militar do jogo já tem textura de máquina por cima disso. `prof([...])` são as grossuras em milímetros, da linha do cabelo ao topo. O último argumento são os dados da peça: `ln` (linha do cabelo), `lat` (0 a 1: a cabeça fica raspada nessa força por baixo, como no moicano).
2. **Gerar e empacotar**: `node tools/sculpt/hair.mjs m $T/n1 && node tools/sculpt/hair.mjs f $T/n1 && node tools/sculpt/troca.mjs $T/n1`. A troca avisa quantas peças ficaram iguais byte a byte e confere que não mexeu em mais nada.
3. **Catálogo** em `js/gfx/looks.js`: o nome em `HAIRS` (corte novo) e uma entrada em `HAIRX`, mesmo vazia: `militar: { fade: 1 }`. Campos: `p` (usa a peça de outro corte), `fade` (o degradê que o corte traz), `fadeS: 1` (traz na pele), `razor` (chance de risco no sorteio), `lat: 1` (lateral raspada: o risco aparece sem degradê), `tail: 1` (tem parte que balança). Ponha o id também num grupo de `HAIRG` (é o que organiza a aba Cabelo do criador; corte fora de `HAIRG` aparece no grupo "Outros").
4. **Sorteio** (só corte novo): peso na tabela `HNEW` de `js/world/look.js`, por grupo (`afr`, `asi`, `eur`, `lat`) e sexo (`h`, `f`). Não mexa em mais nada de `genLook`: a ordem do sorteio não pode mudar. Corte comprido ou preso: ponha `fade: 0` no `HAIRX` ou acrescente o id em `LONGH`, para não sair com a lateral na máquina.
5. **Olhar**: folha de perto (homem e mulher), degradês, loiro, extremos, chapéu, barba, dentro da luta e foto do elenco. Comparar com `antes_*.jpg`.
6. **Provar**: `elenco_cabelo.mjs compara`, `troca.mjs --confere`, os dois `tests/ui.mjs tests/roteiros/telas.js`, `tests/world.mjs 7 carreira`.
7. Se o arquivo `assets/human.b64.json` crescer, ajuste `TOTAL` em `js/main.js`: é a soma em bytes dos arquivos de `assets/` que o jogo baixa (`ls -l assets`), arredondada. Hoje 2,88 milhões.

## O kit

Ângulo `a` em volta da cabeça: 0 = meio da testa, 90 = orelha, 180 = meio da nuca. A peça é só a metade direita e o jogo espelha.

Corte assimétrico (risca de lado, franja varrida): `both: 1` na casca e `sym: 0` nos dados da peça. Aí `a` vai de -180 a 180 (negativo = o outro lado) e as contas que usam o ângulo precisam de `Math.abs(a)`. Testado com degradê:

```js
cut('lado', M => { const T = prof([0, 3, 4.5, 6.5, 12, 14, 13, 11]); cap(M, K, { both: 1, crown: 26, T: (a, v) => T(v) + (v >= 4 && a < 0 ? .014 : 0), edge: a => .005 * ss(54, 30, Math.abs(a)), tone: (a, v) => v < 0 ? escuro : a < 0 && v >= 4 ? claro | ponta : base }); }, { sym: 0 });
```

Esse é só o esqueleto (um lado mais alto que o outro): a risca e a onda ainda têm de ser desenhadas.

Fileiras `v` da casca: 0 = linha do cabelo · 1, 2, 3 = linhas do degradê baixo, médio e alto (com 0.5, 1.5 e 2.5 no meio) · 4 = onde a cabeça arredonda · 5 e 6 = anéis do alto · 7 = redemoinho.

| Ferramenta | Faz | Opções principais |
| --- | --- | --- |
| `cap(M, K, o)` | casca que segue o crânio | `T(a, v)` grossura · `D(a, v)` empurrão · `tone(a, v)` tom da faixa que começa em `v` (`-1` = parede da linha do cabelo) · `edge(a)` parede na linha do cabelo (franja, topete) · `ln` linha (`n` natural, `q` na máquina, `e` entradas, `r` redonda) · `crown` redemoinho para trás · `both: 1` os dois lados |
| `crest(M, o)` | crista do meio em gomos (moicano) | `t0`, `t1` de onde até onde · `n` gomos · `h(u)` altura · `wd(u)` meia largura · `saw` vale entre gomos · `lean` deita para trás |
| `curls(M, C, L, T, o)` | pedras de cacho sobre a casca | `L` = lista `[ângulo, fileira, raio, altura, giro]` · `tones` tom de cada pedra · `FLAT` no giro deixa uma aresta para baixo (franja) |
| `gem(M, c, up, r, h, o)` | uma pedra facetada (cacho, coque) | `n` lados · `k` tamanho do topo chato |
| `tube(M, caminho, sec, o)` | tubo facetado (rabo, trança, dread, elástico) | `sec(i)` = `[largura, altura]` · `n` lados · `half: 1` só a metade · `shape` `tri`, `dia`, `ngon` · `tw(i)` balanço · `cap0`, `cap1` tampas |
| `tail(M, S, pts, tone)` | rabo de seis lados pelo meio de trás | `pts` = `[desce, vai para trás, largura, fundura]` |
| `spike(M, c, ponta, r, n)` | espeto (pirâmide) | |
| `M.held(lv, sk, fn)` | tudo o que `fn` criar some junto quando o degradê chega em `lv` | cachos e mechas das laterais |
| `C.at(a, v)` | ponto da pele num ângulo e fileira quaisquer | para pousar peças |
| `skin(t, b)` | ponto da pele pela volta do meio (`t`: 0 frente, 90 topo, 180 nuca; `b` abre para o lado) | |
| `wrap` | sobe a casca até a pele não furar (roda sozinho no fim de `cap`) | |

Linhas do cabelo e do degradê: tabelas `HL` e `FD` em `js/gfx/hair.js`, uma altura por coluna de `COLS`. O escultor e o jogo leem as mesmas tabelas. **Quem mexer numa linha tem de refazer todas as peças** (`hair.mjs m` e `f`).

### Mechas, tufos e famílias de degradê (etapa 2: "mais detalhes")

O detalhe de um corte vem de **mechas de verdade na malha**, postas em fileiras por cima da casca, como telha: cada fileira cobre a raiz da seguinte. A casca do alto fica no tom `escuro` (aparece nos vãos), as mechas em `base`, e algumas pontas em `claro | ponta` (é o que a segunda cor pinta).

| Peça | Onde | Para que serve |
| --- | --- | --- |
| `lock(M, K, s, d, o)` | hairkit.mjs | uma mecha: lâmina de duas águas presa na casca, ponta solta. `seg: 3` = mais comprida e curva · `free: 1` = reta no ar (franja que sai para a frente) em vez de deitada no crânio |
| `thatch(M, C, T, rows, o)` | hair.mjs | fileiras de mechas. `rows = [[fileira v, quantas, ângulo de, até, comprimento mm, largura mm, levanta mm, giro°, quilha mm], ...]` · `flow(a, v, p)` = para onde o cabelo corre · `mess` = bagunça em graus |
| `tufts(M, C, T, rows, o)` | hair.mjs | tufos em pé (pirâmides): espetado e high fade. `rows = [[v, quantos, de, até, comprimento mm, largura mm], ...]` |
| `radial(crown, sweep)`, `forward(...)`, `combed(up, dn)` | hair.mjs | os três jeitos de o cabelo correr: saindo do redemoinho, para a frente, penteado para trás |
| `TOP(len, w, lift, k)`, `SIDE(len, w)`, `BOTH(rows)` | hair.mjs | fileiras de costume: as quatro do alto, as duas das laterais (somem com o degradê), e as mesmas nos dois lados (corte assimétrico) |
| `quiff`, `parted`, `hawk`, `box` | hair.mjs | fábricas: topete (topete, lowfade, pompadour), risca de lado (lado; o Social é o `lado` com degradê, por `HAIRX.social.p`), crista baixa de mechas cruzadas (faux, burst), tampo reto (flat, hightop) |
| `cap(..., { mid: n })` | hairkit.mjs | fileiras a mais entre a linha do degradê alto e onde a cabeça arredonda. Obrigatório nas famílias `t` e `b` |

**Famílias de degradê** (`FDS` em js/gfx/hair.js, a mesma tabela para o escultor e para o jogo): a linha do cabelo aceita `:letra`, por exemplo `ln: 'n:t'`. Sem letra = o degradê de sempre (três linhas em volta da cabeça). `t` = americano (só costeleta, volta da orelha e pé da nuca) · `m` = mid fade de barbearia (linhas mais altas, descendo atrás da orelha) · `b` = meia-lua em volta da orelha (moicano, mullet, moicano degradê).

Ponto de mecha solta não guarda a pele debaixo (`.sk` e `.lv` só cobrem os primeiros pontos da peça, os presos): foi o que fez o pacote caber. Peça simétrica pode ter mecha cruzando o meio até 5 cm.

O que deu errado nesta etapa (não repita): mecha da borda caindo reta para baixo (vira tigela) · três mechas soltas lado a lado na mesma altura na testa (vira aba de boné) · faixa de trás do moicano com a mesma grossura até embaixo (vira bloco) · parede da frente do topete reta para a frente (fica preta por baixo, parece viseira: suba em rampa, `D` na fileira 0) · mecha deitada como tufo em pé (some: use `tufts`) · peça assimétrica custa o dobro (americano, lado e joãozinho têm 11 KB cada; só use `both: 1` quando o corte pede).

Folha da foto do dono ao lado do jogo: `python3 tools/lab/ref_lado.py FOTO.jpg JOGO.jpg[,JOGO2.jpg] SAIDA.jpg [altura] [corte_de_cima] [corte_de_baixo]`, com a vista feita por `vistas=@giro:altura` (graus) em cabelos.mjs. As fotos do dono não entram no repositório.

## O que funciona

- **Redemoinho para trás** (`crown: 26`; `46` no cabelo puxado). Com o centro no topo, o alto vira guarda-chuva ou pizza e a cabeça fica pontuda.
- **Tom por lugar, não por sorteio.** Base em quase tudo. Claro em poucas facetas grandes (faixa da franja, um gomo sim e um não). Escuro só em parede, vão e face de dentro. A faixa junto à linha do cabelo fica em `base`, para casar com a camada.
- **Costeleta em ponta** e canto da têmpora na linha do homem: dá cara de corte feito.
- **Franja como parede** (`edge`) em vez de aba: nasce na pele e sobe.
- **Pedras de cacho grandes e desencontradas** (a de cima cai no vão das de baixo), com a casca escura só no alto. Na franja, pedra com `FLAT`.
- **Rabo em gota com a ponta cortada** e a face de dentro escura.
- **Conferir com cabelo loiro (`cor=7`) e de perto.** No castanho quase todo defeito some.
- **`hdbg`** para saber se o defeito é da malha ou da camada.

## O que não funciona (já tentado)

- Painel grande em tom escuro (atrás da cabeça, em leque no redemoinho): no loiro vira buraco ou mancha verde.
- Alternar claro e base em todas as colunas: vira guarda-sol listrado.
- Picote (`chop`) até o redemoinho: vira estrela. Ele some perto do centro (`CW`).
- Pedras de cacho pequenas e espalhadas sobre casca escura: vira pipoca.
- Pedras soltas na borda da nuca: bolas penduradas.
- Rabo afinando até virar agulha; crista fina em lâmina (de frente parece prego).
- Conferir só os pontos da pele na folga: a pele fura no meio do triângulo. A folga (`wrap`) confere pontos, meios de aresta e centros.
- `crown` acima de uns 50: o redemoinho desce abaixo da fileira 4 na nuca e a casca dobra.
- Peso de balanço fora da altura dos ossos do rabo: ele gira em volta de um ponto longe e levanta feito tábua (use `twY`).
- Pintar o cabelo no mapa da pele da nuca: abaixo de 1,667 m parte dos triângulos é do mapa do tronco e a tinta vira dente. Por isso a camada é malha.

## Limites conhecidos

- O rabo balança pouco com o lutador parado em guarda.
- Só existe uma fila de ossos de balanço: duas tranças balançam juntas.
- Cabelo comprido solto não bate no ombro nem nas costas.
- De frente, o rabo de cavalo parece um corte curto (o rabo fica atrás da cabeça). Um rabo alto resolve: está no plano.
- Ponto a mais de 63 mm da pele não pode entrar no degradê (limite do formato): parte alta fica com `lv: 0`.

## Conferir antes de entregar

| Comando | Tem de dar |
| --- | --- |
| `node tools/sculpt/troca.mjs --confere REV 'REGEX_DOS_SEUS_CORTES'` (REV = o commit de antes; a expressão casa com `p.nome.m`) | "nada mudou fora de ..." |
| `node tools/lab/elenco_cabelo.mjs compara ANTES.json DEPOIS.json` | "só cabelo, degradê, risco e cor do cabelo mudaram" |
| `node tests/ui.mjs tests/roteiros/telas.js PASTA 1280 720` e `... 800 380 1` | "nenhum erro" |
| `node tests/ui.mjs tests/roteiros/cabelo.js PASTA 1280 720` | "nenhum erro" |
| `node tests/world.mjs 7 carreira` | "tudo certo" |
| `node tests/sim.mjs 30` | tudo OK |

E olhar as folhas: o julgamento é pelo olho.

## Mexidas fora dos arquivos do cabelo

- `js/gfx/fighter.js`: uma linha nova de `import` e a condição de `setTails`, que agora também aceita `tail: 1` da tabela `HAIRX`.
- `js/gfx/gear.js`, `js/world/look.js`, `js/ui/maker.js`: uma linha de `import` do cabelo novo em cada um.
- `js/main.js`: só o número `TOTAL` da barra de carregamento.
- `js/gfx/human.js` (acabamento): linhas novas logo depois de `add`: `add.hair` e `HSH` (luz das faces do cabelo viradas para baixo ou para dentro).
- `js/ui/nav.js` (etapa final): uma condição em `move`. Para baixo a partir de uma fila de fichas que rola de lado (`.chips.row`) o cursor do controle vai para o botão de baixo; antes rolava a página e ficava parado na fila.

## Mecha que afina, tufo grosso e o que as fotos do dono ensinaram

- `lock` (tools/sculpt/hairkit.mjs) faz um gomo que afina da raiz à ponta, com quilha (`h`, ou `kf` em fração da largura no `thatch`), barriga (`arc`), ponta rombuda (`blunt`), ponta que foge de lado (`curl`) e quilha fora do meio (`ko`). Mecha solta (`free`) vem fechada por baixo: o jogo só desenha a face de fora.
- `thatch` nunca faz duas mechas iguais (`jl`, `jw`, `jv`, `mess`); `lk(a, v)` encurta por lugar (lados, frente). `tufts` faz tufos curtos e grossos (topo texturizado, militar, high fade).
- Volume: a casca do alto tem de ter 3 a 4,5 cm (americano 37 mm, mid fade 44, moicano 47). Com 2 cm o corte fica colado na cabeça.
- Degradê: desenhe as linhas da família pensando no que a massa deixa ver; confira com `'extra={"hdbg":2}'`. Três faixas visíveis pedem degraus altos (a cor mistura em luz).
- Frente: faixa da testa em tom de base e com pouco avanço; escura e avançada vira viseira. Franja que avança = gomos soltos, não mecha deitada (deitada desce pela testa e vira dente).
- `prof()` devolve metros: não divida por 1000 de novo.
- Linha do cabelo `a` = natural com a nuca comprida (americano). Família `m` cai atrás da orelha; `b` abre mais para trás.
- Ferramenta: `bash tools/lab/cabelo_ver.sh corte m @128:12,@90:4,@180:6` refaz, empacota e fotografa de uma vez.

## Turma B: crespos, tranças, dreads, presos e compridos

Receitas nos blocos "ferramentas da turma B", "cacheados" e "presos" de `tools/sculpt/hair.mjs`. Nomes e dados em linhas próprias no fim de `HAIRS`/`HAIRX` (`Object.assign` em `js/gfx/looks.js`) e pesos do elenco em `HB`/`HFB` (`js/world/look.js`).

| Peça | Para que serve |
| --- | --- |
| `rope(M, estações, o)` | corda de n lados: trança, dread, twist, rabo fora do meio. Cada estação pode ter pele própria (`sk`, `lv`) e balanço (`tw`). `flat: 1` = só a metade de cima (trança rente à cabeça) |
| `beads(caminho, gomos, w, h)` + `BTONE` | estações de trança: gomo largo, emenda apertada, um claro e um de base. É o que se lê de longe |
| `cornrows(M, ln, aberturas)` | tranças nagô da testa à nuca; o couro aparece entre elas porque a peça não tem casca (`lat: .5` = camada da pele raspada) |
| `strands(M, C, fileiras, o)` | cordas que nascem no alto, deitam sobre a cabeça e caem (dreads, box braids). As dos lados acabam acima do ombro e seguem só a cabeça; as de trás são mais compridas e balançam |
| `fall(p0, d0, L)` e `clear(p, folga)` | caminho que cai com o peso e ponto afastado do corpo: usam o campo do corpo esculpido, então nada entra no pescoço, no trapézio nem nas costas em repouso |
| `veil(M, colunas, col, o)` e `long(nome, o)` | cortina do cabelo comprido (chanel, ondulado, comprido, cacheado comprido). Tem face de dentro: o jogo só desenha a face de fora e, sem ela, se vê através do cabelo ao lado do pescoço |
| `pulled(M, elástico, o)` | casca de cabelo puxado com marcas de pente (rabo, coque, trança); `part: 1` = risca no meio |
| `knot`, `midKnot`, `band`, `midBraid` | coque e pompom, elástico e trança grossa pelo meio das costas |
| `fro(nome, o)` | crespo em volume: casca grossa de relevo irregular e pedras baixas e largas. `ball` = cresce em raio (bola do black power); `front` = mais fino sobre a testa |
| `nubs(nome, fileiras, o)` | gomos em pé no alto (twists, dreads curtos) sobre base escura, lateral na máquina |
| `loosen(M)` | solta do degradê os pontos a mais de 6 cm da pele (limite do formato) |

O que deu certo: trança em gomos alternando claro e base · nagô sem casca · dread de 4 lados com a face de dentro escura · pontas (`ponta`) no fim de dread, trança e twist (segunda cor) · nó no alto da cabeça sem `fica` (debaixo de boné e gorro ele some; com `fica` atravessava o chapéu) · o que fica na nuca ou cai pelas costas tem `fica`.

O que deu errado (não repita): twist de 3 lados torcido (vira folha pontuda: use 4 lados, ponta rombuda) · twists espalhados sobre a cabeça raspada (parece doença: base escura no alto e lateral em degradê) · black power crescendo de lado na linha do cabelo (vira aba; use `ball`) e com pedras altas de 4 lados (viram penas na silhueta; use platôs de 6 lados bem afundados) · rabo alto fino e arqueado (vira cano; use gota larga) · maria-chiquinha saindo para os lados (vira chifre; comece já caindo) · mecha do alto correndo para a frente em cabelo comprido (vira dente na testa; corra para os lados a partir da risca) · tom escuro em xadrez no loiro (arlequim) · segunda cor em pedras sorteadas do black power (remendo).

Limites: uma fila só de ossos de balanço (duas tranças e a maria-chiquinha balançam juntas) · o cabelo comprido não bate no ombro: a folga é conferida só em repouso · peças com mais de 1.300 triângulos: dreads, box braids, twists, dreads curtos, chanel com franja.

## Etapa final: criador, elenco, chapéus e limpeza

**Aba Cabelo do criador** (`t_cabelo` e ação `hg` em `js/ui/maker.js`): fila de grupos que rola de lado, os cortes do grupo, depois Laterais (degradê, na pele, risco de navalha) e Cor. Os grupos são `HAIRG` em `js/gfx/looks.js` (`hairGroups()` devolve a lista pronta e põe em "Outros" o que faltar). A aba abre no grupo do corte que o lutador tem. No controle: gatilhos trocam de grupo, ombros trocam de aba. O roteiro `tests/roteiros/cabelo.js` escolhe os 61 cortes um a um, acusa botão cortado, pequeno ou por cima de outro, roda "Sortear tudo" 60 vezes e repete o caminho no controle e no teclado.

**Elenco** (`HNEW` em `js/world/look.js`, uma tabela por grupo e sexo): chance de corte novo de 36 a 55%. `tests/roteiros/elenco.js` fotografa a tela Elenco de cada categoria e monta folhas com as 16 fotos e o nome do corte (`rostos_N.jpg`).

**Chapéus** (`hairGeo` em `js/gfx/hair.js`):
- Boné e gorro: só ficam os triângulos marcados `fica`, e agora eles são cortados na borda do chapéu. `hatRim` lê a borda de baixo da peça do chapéu (pelas arestas, de 10 em 10 graus); o que está inteiro acima dela some e os pontos que sobram descem até ela. Antes, dreads, box braids e cabelo comprido passavam por cima do gorro.
- Faixa: os pontos presos à pele já eram apertados debaixo dela; agora as mechas soltas também (pela pele do ponto preso mais próximo). Antes a faixa aparecia aos pedaços entre as mechas, atrás.
- Capuz esconde tudo. O treinador usa boné sobre o militar; o árbitro é careca.

**Limpeza**: saíram o desenho antigo do cabelo, o balanço antigo do rabo e a pintura antiga do degradê e do risco em `js/gfx/gear.js` (só o careca ainda usa a tinta, para a sombra do couro), e as 28 receitas antigas de cabelo de `tools/sculpt/parts.mjs` (o grupo `hair` de lá ficou só com boné, gorro e faixa). Conferido: a folha de careca, raspado, curto, rabo e dreads ficou idêntica ponto a ponto antes e depois da limpeza.

**Ferramentas novas**
```bash
bash tools/lab/cabelo_final.sh m SAIDA.jpg PASTA_DE_RASCUNHO     # folha de todos os cortes por grupo, com o nome (uns 2 minutos)
node tools/lab/cabelos.mjs SAIDA cortes=... rot=nome barra=30    # etiqueta só com o nome do corte
node tools/lab/perf_cabelo.mjs careca,midfade,dreads m 4         # custo do cabelo na luta: montar, triângulos e quadro
node tools/lab/abrir.mjs 4 4                                     # tempo de abrir o jogo com o processador freado
node tests/ui.mjs tests/roteiros/elenco.js PASTA 1280 720        # tela Elenco de cada categoria e folhas de rostos
```

**Medidas** (máquina de teste, dividida com outras tarefas: valem para comparar, não como número absoluto)
- Arquivos de `assets/`: 2.534 KB no total (`TOTAL = 2.53e6`). `human.b64.json` tem 1.467 KB (632 KB comprimido); antes do cabelo novo eram 785 KB (323 KB comprimido).
- Abrir o jogo com o processador 4 vezes mais lento: 2,2 s agora, 2,5 s na versão de antes do cabelo (não ficou mais lento; a diferença é ruído). A rede não entra nessa conta: o celular baixa 309 KB a mais.
- Na luta: dois lutadores de mid fade somam 3.900 triângulos aos 47.000 da cena (8%). O tempo do quadro não muda de forma que dê para medir.
- Maiores cortes (triângulos, homem): mid fade 1.708, dreads curtos 1.422, dreads 1.352, box braids 1.350, moicano 1.332, twists 1.298, chanel com franja 1.288, americano 1.232, esponjado 1.224, black power 1.162. Média 850.

**Retoques da etapa final**: dreads curtos (gomo grosso em arco; eram palitos dobrados em cotovelo) e rabo de cavalo do homem (19 cm; tinha 14 e parecia um toco).

**Continua fraco**: black power (irregular, menos redondo que o antigo) · afro puff (parece um coque grande) · black degradê (tampa lisa em cima) · cacheado comprido (blocos) · de 3/4 de trás, vários curtos mostram um painel liso na nuca (low fade, social, topete, moicano degradê, moicano cacheado) · com faixa, moicano e mullet ainda mostram uma lasca da faixa atrás.

**Não feitos**: lateral raspada com cabelo jogado (sidecut), viking, tigela, dreads presos, rabo baixo, rabo com franja, cacheado com franja. Cortes só de mulher não existem: ela usa as mesmas receitas na cabeça dela.

## Retoques da primeira crítica

- **Degradê que se vê**: `mixS` (js/gfx/gear.js) mistura pele e fio como o olho vê, não em luz linear. Em luz linear os degraus ficavam todos claros e a lateral lia como pele lisa. Fio mais claro que a pele entra a 36% (senão vira touca amarela).
- **Nuca própria**: segunda letra da linha do cabelo (`ln: 'ev'`, `'ns'`), tabela `NAPE` em js/gfx/hair.js: v = em bico, s = quadrada e alta.
- **Borda da faixa de trás** (moicanos): a borda cai sempre numa coluna da grade e vira régua. O que resolve são mechas que nascem na faixa (ângulo 153 a 159) e atravessam a borda até a pele raspada (`t1: () => .004`). Ondular a borda por altura não adianta.
- **Tampo liso visto de frente**: a casca da frente avança (`D` do `cap`) e enterra os tufos; some 6 mm na altura em que eles nascem.
- **Black power**: bola (`orb`) coberta de pedras baixas desencontradas. O cacheado comprido foi refeito na última rodada (abaixo).
- **Rabos**: `tail()` tem duas mechas por fora do tubo, com a ponta passando do fim; tom por mecha inteira (alternado por gomo vira xadrez).
- **Balanço na luta** (`swing` em js/gfx/fighter.js): ângulo máximo por osso e ganho por corte (`HAIRX.tail`). O modo=balanco de cabelos.mjs agora tem IA nos dois lutadores.
- **Cortes novos**: rabo baixo, joãozinho degradê, rabo com franja, coque com franja.
- **Ainda fraco**: afro puff (bola de facetas grandes), black degradê de costas, nuca do black power e das maria-chiquinhas (lisa), undercut (topo curto), chanel de costas, dreads de frente. Acima de 1.400 triângulos: midfade, moicano, afro, cachosSoltos e dreadCurto.

## Última rodada: mid fade e cacheado comprido

- **Mid fade sem espelho** (`sym: 0`, `both: 1`): as mechas (`thatch`, seis levas) tomaram o lugar dos tufos picados. Redemoinho 13 graus fora do meio, lado esquerdo 3 mm mais cheio, casca do fundo um tom abaixo das mechas (na testa, o mesmo tom). As barras pretas de frente eram o lado de baixo dos tufos em pé: deitados para a frente, somem.
- **`wave`** (no `lock` e no `thatch`): ondinha, o meio da mecha foge para um lado e volta. Precisa de `seg: 3`.
- **Ângulo acima de 180** no `thatch`: uma leva de 106 a 254 dá a volta por trás sem emenda no meio.
- **Vão na parte de trás**: o que nasce abaixo de 1,70 m fica preso ao pescoço e o que nasce acima cresce com a cabeça, então as duas turmas se afastam no jogo. A leva da fileira 3,62 é comprida para cobrir esse vão; sem ela aparece a casca lisa.
- **Mecha do alto que mostra o céu por baixo**: `sink: 6` e ponta baixa (`t1` = 66% da casca).
- **Cacheado comprido**: cada cacho é uma corda torcida de três lados (`rope` com `spin`) que anda em espiral por cima de uma cortina curta; altura, grossura e rumo sorteados, três em cada dez deitados. O `puffs` do `long()` saiu.
- **Segunda cor**: no mid fade tinge o alto inteiro (`c2: 1`); no cacheado comprido, da orelha para baixo. Marcada por ponta, virava confete.
- **Peso**: mid fade 1.853 triângulos, cacheado comprido 2.118 (o mais pesado do catálogo). `human.b64.json` tem 1.730 KB (783 KB comprimido).
- **Ainda fraco**: com faixa de cabeça, as mechas de trás do mid fade cruzam a faixa em pedaços; a testa do cacheado comprido é uma fila de cachos curtos, sem fio caindo no rosto.

## Retoque depois da quinta crítica

- **Americano, costas**: casca em tom de base e quatro levas de mechas compridas em leque, saindo de um redemoinho fora do centro. `skip(a, v)` em `thatch` pula mechas de um lugar sem mudar o sorteio das outras (a frente ficou igual).
- **Moicano sem espelho** (`sym: 0`): `two()` faz cada leva dos dois lados com sorteios diferentes. A franja cai em mechas por cima da emenda da testa. A segunda cor tinge o alto inteiro (por ponta virava confete).
- **High fade, Militar e Cadete**: `NAP` e `napo` = fileiras de mechinhas largas, de ponta cortada, deitadas. Tufo em pé virava pino, com fenda escura na testa.
- **Moicano cacheado** sem espelho. Em `curls`, `both: 1` = os dois lados; abaixo de 1,70 m atrás o cacho prende no pescoço (sem isso ele cresce com a cabeça e some dentro da casca) e continua aparecendo debaixo do boné. Na família `b`, abaixo da linha alta não há fileira útil atrás: para descer até o pescoço use v de 3,0 a 3,4 com ângulo de 145 a 180.
- **Faixa na cabeça com o Mid fade**: atrás, a faixa passa por cima do cabelo (`BAND` em `js/gfx/hair.js`). Outro corte com a faixa em pedaços: ponha o id ali.
- **Raspado de fio claro em pele clara**: a sombra usa a raiz, mais escura que o fio (`cl` e `RC` em `js/gfx/gear.js`).
- O que esta lista dizia que continuava fraco (peso, ponta no boné, frente lisa do Topete e do Pompadour) foi tratado na seção seguinte.

## Acabamento: riscos pretos, sombra da franja, topete, faixa e peso

- **Risco preto em cabelo claro** não era cor errada: era face do cabelo que nenhum refletor alcança (fundo de mecha, tampa da frente da crista, lado de dentro do rabo). A luz do ambiente é fraca, então ela saía quase preta. `add.hair` em `js/gfx/human.js` vira a normal dessas faces para fora da cabeça (a de baixo sobe, a de dentro gira) e escurece a cor delas um tom (`HSH`), para o cabelo claro não ficar chapado. Só muda a luz; a malha é a mesma. `drawHairNew` chama `add.hair` com o eixo da cabeça.
- **Mancha marrom na testa do Moicano loiro** era sombra projetada na pele pelo fundo fechado das mechas soltas da franja (não é pintura: `paint()` não pinta nada nos cortes novos). Prova: `sombra=0` em `tools/lab/cabelos.mjs` faz a mancha sumir. Em `lock`, `closed: 2` fecha só o pedaço da raiz; `thatch` usa isso em toda mecha `free`. A ponta aberta não projeta sombra e a raiz fechada tapa o vão visto de baixo.
- **Topete, Pompadour e Low fade** (`quiff()`): sem espelho (`sym: 0`), e a placa da frente coberta por `ramp()`: 7 mechas compridas e 5 curtas deitadas na rampa, da linha do cabelo até a crista. Mecha `free` reta para cima não serve (entra na rampa ou vira espinho); `pull` em `lock`/`thatch` vira a ponta para trás. Essas mechas são fechadas por baixo inteiras (`closed: 1`): com só a raiz fechada, a ponta que passa da crista ficava oca vista de trás e sobravam lascas soltas no ar. Aqui a sombra cai no cabelo, não na pele, então não mancha.
- **Faixa na cabeça**: `BAND` em `js/gfx/hair.js` virou tabela `{corte: ângulo a partir do qual a faixa passa por cima do cabelo}` (Mid fade 92, Moicano 92, Cacheado comprido 38). A face da casca que cruza a faixa deita na pele e a mecha presa que cruza some. Com boné ou gorro, o cabelo é apertado contra a cabeça perto da borda e abre de novo 3 cm abaixo: a nuca do Moicano sai fina de debaixo do boné.
- **Peso**: `tools/lab/cabelo_visto.mjs` pinta cada face do cabelo com o próprio número e fotografa o lutador de 220 lados, com cada degradê, boné, gorro, faixa, cabeça no máximo e no mínimo e o pescoço dobrado. A face que quase nunca aparece entra em `tools/sculpt/hair_oculto.json`, e `tools/sculpt/hair.mjs` deixa essas faces de fora (confere o número de faces e uma soma da peça inteira: se a receita mudou, avisa e não corta nada). Com o número na cor (`look.hdbg = 3`) o cabelo não passa por `add.hair`: o escurecimento estragava o número e um terço das faces parecia nunca aparecer.
  - Só 1% a 8% das faces nunca aparecem. Para caber em 1.500 foi preciso tirar também as que aparecem pouco (`min=` em pixels na melhor foto; um pixel é meio milímetro). Usado: Cacheado comprido `min=96 minb=96` (saem também faces que balançam: confira o balanço na luta); Moicano `min=16`; Moicano cacheado `min=2`; Topete, Pompadour e Low fade `min=16`; Mid fade `min=32` (mulher) e `64` (homem) mais `mecha=` com `alvo=1500`, que tira a mecha inteira quase toda coberta pelas outras.
  - Ficou: Mid fade 1.496, Moicano 1.447 (mulher 1.435), Cacheado comprido 1.510 (mulher 1.475), Moicano cacheado 1.365, Topete 1.339, Pompadour 1.313, Low fade 1.333. Fotos de antes e depois em seis ou sete vistas: iguais ao olho.
  - **Refazer depois de mexer na receita de um desses cortes** (a lista antiga deixa de valer):

```bash
SEM_CORTE=1 node tools/sculpt/hair.mjs m PASTA corte && SEM_CORTE=1 node tools/sculpt/hair.mjs f PASTA corte && node tools/sculpt/troca.mjs PASTA   # peça inteira no pacote
node tools/lab/cabelo_visto.mjs cortes=corte px=CONTAGEM.json grava=0          # fotografa (1 a 3 min por corte e sexo) e guarda a contagem
node tools/lab/cabelo_visto.mjs de=CONTAGEM.json cortes=corte g=m min=32 grava=1   # sem fotografar: escolhe o limite e grava a lista (só com a peça inteira no pacote)
node tools/sculpt/hair.mjs m PASTA corte && node tools/sculpt/hair.mjs f PASTA corte && node tools/sculpt/troca.mjs PASTA                           # peça magra no pacote
```

- **O arquivo cresceu mesmo assim**: `assets/human.b64.json` foi de 1.808 KB para 1.854 KB (comprimido, 830 KB para 868 KB). O emagrecimento tirou uns 33 KB e o Topete, o Pompadour e o Low fade sem espelho puseram quase 70 KB (peça sem espelho guarda os dois lados). O tempo de abrir com o processador freado 4 vezes (`node tools/lab/abrir.mjs 4 4`) ficou igual, dentro do ruído da máquina: 3,2 a 3,5 s antes, 2,8 a 3,9 s depois.
- Continua fraco (gravidade 1, não mexido para não arriscar os três cortes aprovados; o fio fino do Moicano e a pele acima da faixa foram consertados depois, veja a seção seguinte): a faixa de trás do Moicano, vista de quina, aparece como um fio fino ao lado da orelha; no cabelo preto, as faces do alto de trás viradas para o refletor ficam cinza-claro (Americano e Moicano); o Mid fade de costas em cabelo preto tem blocos atravessados; Cacheado comprido homem ficou em 1.510 triângulos; com a faixa na cabeça, o Moicano loiro em pele escura mostra um pouco de pele logo acima da faixa, atrás; Mid fade e Pompadour têm um ou dois furinhos de poucos pixels vistos de muito perto.

## Moicano mais baixo (pedido do dono: "de frente tá muito alto, muito inchado")

- **Medir antes de mexer**: `tools/lab/cabelo_alto.py` mede, na foto de frente com cabelo magenta, a altura do topo acima da linha do cabelo dividida pela altura do rosto e a largura do cabelo dividida pela cabeça nas têmporas. O crânio raspado já sobe 0,21 do rosto: o que passa disso é cabelo.

```bash
node tools/lab/cabelos.mjs SAIDA g=m cortes=raspado,moicano,frohawk,americano "cor=#ff00ff" "vistas=@0:0" w=500 h=800 zoom=1 lado=9 barra=0 sombra=0
python3 tools/lab/cabelo_alto.py SAIDA_1.jpg raspado,moicano,frohawk,americano 694     # queixo: 694 no homem, 720 na mulher
```

| Corte | Antes (altura / largura) | Agora |
| --- | --- | --- |
| Moicano, homem | 0,61 / 1,14 | 0,38 / 0,99 |
| Moicano, mulher | 0,62 / 1,15 | 0,40 / 1,03 |
| Moicano cacheado, homem | 0,46 / 1,18 | 0,39 / 1,11 |
| Moicano cacheado, mulher | 0,47 / 1,19 | 0,40 / 1,11 |
| Americano (não mexido) | 0,47 / 1,36 | igual |

- **O que baixou o Moicano** (receita `moicano` em `tools/sculpt/hair.mjs`): a casca do alto foi de 25/41/47/44 mm para 10/14/15/14; o reforço da frente de 13 para 5 mm, e a frente só avança (não sobe); a casca debaixo da franja de 28 para 17 mm (era ela que abria as "asas" na têmpora); as mechas do alto levantam 3 mm (eram 6 a 9) e correm deitadas para a frente; a franja solta cai para a frente e para baixo, sem abrir para os lados. O comprimento (testa até a nuca), a meia-lua e a nuca comprida são os mesmos. Os de crista (clássico, punk, degradê) são altos de propósito e não mudaram.
- **Fio fino ao lado da orelha**: as mechas da faixa de trás eram abertas por baixo e, de quina pela frente, a gente via o lado de dentro delas (o jogo só desenha a face de fora): sobravam lascas finas. Agora essas levas são fechadas por baixo (`closed: 1`) e atrás da orelha aparece massa cheia.
- **Faixa na cabeça com o Moicano** (`js/gfx/hair.js`): o cabelo apertado pela faixa ficava exatamente na altura da pele esculpida, e a pele de verdade da cabeça passava na frente: abria um clarão de pele acima da faixa, que gritava no cabelo loiro em pele escura. Agora, fora da faixa, o cabelo apertado fica de 4 a 9 mm por cima da pele (só afunda debaixo do pano). Os pontos de face que tem ponto acima e abaixo da faixa continuam rentes, senão a aresta passa por cima do pano.
- Listas de faces escondidas refeitas: Moicano `min=32` (1.495 homem, 1.439 mulher), Moicano cacheado `min=2` (1.340 / 1.324). Inteiro contra magro em 10 vistas e 4 cores: 63 e 263 pixels diferentes em 6,6 milhões.
- **Low fade continua sem espelho**: testei voltar ao espelhado de antes. Poupa só 15 KB (0,8% do arquivo) e traz de volta a emenda no meio da testa.
- **Não feito**: visto de uns 28 graus de baixo, o Americano e o Mid fade ainda mostram o fundo entre a testa e a franja (o Moicano novo não mostra mais). A causa é a ponta aberta das mechas soltas; fechar a ponta traz de volta a sombra serrilhada na testa. O conserto certo é pôr as faces de baixo num segundo material que não projeta sombra (`shadowSide`), em `js/gfx/human.js`.
