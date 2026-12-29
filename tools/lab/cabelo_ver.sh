# uso: bash tools/lab/cabelo_ver.sh corte[,corte] [m|f] [vistas] [extras de cabelos.mjs]  -> refaz as peças, põe no pacote e fotografa (pasta T; troque pelos seus caminhos)
cd /tmp/claude-0/s/180509451376/scratchpad/wt/cabelo; T=/tmp/claude-0/s/180509451376/scratchpad/cab_tmp; c=$1; g=${2:-m}; v=${3:-@128:12,@90:4,@180:6,@35:8}; shift; shift; shift
node tools/sculpt/hair.mjs $g $T/m1 > $T/m1/log_$g.txt 2>&1 || { tail -5 $T/m1/log_$g.txt; exit 1; }; grep -E "^(${c//,/|}) " $T/m1/log_$g.txt; node tools/sculpt/troca.mjs $T/m1 | head -1
node tools/lab/cabelos.mjs $T/ver_${c%%,*} g=$g cortes=$c cor=1 vistas=$v w=440 h=500 zoom=1.12 dy=.04 lado=1 por=1 "$@" | tail -1
