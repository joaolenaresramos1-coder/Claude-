# mt.sh prefixo semente... : mede 60 s de luta de cada semente (3 por vez) e resume
. "$(dirname "$0")/base.sh"; o=$1; shift; k=0; for sd in "$@"; do timeout ${TMO:-700} node tests/film.mjs $S/${o}$sd "{\"seed\":$sd,\"t0\":${T0:-0.5},\"n\":2,\"step\":2,\"view\":\"lado,frente\",\"cols\":8,\"w\":170,\"h\":170,\"R\":2.7,\"meter\":${MT:-60},\"worst\":1${EX}}" > $S/${o}$sd.txt 2>&1 & k=$((k+1)); (( k % 3 == 0 )) && wait; done; wait
python3 - "$o" "$@" <<'P'
import re,sys
S='tools/lab/saida/'; o=sys.argv[1]; T={}
for sd in sys.argv[2:]:
    for l in open(S+o+sd+'.txt'):
        m=re.match(r'^(\S.*?): ([\d.]+)% do tempo',l)
        if m: cur=m.group(1); T.setdefault(cur,{})[sd]=[float(m.group(2)),0,'']; continue
        m=re.match(r'^\s+(.+?)\s+(\d+)% do estado \| pior\s+([\d.]+) em t=([\d.]+) ?(.*)',l)
        if m and float(m.group(3))>T[cur][sd][1]: T[cur][sd][1]=float(m.group(3)); T[cur][sd][2]=f"{m.group(1).strip()} t{m.group(4)} {m.group(5)}"
for k,v in T.items(): print(k.ljust(30),' | '.join(f"{sd}: {x[0]:.1f}% pior {x[1]:.0f} ({x[2].strip()})" for sd,x in v.items()))
P
