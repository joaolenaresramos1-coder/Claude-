python3 - <<'P'
import json
S=json.load(open('sh.json'));open('seg.txt','w').write(''.join(f"file 'seg/{o['i']:04d}.mp4'\n" for o in S))
P
mkdir -p out; ffmpeg -v error -y -f concat -safe 0 -i seg.txt -i mix2.wav -map 0:v -map 1:a -c:v copy -af "volume=1.4dB,aresample=192000,alimiter=limit=0.66:level=0:attack=3:release=60,aresample=48000" -c:a aac -b:a 256k -movflags +faststart -shortest out/tyson_documentario.mp4
