# rev_gc.sh [pares] [pasta] : revisão: filma TODOS os golpes agarrados em pé (CLST), dos dois papéis, em cada par (PAD,PES,FEM,ALT), uma tira grande por golpe em pasta/gc_PAR_pos_golpe_papel.jpg
# env: N, STEP, COLS, W, H, VIEW como no gc.sh (padrão aqui: 16 quadros de 3 em 3, 8 por linha, 234 px, lado e outro)
. "$(dirname "$0")/base.sh"; . $LAB/pares.sh; D=${2:-$S/rev}; mkdir -p "$D"; export N=${N:-16} STEP=${STEP:-3} COLS=${COLS:-8} W=${W:-234} H=${H:-234}
L="clinch|cPunch|0 clinch|cPunch|1 clinch|cElbow|0 clinch|cElbow|1 clinch|cKnee|0 clinch|cKnee|1 thai|cPunch|0 thai|cElbow|0 thai|cKnee|0 thai|cKneeH|0 thai|cPunch|1 cback|cPunch|0 cback|cKnee|0 cback|cElbow|1"
for pr in $(echo ${1:-PAD,PES,FEM,ALT} | tr ',' ' '); do case $pr in PES) export PAIR=$PES;; FEM) export PAIR=$FEM;; ALT) export PAIR=$ALT;; *) export PAIR='{}';; esac; k=0
  for a in ${SO:-$L}; do IFS='|' read -r ps id w <<< "$a"; o=$D/gc_${pr}_${ps}_${id}_$w; node $LAB/gc_gen.mjs $ps $id $w ${SD:-3} > $o.json; (timeout ${TMO:-400} node tests/film.mjs $o "$(cat $o.json)" > $o.txt 2>&1; rm -f $o.json) & k=$((k+1)); (( k % 3 == 0 )) && wait; done; wait; done; ls $D | grep -c jpg
