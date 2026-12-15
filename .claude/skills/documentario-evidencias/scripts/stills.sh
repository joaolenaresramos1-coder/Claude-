#!/bin/bash
# Gera quadros de prévia e uma folha 3x3. Uso: bash stills.sh <proj_dir> t1 t2 ... (até 9)
D=$(cd "$(dirname "$0")/.." && pwd); P=$(cd $1 && pwd); shift
rm -rf $P/prev; mkdir -p $P/prev
node $D/scripts/render_longo.js $P/render stills $P/prev "$@" 2>&1 | grep -i "erro\|PAGEERR" | head
python3 -c "
from PIL import Image;import os
d='$P/prev';fs=sorted(os.listdir(d));W=Image.new('RGB',(1920,1080))
for i,f in enumerate(fs[:9]): W.paste(Image.open(d+'/'+f).convert('RGB').resize((640,360)),((i%3)*640,(i//3)*360))
W.save('$P/folha.jpg')"; echo "$P/folha.jpg"
