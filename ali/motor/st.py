# tiras: st.py out src:ini:passo:n ...  (tempos do ffmpeg, ja com o recorte do video)
import subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
from src import SRC
from crops import crop
o=sys.argv[1];d=o+'_d';os.makedirs(d,exist_ok=True);J=[]
def f(a):
    k,(s,t,p,n)=a
    t,p,n=float(t),float(p),int(n);c=crop(s,t)
    subprocess.run(['ffmpeg','-v','quiet','-y','-threads','1','-ss',str(t),'-t',str(p*n+.5),'-i',SRC[s],'-vf',f"crop={c[0]}:{c[1]}:{c[2]}:{c[3]},fps={1/p}:start_time=0:round=up,scale=200:112,drawtext=text='{s} %{{eif\\:({t}+t)*10\\:d}}':fontcolor=yellow:fontsize=13:x=2:y=2:box=1:boxcolor=black,tile={n}x1",'-frames:v','1',f'{d}/{k:03d}.png'])
A=[(k,a.split(':')) for k,a in enumerate(sys.argv[2:])]
with ThreadPoolExecutor(4) as e:list(e.map(f,A))
import cv2,numpy as np
I=[cv2.imread(f'{d}/{k:03d}.png') for k,_ in A];W=max(i.shape[1] for i in I if i is not None)
cv2.imwrite(o,np.vstack([np.pad(i,((0,0),(0,W-i.shape[1]),(0,0))) for i in I if i is not None]),[1,82])
