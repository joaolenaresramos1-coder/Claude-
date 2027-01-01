# folha.py OUT COLS ids... : quadro inicial e final de cada plano + id/fonte
import cv2,sys,json,numpy as np
from concurrent.futures import ThreadPoolExecutor
S=json.load(open('sh.json'));out,c=sys.argv[1],int(sys.argv[2]);I=[int(x) for x in sys.argv[3:]]
def f(i):
    v=cv2.VideoCapture(f'seg/{i:04d}.mp4');n=int(v.get(7));r=[]
    for p in(.25,.85):
        v.set(1,int(n*p));k,a=v.read();r.append(cv2.resize(a,(280,158)) if k else np.zeros((158,280,3),np.uint8))
    o=S[i];m=np.hstack(r);cv2.putText(m,f"{i} {o['src']}:{o['st']:.1f} {o['b']-o['a']:.1f}s",(4,152),0,.5,(0,255,255),1);return m
with ThreadPoolExecutor(2) as e:T=list(e.map(f,I))
while len(T)%c:T.append(T[0]*0)
cv2.imwrite(out,np.vstack([np.hstack(T[k:k+c]) for k in range(0,len(T),c)]))
