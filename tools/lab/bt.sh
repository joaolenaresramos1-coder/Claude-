# bt.sh nome [solta] : filme do bote de queda que não pega. Sem "solta": defendido com sprawl. solta = o rival recua e o bote passa no vazio. env VIEW C W H R K (single|double)
. "$(dirname "$0")/base.sh"; o=$1; K=${K:-double}; D=${D:-1.3}
RUN="F.R.p=()=>false; const g=F.f[1]; F.takedown(f,'$K'); ${PRE}"; EACH="const f=F.f[0],g=F.f[1]; F.R.p=()=>false; g.act=null; $([ "$2" = solta ] && echo "if(f.act){g.dv={f:-1,s:0};g.dashT=.1;}" || echo "if(f.act&&f.act.t>.12&&!f.act.done)g.spr=true;")"
timeout ${TMO:-400} node tests/film.mjs $S/$o "{\"seed\":${SD:-3},\"n\":0,\"moves\":[[\"bote\",$D,{\"T\":${T:-1.7},\"run\":\"$RUN\",\"each\":\"$EACH\"}]],\"cols\":${C:-14},\"view\":\"${VIEW:-lado,frente,fp}\",\"w\":${W:-150},\"h\":${H:-150},\"R\":${R:-3},\"ty\":${TY:-0.8}${EX}}"; ls -la $S/$o.jpg
