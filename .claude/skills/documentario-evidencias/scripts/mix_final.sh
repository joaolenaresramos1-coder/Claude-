#!/bin/bash
# Efeitos + mixagem (voz com ducking da música) + junta as 6 partes. Uso: bash mix_final.sh <proj_dir> <saida.mp4>
set -e
D=$(cd "$(dirname "$0")/.." && pwd); L=$(cd $1 && pwd); T=$(cat $L/total.txt)
python3 $D/scripts/sfx_longo.py $L
ffmpeg -v error -y -i $L/narracao_original.wav -i $L/musica.wav -i $L/sfx.wav -filter_complex "[0:a]aresample=44100,highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150,loudnorm=I=-16:TP=-1.5,aresample=44100,aformat=channel_layouts=stereo,apad=whole_dur=$T,asplit=2[v][key];[1:a]volume=${MUS_DB:--9}dB,lowpass=f=12000[m];[m][key]sidechaincompress=threshold=0.03:ratio=4:attack=80:release=900:makeup=1[md];[2:a]lowpass=f=7000,volume=${SFX_DB:--11}dB[fx];[v][md][fx]amix=inputs=3:normalize=0,alimiter=limit=0.93[a]" -map "[a]" -c:a pcm_s16le -ar 44100 $L/audio_final.wav
for i in 0 1 2 3 4 5; do echo "file '$L/seg/p$i.mp4'"; done > $L/seg/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $L/seg/list.txt -i $L/audio_final.wav -map 0:v -map 1:a -c:v libx264 -crf 26 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$2"
