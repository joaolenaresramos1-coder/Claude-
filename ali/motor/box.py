import cv2,sys,numpy as np,json
from concurrent.futures import ProcessPoolExecutor
from src import SRC
def f(s):
    v=cv2.VideoCapture(SRC[s]);d=v.get(7)/max(1,v.get(5));M=None
    for k in range(14):
        v.set(0,(d*(.06+.88*k/14))*1000);ok,im=v.read()
        if ok:g=im.max(2);M=g if M is None else np.maximum(M,g)
    c=np.where(np.percentile(M,75,axis=0)>40)[0];r=np.where(np.percentile(M,75,axis=1)>40)[0]
    return s,M.shape[::-1],(int(c[0]),int(r[0]),int(c[-1])+1,int(r[-1])+1) if len(c) and len(r) else None
if __name__=='__main__':
    L=[s for s in SRC if s not in('mx2','prince','rio','kin3','leg','x','tyrev','malc','mx1','nvhof')]
    with ProcessPoolExecutor(4) as e:
        print('  '.join(f'{a}{b}:{c}' for a,b,c in e.map(f,L)).replace(' ',''))
