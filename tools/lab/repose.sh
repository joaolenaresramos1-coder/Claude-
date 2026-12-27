# repose.sh nome [nome ...] : retoca uma pose de golpe já gravada com as metas novas do grips.js (não troca o lado dos braços), refaz o caminho até ela e empacota.
# O caminho parte da base da pose (guard_hr parte de guard_gp; clinch_kb parte de clinch). env: BAKE=1 resolve do zero com sorteio em vez de retocar ; SORT=20 sorteios do caminho ; SO=pose (não refaz o caminho)
# Demora 1 a 2 minutos por pose. Depois: node --import ./tools/pose/hook.mjs tools/pose/junta.mjs nome (juntas dos braços na pose) e filme no jogo (gs.sh ou gc.sh).
. "$(dirname "$0")/base.sh"; H="--import ./tools/pose/hook.mjs"
for n in "$@"; do b=$(node $H -e "import('./js/gfx/grips.js').then(m => console.log(m.GRIPS['$n'](0).base))"); echo "== $n (base $b)"
  if [ -n "$BAKE" ]; then node $H $P/bake.mjs $MED $n 60 > $S/p_$n.json || exit 1; else node $H $P/retoca.mjs $MED $n > $S/p_$n.json 2> $S/p_$n.txt || { cat $S/p_$n.txt; exit 1; }; head -1 $S/p_$n.txt; grep -E "^entra|^[AB] [a-z]" $S/p_$n.txt | cut -c1-240; fi
  node $P/add.mjs $S/p_$n.json; node $H $P/junta.mjs $n; [ "$SO" = pose ] && continue
  NN=${NN:-10} PIOR=1 node $H $P/band.mjs $MED $GUI $S/c_$n.json "$b>$n" ${SORT:-20} 3 | cut -c1-300 && cp $S/c_$n.json $P/dados/caminhos/${b}_$n.json; done
node $P/pack.mjs $P/dados/caminhos $GUI
