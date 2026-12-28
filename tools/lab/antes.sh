# antes.sh nome par 'moves' : a mesma cena armada (cena.sh) no código de antes e no de agora, uma em cima da outra, em tools/lab/saida/nome_ad.jpg
# "antes" = cópia congelada tools/lab/saida/snap_base (feita por mede.sh base) ou a pasta em ANTES=. Mesmas variáveis do cena.sh (VIEW C W H R TY SD EX).
. "$(dirname "$0")/base.sh"; A=${ANTES:-$S/snap_base}; o=$1
(cd $A && bash tools/lab/cena.sh $o "$2" "$3" >/dev/null 2>&1) & bash $LAB/cena.sh $o "$2" "$3" >/dev/null 2>&1; wait
set -- $(python3 -c "from PIL import Image;i=Image.open('$S/$o.jpg');print(i.width,i.height)")
python3 $LAB/tira.py $S/${o}_ad.jpg $1 "$A/tools/lab/saida/$o.jpg:0:$2:ANTES" "$S/$o.jpg:0:$2:DEPOIS"
