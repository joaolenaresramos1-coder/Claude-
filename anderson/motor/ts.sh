# ts.sh arquivo ini dur fps colunas saida
ffmpeg -v error -y -ss $2 -t $3 -i $1 -vf "fps=$4,scale=230:129,drawtext=text='%{pts\:flt\:$2}':fontcolor=yellow:fontsize=15:x=2:y=2:box=1:boxcolor=black,tile=$5x$6" -frames:v 1 $7
