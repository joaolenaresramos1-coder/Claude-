# rev_corte.sh pasta [pos] [golpe] [quem] [segundos até o corte] : REVISÃO: filma o golpe agarrado em pé cortado de 4 jeitos (separa, queda, round, outro = o rival responde), um filme por jeito, em pasta/corte_POS_GOLPE_JEITO.jpg
# env PAIR (de pares.sh), RAIZ (outra árvore de código, para o "antes"), SUF (sufixo do nome)
. "$(dirname "$0")/base.sh"; d=$1; pos=${2:-clinch}; id=${3:-cElbow}; by=${4:-0}; T=${5:-0.42}; mkdir -p "$d"; here=$PWD; cd "${RAIZ:-$PWD}"; mkdir -p tools/lab/saida
for j in separa queda round outro; do case $j in separa) c='F.toStand()';; queda) c="F.toGround(F.f[$by], 'side', 'double')";; round) c='F.endRound()';; outro) c="(() => { const o = F.f[$((1 - by))]; o.act = null; o.stun = 0; F.f[$by].act = null; F.strike(o, F.clst(o)[0], {}); })()";; esac
  N=${N:-24} STEP=${STEP:-3} COLS=${COLS:-12} W=156 H=156 node "$here/tools/lab/gc_gen.mjs" $pos $id $by 3 | C="$c" T=$T python3 -c "
import json,sys,os; o=json.load(sys.stdin); c=os.environ['C']; t=os.environ['T']
o['until']=o['until'].replace('u(dt); };', 'u(dt); if (F.__go && !F.__cut && F.t > F.__g + 2.0 + '+t+') { F.__cut = 1; L.length = 0; '+c+'; } };'); assert '__cut' in o['until']; print(json.dumps(o))" > tools/lab/saida/rvc_$j.json
  timeout ${TMO:-900} node tests/film.mjs "$d/corte_${pos}_${id}_${j}${SUF}" @tools/lab/saida/rvc_$j.json > "$d/corte_${pos}_${id}_${j}${SUF}.txt" 2>&1; done; ls "$d" | grep -c corte_
