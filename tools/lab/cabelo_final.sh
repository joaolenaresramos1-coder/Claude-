#!/bin/bash
# Folha final dos cabelos para mostrar ao dono: todos os cortes, por grupo (os mesmos da aba Cabelo), com o nome escrito.
# uso: bash tools/lab/cabelo_final.sh m|f SAIDA.jpg [PASTA_DE_RASCUNHO]      (uns 2 minutos; uma folha de fotos por grupo, depois junta)
# Cada grupo sai com uma pele e uma cor de cabelo diferentes, para a folha não ficar toda igual.
cd "$(dirname "$0")/../.." || exit 1
G=${1:-m}; OUT=${2:-/tmp/cabelo_final_$G.jpg}; T=${3:-/tmp/cabelo_final_tmp}; mkdir -p "$T"
node -e "import('./js/gfx/looks.js').then(m => require('fs').writeFileSync('$T/grupos.json', JSON.stringify(m.hairGroups())))" || exit 1
#        grupo: pele cor
declare -A PELE=([deg]=3 [moi]=2 [cur]=1 [maq]=5 [cre]=8 [tra]=7 [pre]=4 [com]=2 [out]=3) COR=([deg]=1 [moi]=0 [cur]=4 [maq]=2 [cre]=0 [tra]=0 [pre]=3 [com]=6 [out]=1)
for k in $(node -e "console.log(require('$T/grupos.json').map(g => g[0]).join(' '))"); do
  L=$(node -e "console.log(require('$T/grupos.json').find(g => g[0] === '$k')[2].join(','))")
  node tools/lab/cabelos.mjs "$T/${G}_$k" g=$G cortes=$L pele=${PELE[$k]} cor=${COR[$k]} w=170 h=215 vistas=quina,quina2 lado=5 por=20 rot=nome barra=30 > "$T/${G}_$k.log" 2>&1 || { echo "falhou o grupo $k"; cat "$T/${G}_$k.log"; }
done
python3 - "$T" "$G" "$OUT" <<'PY'
import sys, json
from PIL import Image, ImageDraw, ImageFont
T, G, OUT = sys.argv[1:4]; grupos = json.load(open(T + '/grupos.json'))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34); F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 46)
except Exception: F = F2 = ImageFont.load_default()
ims = [(nome, Image.open(f'{T}/{G}_{k}_1.jpg')) for k, nome, L in grupos]; W = max(m.width for _, m in ims); top = 84; H = top + sum(m.height + 56 for _, m in ims)
s = Image.new('RGB', (W, H), '#10141a'); d = ImageDraw.Draw(s); d.text((16, 16), 'NA GRADE · cabelos · ' + ('homens' if G == 'm' else 'mulheres') + f' · {sum(len(g[2]) for g in grupos)} cortes', fill='#ffffff', font=F2); y = top
for nome, m in ims: d.rectangle([0, y, W, y + 56], fill='#c4192b'); d.text((16, y + 8), nome, fill='#ffffff', font=F); s.paste(m, (0, y + 56)); y += m.height + 56
s.save(OUT, quality=84); print('gravado', OUT, s.size)
PY
