set -e
(for f in ab/seg/*.mp4; do echo "file '$PWD/$f'"; done; for f in seg/*.mp4; do echo "file '$PWD/$f'"; done) > lista_f.txt
ffmpeg -v error -y -f concat -safe 0 -i lista_f.txt -i mix.wav -map 0:v -map 1:a -r 30 -vf hqdn3d=1.5:1.2:4:4 -c:v libx264 -preset medium -b:v 2000k -maxrate 6500k -bufsize 13000k -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af volume=-0.9dB -c:a aac -b:a 192k -movflags +faststart -progress fin.prog anderson_silva_documentario.mp4
echo OK
