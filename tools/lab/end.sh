# end.sh saida "pos|metodo|semente[|vencedor]" ... : fim de luta no chão, câmera do jogo
. "$(dirname "$0")/base.sh"; out=$1; shift; k=0; for a in "$@"; do IFS='|' read -r ps mt sd w <<< "$a"; node $LAB/end_gen.mjs $ps $mt $sd ${w:-0} > $S/end_$k.json; k=$((k+1)); done
for ((i=0;i<k;i++)); do timeout ${TMO:-440} node tests/film.mjs $S/${out}_$i "$(cat $S/end_$i.json)" > $S/${out}_$i.txt 2>&1 & done; wait; L=""; for ((i=0;i<k;i++)); do head -c 300 $S/${out}_$i.txt; L="$L $S/${out}_$i.jpg"; done; python3 $LAB/mont.py $S/rm.jpg 1 1896 $L
