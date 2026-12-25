# tds.sh saida "tipo|semente|modo" ... : bote defendido. modo: r = só resiste, s = abre a base (sprawl), c = vira clinch
. "$(dirname "$0")/base.sh"; out=$1; shift; k=0; for a in "$@"; do IFS='|' read -r kd sd md <<< "$a"; node $LAB/tds_gen.mjs $kd $sd $md > $S/tds_$k.json; k=$((k+1)); done
for ((i=0;i<k;i++)); do timeout ${TMO:-400} node tests/film.mjs $S/${out}_$i "$(cat $S/tds_$i.json)" > $S/${out}_$i.txt 2>&1 & done; wait; L=""; for ((i=0;i<k;i++)); do head -c 300 $S/${out}_$i.txt; L="$L $S/${out}_$i.jpg"; done; python3 $LAB/mont.py $S/rm.jpg 1 1896 $L
