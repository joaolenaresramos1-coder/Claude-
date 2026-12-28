ls seg/*.mp4 | sed "s/.*/file '&'/" > l.txt
ffmpeg -v error -y -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart previa.mp4
ffprobe -v error -show_entries format=duration,size:stream=nb_frames -of csv=p=0 previa.mp4
(ffmpeg -v error -y -t 29 -i previa.mp4 -vf "fps=2.5,scale=320:-2,drawtext=text='%{pts\:flt}':fontcolor=yellow:fontsize=20:x=3:y=3:box=1:boxcolor=black,tile=8x10" -frames:v 1 h1.jpg &
ffmpeg -v error -y -ss 29 -i previa.mp4 -vf "fps=2.5,scale=320:-2,drawtext=text='%{pts\:flt\:29}':fontcolor=yellow:fontsize=20:x=3:y=3:box=1:boxcolor=black,tile=8x10" -frames:v 1 h2.jpg & wait)
