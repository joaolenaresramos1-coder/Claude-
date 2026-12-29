# qk.sh nome chute atraso : o rival (B) chuta e A entra no bote "atraso" quadros depois: queda que pega a perna do chute. env VIEW C W H R D(istância) T
. "$(dirname "$0")/base.sh"; o=$1; K=${2:-hkR}; N=${3:-8}; D=${D:-1.35}
RUN="F.R.p=()=>true; window.__q=0; F.strike(F.f[1],'$K',{});"; EACH="F.R.p=()=>true; const f=F.f[0]; if(++window.__q===$N) F.takedown(f,'${B:-double}');"
timeout ${TMO:-400} node tests/film.mjs $S/$o "{\"seed\":${SD:-3},\"n\":0,\"moves\":[[\"queda+$K\",$D,{\"T\":${T:-1.3},\"run\":\"$RUN\",\"each\":\"$EACH\"}]],\"cols\":${C:-16},\"view\":\"${VIEW:-lado,outro}\",\"w\":${W:-130},\"h\":${H:-150},\"R\":${R:-3},\"ty\":${TY:-0.8}${EX}}"; ls -la $S/$o.jpg
