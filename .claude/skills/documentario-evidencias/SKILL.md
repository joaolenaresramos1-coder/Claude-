---
name: documentario-evidencias
description: Cria documentários em português no estilo "quadro de evidências" (fundo verde-azulado escuro, etiquetas datilografadas, círculos vermelhos, carimbos, mapas, notas de papel, animações 2D detalhadas). Use quando o usuário pedir um vídeo/roteiro sobre um tema (crime real, mistério, história, descobertas), mandar o áudio da narração para montar o vídeo, ou pedir título/descrição para o YouTube.
---

# Documentário "quadro de evidências"

Sempre responda em **português**. Todo o kit está nesta pasta:
`motor/` (engine.js, index.html, assets), `anims/` (animações 2D, extras*.js), `scripts/` (pipeline), `musica/` (Kevin MacLeod, CC BY 4.0), `exemplos/` (cenas_base.js de vídeos prontos: `bc` Banco Central, `an` Arca de Noé, `va` Vaticano — **leia um antes de escrever cenas novas**).

Defina `K=/home/user/Claude-/.claude/skills/documentario-evidencias` e use uma pasta de projeto no scratchpad, p. ex. `P=$SCRATCH/<tema>`. Na primeira vez da sessão: `bash $K/scripts/setup.sh`.

## Fluxo por tema (2 etapas)

### Etapa 1 — Roteiro (quando o usuário pede um tema)
1. **Pesquise** (web) — se o tema é "descobertas"/"atual", o roteiro deve ser **só sobre o que está sendo descoberto agora**, não um texto de história. Cite as fontes na resposta (links markdown). Não invente manchetes, números ou citações; marque o que não foi confirmado.
2. Escreva em `video_demo/<tema>/`:
   - `roteiro_<tema>.txt`: título, `[ABERTURA]`, `CAPÍTULO 1 – Nome` … `CAPÍTULO 12 – Nome`, `[ENCERRAMENTO]` (12 capítulos, ~1100–1700 palavras, ~7–10 min).
   - `roteiro_<tema>_narracao.txt`: só o texto narrado, um parágrafo por bloco (14 blocos separados por linha em branco). Nomes de capítulo **não** são narrados.
   - **Ganchos para segurar o público**: abertura começando pelo momento mais forte + promessa ("no fim deste vídeo você vai saber…"); frase de gancho no fim de cada capítulo puxando o próximo; final que fecha a promessa e pede comentário.
   - Números por extenso na narração ("cento e cinquenta e sete metros").
3. Adicione `<tema>/*.mp4` ao `video_demo/.gitignore`, faça commit/push e envie os 2 arquivos (SendUserFile). Diga que aguarda o áudio.

### Etapa 2 — Vídeo (quando chega o .wav da narração)
```bash
bash $K/scripts/novo_projeto.sh $P <audio.wav> video_demo/<tema>/roteiro_<tema>_narracao.txt
```
Isso transcreve (faster-whisper), alinha palavras ao roteiro e insere **pausas de 4 s** antes de cada capítulo (`cortes.json` → `chapters_new`, `total.txt`).

**Imagens** (só domínio público/CC, sempre creditadas):
- Library of Congress (funciona bem): `python3 $K/scripts/loc2.py $P "c04_hen|Henry VIII|2;c09_pio|Pope Pius XII|2"` → `$P/img` + `$P/licencas.json`.
- Wikimedia Commons (`commons_search.py`, mesmo formato) costuma dar 429 — tente uma vez, não insista.
- NASA images API (`images-api.nasa.gov`) é domínio público.
- **Confira cada imagem visualmente** (monte uma folha com PIL e leia) — descarte as erradas (ex.: "Martin Luther King" ao buscar Lutero).
- Prefixe o nome com o capítulo (`c04_…`): o motor preenche lacunas com imagens do pool do capítulo.
- Crie `$P/imgs.js` com variáveis (`var IMG_X='c04_….jpg';`).

