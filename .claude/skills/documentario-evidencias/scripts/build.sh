#!/bin/bash
# Monta cenas.js (todas as anims + imgs.js + cenas_base.js), redimensiona imagens e checa. Uso: bash build.sh <proj_dir>
set -e
D=$(cd "$(dirname "$0")/.." && pwd); P=$(cd $1 && pwd)
python3 - "$P" <<'PY'
import os,json,sys
from PIL import Image
P=sys.argv[1];sz={};os.makedirs(P+'/mini',exist_ok=True)
for f in sorted(os.listdir(P+'/img')):
  im=Image.open(P+'/img/'+f).convert('RGB')
  if max(im.size)>2200: im.thumbnail((2200,2200)); im.save(P+'/img/'+f,quality=90)
  sz[f]=list(im.size); m=im.copy(); m.thumbnail((520,520)); m.save(P+'/mini/'+f,quality=85)
json.dump(sz,open(P+'/render/img_sizes.json','w'))
PY
cat $D/anims/extras*.js $P/imgs.js $P/cenas_base.js > $P/render/cenas.js
node $D/scripts/render_longo.js $P/render check
node $D/scripts/tl3.js $P/render > $P/tl.txt 2>&1
python3 $D/scripts/check_tl.py $P/tl.txt
