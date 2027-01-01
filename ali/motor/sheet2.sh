# folha rapida por seek: f out n cols t0 t1
f=$1;o=$2;n=${3:-60};c=${4:-10}
python3 - "$f" "$o" $n $c ${5:-0} ${6:-0} <<'P'
import cv2,sys,numpy as np
f,o,n,c,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6])
v=cv2.VideoCapture(f);fps=v.get(5) or 25;d=v.get(7)/fps;b=b or d
L=[]
for k in range(n):
    t=a+(b-a)*(k+.5)/n;v.set(0,t*1000);ok,im=v.read()
    if not ok:im=np.zeros((144,256,3),np.uint8)
    h,w=im.shape[:2];s=min(256/w,144/h);im=cv2.resize(im,(int(w*s),int(h*s)),interpolation=cv2.INTER_AREA)
    z=np.zeros((144,256,3),np.uint8);z[:im.shape[0],:im.shape[1]]=im
    cv2.putText(z,f'{t:.1f}',(3,140),0,.55,(0,0,0),3);cv2.putText(z,f'{t:.1f}',(3,140),0,.55,(0,255,255),1);L.append(z)
L+= [np.zeros_like(L[0])]*((-len(L))%c)
cv2.imwrite(o,np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]),[1,85])
P
