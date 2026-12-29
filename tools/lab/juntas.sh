# juntas.sh nome [tipo ...] : mede as juntas (tests/juntas.js) em lutas e cenas, imprime a tabela de estado por junta e fotografa os piores casos.
# tipos (tools/lab/juntas_cenas.mjs): lutas:21,33,7[:segundos] trocas fins clinch chao botes nocautes entrada festa intervalo | cenas = todas as cenas armadas. Sem tipo: lutas:21,33,7,3,12,48
# env: PAR=PES|FEM|ALT (corpos do pares.sh) ou PAR='{"a":{...},"b":{...}}' ; FOTOS=n piores casos de cada medida (padrão 1; 0 = sem fotos) ; NP=2 processos por vez ; CADA=cenas por processo (padrão 30) ; QUAL='^fim ' só as cenas cujo nome casa
#      REFOTO=1 não mede de novo: só refaz as fotos da medição que já existe, com SO=medida,medida (só essas), ESTADO=nome (o pior de cada medida nesse estado), CENA=pedaço do nome da cena, MINF=mínimo que passa do limite
#               FILME=1 cada caso ganha um filme de corpo inteiro dos dois lados (nome.pN_juntas_filme_K.jpg) ; VER='cena|quadro|corpo|lado|segmento|medida;...' fotografa instantes escolhidos à mão ; FW=420 lado de cada foto (padrão 250)
#      ANTES=saida/outro_juntas.json compara com uma medição anterior ; JT=segundos de cada luta (padrão 60) ; EX=', "chave":valor' opções a mais do film.mjs ; TMO=limite de cada processo
# sai em tools/lab/saida: nome.txt (tabela), nome_juntas.json (para o ANTES de depois), nome.pN_juntas_K.jpg (folhas de fotos), nome_fotos.json (índice das fotos)
# cuidado: REFOTO=1 apaga as fotos e os filmes anteriores do mesmo nome (copie antes o que quiser guardar). Resumos do relatório: juntas_curto.py nome.txt [medidas] [n] (curto, por medida) e juntas_fino.py nome_juntas.json [filtro] (tabela por golpe, troca ou pose)
. "$(dirname "$0")/base.sh"; . $LAB/pares.sh; o=$1; shift; [ $# = 0 ] && set -- lutas:21,33,7,3,12,48
case "$PAR" in PES) PAR=$PES;; FEM) PAR=$FEM;; ALT) PAR=$ALT;; esac; export PAR
if [ -z "$REFOTO" ]; then rm -f $S/$o.p*.json $S/$o.p*.jpg $S/$o.p*.txt; node $LAB/juntas_cenas.mjs "$@" > $S/$o.cenas.json || exit 1; else rm -f $S/$o.p*_juntas_*.jpg $S/$o.p*_juntas_fotos.json; fi; [ -n "$FW" ] && export FW
[ -z "$REFOTO" ] && N=$(node -e 'const fs=require("fs"),[f,p,n,ex]=process.argv.slice(1),L=JSON.parse(fs.readFileSync(f)),P=[];let c=[];const fim=()=>{if(c.length){P.push(c);c=[]}};for(const x of L){if(/^luta /.test(x.nome)){fim();P.push([x])}else{c.push(x);if(c.length>=+n)fim()}}fim();P.forEach((q,i)=>fs.writeFileSync(`${p}.p${i}.opt.json`,JSON.stringify({n:0,juntas:1,calado:1,de:require("path").basename(p)+".p"+i,cenas:q,...JSON.parse("{"+(ex||"").replace(/^\s*,/,"")+"}")})));console.log(P.length)' $S/$o.cenas.json $S/$o ${CADA:-30} "$EX")
roda() { local k=0; for ((i=0;i<N;i++)); do [ -f $S/$o.p$i.$1.json ] || continue; timeout ${TMO:-1500} node tests/film.mjs $S/$o.p$i @$S/$o.p$i.$1.json > $S/$o.p$i.$2 2>&1 & k=$((k+1)); (( k % ${NP:-2} == 0 )) && wait; done; wait; }
[ -n "$REFOTO" ] && N=$(ls $S/$o.p*.opt.json | wc -l); [ -z "$REFOTO" ] && roda opt txt; L=""; for ((i=0;i<N;i++)); do L="$L $S/$o.p$i"; done
node --import ./tools/pose/hook.mjs $LAB/juntas_soma.mjs $S/$o ${FOTOS:-1} $L > $S/$o.txt || { cat $S/$o.txt; head -c 600 $S/$o.p0.txt; exit 1; }
if [ "${FOTOS:-1}" != 0 ]; then roda fotos fotos.txt; node --import ./tools/pose/hook.mjs $LAB/juntas_soma.mjs --fotos $S/$o $L >> $S/$o.txt; fi
head -${LINHAS:-45} $S/$o.txt; echo "... tudo em $S/$o.txt"
