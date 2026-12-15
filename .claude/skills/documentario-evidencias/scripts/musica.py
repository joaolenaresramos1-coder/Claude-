# Trilha: 6 faixas trocando nas pausas dos capítulos 3,5,7,9,11 (crossfade 8 s).
# Uso: python3 musica.py <proj_dir> "Faixa1,Faixa2,Faixa3,Faixa4,Faixa5,Faixa6"
import subprocess,json,sys,os
P=sys.argv[1];tr=sys.argv[2].split(',');M=os.environ.get('MUSICA_DIR',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','musica'))+'/'
T=float(open(P+'/total.txt').read());ch=json.load(open(P+'/cortes.json'))['chapters_new']
b=[0]+[ch[i]-2 for i in (2,4,6,8,10)]+[T];ins=[];fl=[]
for i,n in enumerate(tr):
  s=max(0,b[i]-4);e=min(T,b[i+1]+4);d=e-s
  ins+=['-stream_loop','-1','-i',M+n+'.mp3'];fi=0.01 if i==0 else 8
  fl.append(f"[{i}:a]atrim=0:{d:.2f},asetpts=PTS-STARTPTS,aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-20,aresample=44100,afade=t=in:d={fi},afade=t=out:st={d-8:.2f}:d=8,adelay={int(s*1000)}|{int(s*1000)}[m{i}]")
fc=';'.join(fl)+';'+''.join(f'[m{i}]' for i in range(len(tr)))+f'amix=inputs={len(tr)}:normalize=0,atrim=0:{T},aresample=44100[a]'
subprocess.run(['ffmpeg','-v','error','-y']+ins+['-filter_complex',fc,'-map','[a]','-c:a','pcm_s16le','-ar','44100',P+'/musica.wav'],check=True);print('musica ok')
