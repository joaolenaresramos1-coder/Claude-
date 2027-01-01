# folha de cenas: csh.py out src [t0 t1] [cols] -> 1 quadro por cena (meio) com inicio e duracao
import cv2,json,sys,numpy as np
from src import SRC
o,s=sys.argv[1:3];a=float(sys.argv[3]) if len(sys.argv)>3 else 0;b=float(sys.argv[4]) if len(sys.argv)>4 else 1e9;n=int(sys.argv[5]) if len(sys.argv)>5 else 12;mn=float(sys.argv[6]) if len(sys.argv)>6 else 1.2
v=cv2.VideoCapture(SRC[s]);L=[]
for x in json.load(open(f'cen/{s}.json')):
    if x[1]-x[0]<mn or not a<=x[0]<=b or x[2]<8:continue
    v.set(0,(x[0]+x[1])/2*1000);ok,im=v.read()
    if not ok:continue
    h,w=im.shape[:2];k=min(160/w,106/h);im=cv2.resize(im,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA);z=np.zeros((106,160,3),np.uint8);z[:im.shape[0],:im.shape[1]]=im
    t=f'{x[0]:.1f}+{x[1]-x[0]:.0f}';cv2.putText(z,t,(2,104),0,.42,(0,0,0),3);cv2.putText(z,t,(2,104),0,.42,(0,255,255),1);L.append(z)
print(s,len(L));m=len(L);L+=[np.zeros_like(L[0])]*((-m)%n);I=np.vstack([np.hstack(L[i:i+n]) for i in range(0,len(L),n)]);cv2.putText(I,s,(60,20),0,.7,(80,255,80),2);cv2.imwrite(o,I,[1,84])
