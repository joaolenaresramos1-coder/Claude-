import numpy as np,cv2,subprocess,sys,os,glob
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor
from edl import *
cv2.setNumThreads(1)
F=glob.glob('/root/.claude/plugins/synced/*/documentario-negocios/skills/documentario-negocios/assets/fontes')[0]
W,H=1920,1080;NF=int(END*FPS)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);VIG=(1-.62*np.clip((((xx-W/2)/(W*.62))**2+((yy-H/2)/(H*.62))**2),0,1.4)**1.3).clip(.12,1)[...,None].astype(np.float32)
GR=[np.random.default_rng(i).normal(0,1,(H//2,W//2)).astype(np.float32) for i in range(6)];GR=[cv2.resize(g,(W,H))[...,None] for g in GR]
RED=(226,20,24);WH=(255,255,255)
_c={}
def txt(s,size,col=WH,font='Anton-Regular.ttf',sp=0,shadow=True,align='center',lsp=1.12):
    k=(s,size,col,font,sp,shadow,align)
    if k in _c:return _c[k]
    f=ImageFont.truetype(f'{F}/{font}',size);ls=s.split('\n');w=[sum(f.getlength(c)+sp for c in l)-sp if sp else f.getlength(l) for l in ls]
    a,d=f.getmetrics();lh=int(size*lsp);P=60;im=Image.new('L',(int(max(w))+2*P,lh*(len(ls)-1)+a+d+2*P),0);dr=ImageDraw.Draw(im)
    for i,l in enumerate(ls):
        x=P+((max(w)-w[i])/2 if align=='center' else 0);y=P+i*lh
        if sp:
            for c in l: dr.text((x,y),c,255,font=f);x+=f.getlength(c)+sp
        else: dr.text((x,y),l,255,font=f)
    bb=im.getbbox();im=im.crop((0,bb[1]-P,im.width,bb[3]+P))
    A=np.asarray(im).astype(np.float32)/255;sh=np.clip(cv2.GaussianBlur(A,(0,0),16)*1.5+cv2.GaussianBlur(A,(0,0),4)*.6,0,.8) if shadow else A*0
    _c[k]=(A,sh,col);return _c[k]
def put(img,t3,cx,cy,sc=1,al=1,anchor='c'):
    A,sh,col=t3;h,w=A.shape
    if anchor=='l':cx=cx+(w/2-60)*sc
    M=np.float32([[sc,0,cx-w*sc/2],[0,sc,cy-h*sc/2]])
    a=cv2.warpAffine(A,M,(W,H),flags=cv2.INTER_AREA if sc<1 else cv2.INTER_LINEAR)[...,None]*al;s=cv2.warpAffine(sh,M,(W,H))[...,None]*al
    img*=1-s;img*=1-a;img+=a*np.array(col,np.float32);return img
def slam(t,t0,t1,big=1.9,dr=.03,out=.12):
    if t<t0 or t>=t1:return None
    u=t-t0;p=min(1,u/.13);sc=1+(big-1)*(1-p)**3+dr*u;al=min(1,u/.07+.25)*min(1,(t1-t)/out);return sc,al
SUB=[(2.15,3.95,'Senhoras e senhores, apresentando…'),(35.15,38.2,'“…e o mais jovem e NOVO campeão mundial'),(38.2,39.7,'dos pesos-pesados…'),
(46.45,49.15,'“A única coisa que pode vencer'),(49.15,52.05,'Mike Tyson… é o próprio Mike Tyson.”')]
TAG=[(16.95,19.2,'TYSON x BERBICK','LAS VEGAS · 22 NOV 1986'),(25.5,28.85,'TYSON x SPINKS','ATLANTIC CITY · 27 JUN 1988'),(42.2,46.2,'TYSON x DOUGLAS','TÓQUIO · 11 FEV 1990')]
def over(img,t):
    def S(s,size,cx,cy,t0,t1,col=WH,**k):
        r=slam(t,t0,t1,**k)
        if r: put(img,txt(s,size,col),cx,cy,*r)
    S('IRON',500,960,790,4.0,5.06,RED,big=2.4);S('MIKE',500,960,790,5.08,6.84,big=2.4);S('TYSON',500,960,790,6.86,8.36,RED,big=2.4)
    S('20 ANOS',360,960,850,15.55,16.90)
    S('CAMPEÃO',270,960,560,17.5,19.22);S('MUNDIAL',270,960,850,17.95,19.22,RED)
    S('O MAIS JOVEM',210,960,680,19.35,21.5);S('DA HISTÓRIA',210,960,905,20.45,21.5,RED)
    # contador 19
    if 21.56<=t<25.43:
        t0,t1=23.05,24.75
        if t<t0-.25: S('19 PRIMEIRAS\nLUTAS',250,960,540,21.7,t0-.25)
        else:
            n=int(np.clip((t-(t0-.25))/(t1-t0)*19+1,1,19));p=((t-(t0-.25))/(t1-t0)*19)%1 if n<19 else min(1,(t-t1+.25)*7)
            put(img,txt(str(n),640,RED if n==19 else WH),960,470,1+.10*(1-p)**2,1);put(img,txt('NOCAUTES' if n>1 else 'NOCAUTE',150,WH),960,890,1,1)
    if 26.9<=t<30.05:
        n=int(np.clip((t-26.9)/2.1*91,0,91));u=t-29.0;sc=1+(.18*np.exp(-u*9) if u>0 else 0)
        put(img,txt(f'{n//60}:{n%60:02d}',430,RED if n==91 else WH),960,800,sc*.72,1)
        if n==91: S('SEGUNDOS NO TOTAL' if 0 else '91 SEGUNDOS',84,960,985,29.0,30.05)
    S('MICHAEL',430,960,810,39.78,40.40,big=2.2);S('TYSON',500,960,790,40.42,41.68,RED,big=2.4)
    for a,z,s in SUB:
        if a<=t<z: put(img,txt(s,62,WH,'Inter-ExtraBold.ttf'),960,925,1,min(1,(t-a)/.12,(z-t)/.1))
    for a,z,s,q in TAG:
        if a<=t<z:
            al=min(1,(t-a)/.25,(z-t)/.2);dx=-60*(1-min(1,(t-a)/.3))**2
            cv2.rectangle(img,(int(92+dx),124),(int(100+dx),232),tuple(float(c)*al for c in RED),-1)
            put(img,txt(s,58,WH),122+dx,148,1,al,'l');put(img,txt(q,34,(225,225,225),'Inter-SemiBold.ttf',2),122+dx,208,1,al,'l')
    if t>=53.8:
        u=t-53.8;p=min(1,u/.16);sc=1+1.2*(1-p)**3+.012*u;al=min(1,(END-t)/.7)
        put(img,txt('TYSON',560,WH,shadow=False),960,500,sc,al*min(1,u/.06+.3))
        if u>.55:
            a2=min(1,(u-.55)/.5)*al;w=int(560*min(1,(u-.55)/.5));cv2.rectangle(img,(960-w,806),(960+w,812),tuple(float(c)*a2 for c in RED),-1)
            put(img,txt('ASCENSÃO E QUEDA DO HOMEM MAIS TEMIDO DO BOXE',46,(230,230,230),'Oswald-VF.ttf',6,shadow=False),960,868,1,a2)
    return img
def load(i,sh,n):
    t,src,ss,v,dy,e=sh
    if src is None:return None
    w,h,x,y=CR[src];y+=dy
    if src in 'B' and y+h>720:y=720-h
    need=n/FPS*v+.2;hw,hh=(1440,810)
    vf=[]
    if src=='S':vf.append('bwdif=mode=send_frame')
    vf+=[f'crop={w}:{h}:{x}:{y}','hqdn3d=2.5:2:5:4']
    if v<.95: vf+=[f'scale=960:540',f'setpts=PTS/{v}',f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=fdiff']
    else: vf+=[f'fps={FPS}']
    vf+=[f'scale={W}:{H}:flags=lanczos','unsharp=7:7:0.9:3:3:0']
    r=subprocess.run(['ffmpeg','-v','error','-threads','2','-ss',f'{ss:.3f}','-t',f'{need:.3f}','-i',S[src],'-an','-vf',','.join(vf),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True)
    a=np.frombuffer(r.stdout,np.uint8);a=a[:len(a)//(W*H*3)*W*H*3].reshape(-1,H,W,3)
    if len(a)==0: raise RuntimeError(f'{i} {sh} {r.stderr[-300:]}')
    if len(a)<n: print('curto',i,sh,len(a),n,flush=True)
    return a
def grade(f,bw,m):
    f=f.astype(np.float32)/255
    l=(f@np.array([.3,.59,.11],np.float32))[...,None]
    if bw: f=l*np.array([1.02,1,.97],np.float32);
    else:
        r=np.clip((f[...,:1]-np.maximum(f[...,1:2],f[...,2:3]))*2.6,0,1);sat=.42+.75*r;f=l+(f-l)*sat
    f=np.clip(f,0,1);f=np.clip((f-.045)*1.12,0,1);c=f*f*(3-2*f);f=.35*f+.65*c
    if not bw: f=f*np.array([1.05,.985,.95],np.float32)+(1-f)*np.array([.012,.002,.004],np.float32)
    return f*255
def job(i):
    sh=A[i];t0=sh[0];t1=A[i+1][0] if i+1<len(A) else END
    a,z=round(t0*FPS),round(t1*FPS);n=z-a;out=f'seg/{i:02d}.mp4'
    fr=load(i,sh,n);e=sh[5]
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-threads','2',out],stdin=subprocess.PIPE)
    rng=np.random.default_rng(i)
    for j in range(n):
        t=(a+j)/FPS;u=j/FPS
        if fr is None: img=np.zeros((H,W,3),np.float32)
        else:
            f=fr[min(j,len(fr)-1)];z_=1.02+e.get('z',.03)*(j/max(1,n));dx=dy=0;ca=0;fl=0
            if 'hit' in e:
                h=u-e['hit']
                if h>=-.001:
                    k=np.exp(-h*9);z_+=.11*k;dx=rng.normal()*26*k;dy=rng.normal()*20*k;ca=int(12*k);fl=.55*np.exp(-h*30)
            if j==0 and e.get('flash'):fl=.75
            if j==1 and e.get('flash'):fl=.4
            M=np.float32([[z_,0,W/2*(1-z_)+dx],[0,z_,H/2*(1-z_)+dy]])
            f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
            if ca>1: f=np.stack([np.roll(f[...,0],ca,1),f[...,1],np.roll(f[...,2],-ca,1)],-1)
            img=grade(f,e.get('bw'),0)*VIG
            if 30.08<=t<35.1: img*=.92
            img+=GR[(a+j)%6]*(9 if e.get('bw') else 6)
            if fl>0: img=img+(255-img)*fl
            if 50<=t<52.15: img*=min(1,(t-50)/.4)*min(1,(52.15-t)/.5+.0)
            if 52.15<=t<53.8: img*=.62*min(1,(t-52.15)/1.0)
            if 42.05<=t<42.6: img*=(t-42.05)/.55
        img=np.ascontiguousarray(np.clip(img,0,255).astype(np.float32));img=over(img,t)
        if 42.05<=t<53.8: img[:100]=0;img[-100:]=0 if t<46.3 or t>52.15 else img[-100:]*0
        if 46.4<=t<52.1:   # legenda sobre a barra
            pass
        p.stdin.write(np.clip(img,0,255).astype(np.uint8).tobytes())
    p.stdin.close();p.wait();return i,n
if __name__=='__main__':
    os.makedirs('seg',exist_ok=True);ids=[int(x) for x in sys.argv[1:]] or range(len(A))
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(job,ids): print(r[0],end=' ',flush=True)
    print()