**Cenas** — escreva `$P/cenas_base.js` (veja `exemplos/`). API:
- `CH('frase')` no início de cada bloco; `B.chapter(n,'Nome','frase')`.
- `B.card(IMG,'frase',{labels:[['TEXTO',0.4],['CRÉDITO',1.4]]})`
- `B.title('TOPO','Texto grande','frase',{big:'frase-chave posterior',size:110})`
- `B.note([['TÍTULO:',0],['> ITEM','frase'],…],'frase',{})`
- `B.checklist('TÍTULO',[['ITEM',1|0,'frase'],…],'frase',{})` (1=✓, 0=✗)
- `B.numero(valor,'prefixo','sufixo','RÓTULO','frase',{sub:'…'})`
- `B.silhueta('NOME · PAPEL','frase',{n:1})`, `B.comparar(imgA,imgB,'A','B','frase')`, `B.linhaTempo([['ano','TEXTO','frase'],…],'frase',{titulo})`
- `B.anim('nome','frase',{opções})` — animações prontas em `anims/` (leia o arquivo para as opções):
  - extras5: reator, nuvem, zona, relogio · extras4: cortina, ponte, cuba, muro
  - extras6 (crime): mapa_centro, tunel, tunel_dentro, cofre, cctv, dinheiro, calendario, cegonha, investigacao, recuperado, fachada, planta, pacote
  - extras7 (arqueologia): mapa_ararat, formacao, radar, solo, corte, perfuracao, fragmentos, drone, geologia, laboratorio
  - extras8 (arquivos/documentos): bunker, estantes, selos, bula, catalogo, cartas (mapa-múndi com cartas voando), pontificados, canal, carta42, pedidos, cronovisor
  - extras9 (busca no mar / aviação): rota_voo, arcos (satélite e 7º arco), contrato (balança "no find, no fee"), auv (robô submarino + vista de cima), sonar (mosaico), tempestade, cronologia (marcos 2025–2027), mapa_busca (áreas no Índico), deriva (destroços até a África), flaperon, planeio, dezembro (calendário), relevo (zona de sombra), janela (meses de mar calmo)
- **Padrão exigido: animações muito detalhadas.** Para cada tema novo, crie `anims/extrasN.js` com 8–12 animações específicas (helpers: `tx6, G, cam6, ring6, grad6, rgrad6, hatch6, stamp7, blob7, boat7, lines8, seal8, box8`; padrão `ANIMS.x=function(b,o){const {world,hud,film}=animBase(b);…ITEMS.push(t=>{if(!film(t))return;…})}`).
- Regras do motor:
  - `T('frase')` só no momento de montar a cena, **nunca dentro de `ITEMS.push`**.
  - Frases precisam existir **exatamente** no roteiro de narração, dentro do capítulo atual; evite trechos com aspas.
  - Em `B.title`, o `big` deve vir logo depois da frase (≤ 2,5 s), senão o motor insere imagens de preenchimento.
  - Cenas estáticas (note, checklist, card, numero) com mais de 9,5 s ganham preenchimento: quebre com outra cena.
  - Em grupos com atributo `transform`, não use CSS transform: envolva em outro grupo.

**Montar e verificar:**
```bash
bash $K/scripts/build.sh $P        # gera cenas.js, checa (ok N eventos) e lista os cards
bash $K/scripts/stills.sh $P 10 55 120 …   # folha $P/folha.jpg — LEIA e corrija cortes/sobreposições
```
Regras visuais: zoom suave; **nenhuma imagem repetida em sequência, nem reutilizada em menos de 120 s, no máximo 2 usos** (o build acusa); imagem sempre do contexto do capítulo.

**Renderizar e finalizar:**
```bash
bash $K/scripts/render.sh $P       # em background (~15–25 min), 6 partes
python3 $K/scripts/musica.py $P "Night Vigil,Echoes of Time,The Descent,Long Note Four,Despair and Triumph,Ascending the Vale"
bash $K/scripts/mix_final.sh $P video_demo/<tema>/<tema>_1080p.mp4
# música -9 dB e efeitos -11 dB (pedido do usuário: mais baixos e agradáveis). Ajuste com MUS_DB=-12 SFX_DB=-14 bash …
```
Faixas disponíveis em `musica/`: Night Vigil, Echoes of Time, The Descent, Long Note Four, Despair and Triumph, Ascending the Vale, Interloper, Mechanolith, Volatile Reaction, Hitman, Hero Down, Rising Tide. A música troca nas pausas dos capítulos.

**Entrega:**
- Confira alguns quadros do MP4 final.
- Escreva `video_demo/<tema>/TITULO_E_DESCRICAO_youtube.txt`. Siga o modelo de `video_demo/arca_noe/`, com estas seções:
  - 3 títulos;
  - descrição com gancho;
  - capítulos com tempo: `chapters_new[i] - 3.7`, arredondado para baixo, em m:ss;
  - nota sobre as fontes;
  - créditos: narração (voz do Google AI Studio), músicas ("Kevin MacLeod (incompetech.com) — CC BY 4.0") e imagens com licença;
  - fontes;
  - tags.
- Copie `cenas_base.js`, `imgs.js`, `licencas.json`, `cortes.json` e o `extrasN.js` novo para `video_demo/<tema>/projeto/`. Coloque o `extrasN.js` também em `$K/anims/`.
- Faça commit e push no branch de trabalho. O MP4 fica no gitignore.
- Envie o MP4 e o `TITULO_E_DESCRICAO` com SendUserFile.
- Resuma em português: o que entrou, as animações novas, as imagens e os pontos para conferir.
