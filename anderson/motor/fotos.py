import cv2,numpy as np,subprocess
from concurrent.futures import ThreadPoolExecutor
F='foto/'
# nome:(arquivo, x0,y0,x1,y1 em fracao do quadro util, ou None = inteira sobre fundo desfocado)
P=dict(kid1=('nv/_k1.png',(92,44,1040,577)),kid2=('nv/_k2.png',(174,177,971,625)),kid3=('nv/_k3.png',(88,95,1048,635)),
sl8=(F+'sl_Anderson-Silva8.jpg',(0,18,645,381)),chb=(F+'sl_Anderson-Chute-boxe.jpg',(0,0,645,363)),cmar=(F+'sl_anderson-cristiano-marcello.jpg',None),
kgw=(F+'kg001.jpg',(0,20,694,410)),kgc=(F+'kg002.jpg',(0,20,694,410)),kgk=(F+'kg003.jpg',(0,10,694,400)),kgp=(F+'kg007.jpg',(0,5,694,395)),kgg=(F+'kg009.jpg',(0,20,694,410)),kgt=(F+'kg012.jpg',(0,10,694,400)),kgh=(F+'k2.jpg',(0,60,1600,960)),kge=(F+'k0.jpg',(0,0,1920,1080)),
hp=(F+'yt_ILiE07fwrfw_maxres1.jpg',(60,60,1220,712)),h1=(F+'h1.jpg',(0,40,1280,760)),h2=(F+'h2.jpg',(0,0,950,534)),
c1=(F+'c1.jpg',(0,0,1400,788)),c2=(F+'c2.jpg',(0,60,1280,780)),cj=(F+'yt_QEK10cdw5bQ_maxres1.jpg',(40,20,1240,695)),ca=(F+'yt_QEK10cdw5bQ_maxres2.jpg',(40,20,1240,695)),
o1=(F+'o1.jpg',(0,40,1280,760)),o2=(F+'o2.jpg',(0,0,2048,1152)),o3=(F+'o3.jpg',(0,0,2048,1152)),
w1=(F+'w1.jpg',(0,30,1280,750)),w2f=(F+'w2.jpg',(0,0,1344,756)),wt=(F+'yt_d_2_AtzWyfg_maxres1.jpg',(40,0,1240,675)),wl=(F+'yt_d_2_AtzWyfg_maxres2.jpg',(20,0,1180,652)),
bf=(F+'yt_EUKi2pmD6B4_maxres1.jpg',(60,20,1100,605)))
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
