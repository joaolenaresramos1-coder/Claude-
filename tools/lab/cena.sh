# cena.sh nome par 'moves' : filme de cenas armadas em pé, uma linha de vistas por cena (film.mjs "moves"). par: def, PES, FEM, ALT ou json {"a":{..},"b":{..}}
# moves (json): [["golpe ou x", distância, {"pre":"código antes","run":"código no lugar do golpe (F, f)","each":"código a cada quadro (F)","T":segundos,"sp":1}], ...]
# env: VIEW (lado,fp) C (colunas 8) W H R TY SD (semente) EX (', "chave":valor' a mais). Sai em tools/lab/saida/nome.jpg
. "$(dirname "$0")/base.sh"; . $LAB/pares.sh; o=$1; p=$2; case "$p" in PES) p=$PES;; FEM) p=$FEM;; ALT) p=$ALT;; def|"") p='{}';; esac
node -e 'const [p,m,sd,c,v,w,h,R,ty,ex]=process.argv.slice(1),q=JSON.parse(p);console.log(JSON.stringify({seed:+sd,n:0,a:q.a,b:q.b,moves:JSON.parse(m),cols:+c,view:v,w:+w,h:+h,...(R?{R:+R}:{}),...(ty?{ty:+ty}:{}),...JSON.parse("{"+(ex||"").replace(/^\s*,/,"")+"}")}))' "$p" "$3" "${SD:-3}" "${C:-8}" "${VIEW:-lado,fp}" "${W:-200}" "${H:-200}" "$R" "$TY" "$EX" > $S/$o.opt.json
timeout ${TMO:-400} node tests/film.mjs $S/$o @$S/$o.opt.json 2>&1 | grep -av '^$' | tail -${LINHAS:-3}; ls -la $S/$o.jpg | cut -c24-
