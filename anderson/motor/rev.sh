# rev.sh saida cols larg quadros_por_plano ids...
D=${D:-seg}; export D;O=$1;C=$2;L=$3;K=$4;shift 4;rm -rf rv;mkdir rv
for i in $@; do echo $i;done | xargs -P4 -I{} sh -c 'n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $D/$(printf %04d {}).mp4); for k in $(seq 1 '$K'); do f=$((n*(2*k-1)/(2*'$K'))); ffmpeg -v error -y -i $D/$(printf %04d {}).mp4 -vf "select=eq(n\,$f),scale='$L':-2,drawtext=text={}:fontcolor=yellow:fontsize=18:x=3:y=3:box=1:boxcolor=black" -frames:v 1 rv/$(printf %04d {})_$k.png; done'
n=$(ls rv | wc -l); ffmpeg -v error -y -pattern_type glob -i 'rv/*.png' -vf "tile=${C}x$(((n+C-1)/C))" -frames:v 1 $O
