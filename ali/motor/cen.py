# cenas de uma fonte: cen.py nome [ini dur]
import sys,json,subprocess,numpy as np
from src import SRC
s=sys.argv[1];ss,du=(sys.argv[2:4]+['0','99999'])[:2] if len(sys.argv)>2 else ('0','99999')
W=96;H=54
p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss',ss,'-t',du,'-i',SRC[s],'-an','-vf',f'fps=15,scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
G=np.frombuffer(p.stdout.read(),np.uint8).reshape(-1,H,W).astype(np.float32);ss=float(ss)
d=np.abs(np.diff(G,axis=0)).mean((1,2))
c=[0]+[i+1 for i in range(len(d)) if d[i]>14 and d[i]>=2.1*np.median(d[max(0,i-7):i+8])+3]+[len(G)]
o=[[round(ss+u/15,2),round(ss+v/15,2),round(float(G[u:v].mean()),1),round(float(d[u+1:v-1].mean()) if v-u>4 else 0,1),round(float(G[u:v].std((1,2)).mean()),1)] for u,v in zip(c,c[1:]) if v-u>=8]
json.dump(o,open(f'cen/{s}.json','w'));print(s,len(G)//15,'s',len(o),'cenas',flush=True)
