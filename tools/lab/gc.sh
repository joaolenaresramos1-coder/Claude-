# gc.sh saida "pos|golpe,golpe|lado|semente" ... : golpes agarrado em pé
. "$(dirname "$0")/base.sh"; out=$1; shift; k=0; for a in "$@"; do IFS='|' read -r ps id w sd <<< "$a"; node $LAB/gc_gen.mjs $ps $id ${w:-0} ${sd:-3} > $S/gc_$k.json; k=$((k+1)); done
for ((i=0;i<k;i++)); do timeout ${TMO:-400} node tests/film.mjs $S/${out}_$i "$(cat $S/gc_$i.json)" > $S/${out}_$i.txt 2>&1 & if (( i % 3 == 2 )); then wait; fi; done; wait; L=""; for ((i=0;i<k;i++)); do head -c 300 $S/${out}_$i.txt; L="$L $S/${out}_$i.jpg"; done; python3 $LAB/mont.py $S/rm.jpg 1 1872 $L
