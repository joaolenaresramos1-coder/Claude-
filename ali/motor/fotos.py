import cv2,numpy as np,subprocess
from concurrent.futures import ThreadPoolExecutor
F='foto/'
# nome:(arquivo, x0,y0,x1,y1 em fracao do quadro util, ou None = inteira sobre fundo desfocado)
P=dict(bike1=(F+'lpm_Muhammad-Ali-2-1.jpg',(0,100,1920,1180)),bike2=(F+'columbia.png',(0,0,1920,1080)),bike3=(F+'columbia.png',(150,405,1350,1080)),bike4=(F+'columbia.png',(620,0,1340,405)))
def f(k):
    a,r=P[k];i=cv2.imread(a)
    if r:
        x0,y0,x1,y1=r;c=i[y0:y1,x0:x1];
        if c.shape[1]<1100:c=cv2.fastNlMeansDenoisingColored(c,None,4 if k[:3]!='kid' else 6,6,5,15)
        o=cv2.resize(c,(1920,1080),interpolation=cv2.INTER_LANCZOS4)
    else:
        h,w=i.shape[:2];s=1920/w;b=cv2.resize(i,None,fx=s,fy=s);y=(b.shape[0]-1080)//2;b=cv2.GaussianBlur(b[y:y+1080],(0,0),40)*.45
        s=1040/h;g=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4);x=(1920-g.shape[1])//2;b=b.astype(np.uint8);b[20:20+g.shape[0],x:x+g.shape[1]]=g;o=b
    if k[:3]=='kid':
        g=cv2.cvtColor(o,cv2.COLOR_BGR2GRAY)[...,None].astype(np.float32);x=g+(o.astype(np.float32)-g)*.75;x=255*(x.clip(0,255)/255)**.9;o=x.clip(0,255).astype(np.uint8)
    cv2.imwrite(f'nv/{k}.png',o)
    subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-framerate','30','-t','9','-i',f'nv/{k}.png','-c:v','libx264','-tune','stillimage','-crf','14','-g','30','-pix_fmt','yuv420p',f'nv/{k}.mp4'],check=True)
with ThreadPoolExecutor(4) as e:list(e.map(f,__import__('sys').argv[1:] or P))
