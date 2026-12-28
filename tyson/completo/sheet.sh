# sheet.sh arq saida ini dur passo cols rows larg
ffmpeg -v error -y -skip_frame nokey -ss $3 -t $4 -i "$1" -an -vf "select='isnan(prev_selected_t)+gte(t-prev_selected_t,$5)',scale=$8:-2,drawtext=text='%{eif\:t+$3\:d}':fontcolor=yellow:fontsize=18:x=2:y=2:box=1:boxcolor=black,tile=$6x$7" -fps_mode passthrough -frames:v 1 $2
