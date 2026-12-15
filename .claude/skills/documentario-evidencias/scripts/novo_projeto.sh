#!/bin/bash
# Cria o projeto e transcreve a narração. Uso: bash novo_projeto.sh <proj_dir> <narracao.wav> <roteiro_narracao.txt>
set -e
D=$(cd "$(dirname "$0")/.." && pwd); P=$1
mkdir -p $P/img $P/render $P/seg
[ "$2" -ef $P/narracao_bruta.wav ] || cp "$2" $P/narracao_bruta.wav; [ "$3" -ef $P/roteiro.txt ] || cp "$3" $P/roteiro.txt
ffmpeg -v error -y -i $P/narracao_bruta.wav -ar 16000 -ac 1 $P/narr16.wav
cp -r $D/motor/assets $D/motor/engine.js $D/motor/index.html $P/render/; echo '{}' > $P/render/clips.json
python3 $D/scripts/tr_words.py $P/narr16.wav $P/words.json > $P/tr_log.txt 2>&1
python3 $D/scripts/align.py $P/roteiro.txt $P/words.json $P/tokens_full.json
python3 $D/scripts/cuts.py $P
cp $P/roteiro.txt $P/render/; cp $P/tokens_shift.json $P/render/tokens.json
echo "Projeto pronto. Capítulos (chapters_new) e total:"; cat $P/cortes.json; echo; cat $P/total.txt; echo
