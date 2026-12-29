# mede.sh tag : mede juntas e movimento numa cópia congelada do código (tools/lab/saida/snap_tag), para dar para continuar editando enquanto mede.
# juntas: 6 lutas do par padrão, 3 de pesados e 5 de mulheres (120 s cada); mt: lutas 21 e 33 (40 s). Compare duas medições com: python3 tools/lab/mede_comp.py base tag
. "$(dirname "$0")/base.sh"; R=$(pwd); T=$1; Z=$S/snap_$T
rm -rf $Z; mkdir -p $Z/tools; for f in *; do case $f in js|tests|tools) ;; *) ln -s $R/$f $Z/$f;; esac; done; cp -r js tests $Z/; for f in tools/*; do [ $f = tools/lab ] || ln -s $R/$f $Z/$f; done; mkdir -p $Z/tools/lab/saida; cp tools/lab/*.* $Z/tools/lab/; cd $Z
JT=120 TMO=1500 FOTOS=0 bash tools/lab/juntas.sh j lutas:21,33,7,3,12,48 >/dev/null
PAR=PES JT=120 TMO=1500 FOTOS=0 bash tools/lab/juntas.sh jPES lutas:21,33,7 >/dev/null
PAR=FEM JT=120 TMO=1500 FOTOS=0 bash tools/lab/juntas.sh jFEM lutas:21,33,7,17,90 >/dev/null
MT=40 TMO=1200 bash tools/lab/mt.sh mt 21 33 > tools/lab/saida/mt.txt
echo pronto $T
