# chs.sh nome [lista] : mede os golpes no chão nos quatro pares (padrão, pesados, mulheres, alto contra baixo) numa abertura só do navegador; sai em saida/nome.txt. Mesmas opções do chs.mjs (BL, PRE, VER, CORTA)
. "$(dirname "$0")/base.sh"; . $LAB/pares.sh; o=$1; PARES=${PARES:-PAD,PES,FEM,ALT} timeout ${TMO:-900} node $LAB/chs.mjs '{}' "$2" > $S/$o.txt 2>&1; cat $S/$o.txt
