# folha de cenas: fl.py nome [cols larg por_folha passo_max ini fim]
import sys,json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
from src import SRC
s=sys.argv[1];C,L,N,PM=[int(x) for x in (sys.argv[2:6]+['12','212','120','12'][len(sys.argv[2:6]):])];A,Z=(float(x) for x in (sys.argv[6:8] or [0,1e9]))
T=[]
for a,b,l,m,sd in json.load(open(f'cen/{s}.json')):
    if b<A or a>Z or b-a<.6 or l<7:continue
    n=max(1,min(40,round((b-a)/PM)));T+=[a+(b-a)*(k+.5)/n for k in range(n)]
os.system(f'rm -rf fl/{s}_t; mkdir -p fl/{s}_t')
def f(k):
    t=T[k];subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-ss',f'{t:.2f}','-i',SRC[s],'-frames:v','1','-vf',f'scale={L}:{L*9//16},drawtext=text={t:.1f}:fontcolor=yellow:fontsize=17:x=2:y=2:box=1:boxcolor=black',f'fl/{s}_t/{k:04d}.jpg'],stderr=subprocess.DEVNULL)
with ThreadPoolExecutor(4) as e:list(e.map(f,range(len(T))))
q=0
for i in range(0,len(T),N):
    n=min(N,len(T)-i);r=-(-n//C);subprocess.run(['ffmpeg','-v','error','-y','-start_number',str(i),'-i',f'fl/{s}_t/%04d.jpg','-frames:v','1','-vf',f'tile={C}x{r}:nb_frames={n}',f'fl/{s}_{q}.jpg']);q+=1
print(s,len(T),'quadros',q,'folhas',flush=True)
