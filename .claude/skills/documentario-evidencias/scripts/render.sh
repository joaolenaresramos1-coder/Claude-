#!/bin/bash
# Renderiza o vídeo em 6 partes paralelas (rodar em background). Uso: bash render.sh <proj_dir>
D=$(cd "$(dirname "$0")/.." && pwd); P=$(cd $1 && pwd); mkdir -p $P/seg
T=$(cat $P/total.txt); N=$(python3 -c "print(int(round($T*25)))"); PP=$(( (N+5)/6 ))
for k in 0 1 2 3 4 5; do a=$((k*PP)); b=$(((k+1)*PP)); [ $b -gt $N ] && b=$N
 [ -s $P/seg/p$k.done ] && continue
 (node $D/scripts/render_longo.js $P/render video $P/seg/p$k.mp4 $a $b > $P/seg/log$k.txt 2>&1 && echo ok > $P/seg/p$k.done) &
done; wait; echo FIM
