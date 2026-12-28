import numpy as np,cv2,subprocess,sys,os,glob
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor
from edl import *
E7=(1240,698,20,11)
def crop(s,t):
    if s=='fin' and t<27.5:return (1400,788,260,100)
    return dict(p25=(600,337,23,60),p21=(590,332,17,62),fry=(300,169,8,46),rio=(770,433,30,46),u64=E7,u77=E7,b11=E7,pr=E7).get(s,(1880,1058,20,11))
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
SUB=[(1.05,3.62,'“O campeão mundial dos pesos-médios…')]
TAG=[(24.1,26.7,'SILVA x LEBEN','LAS VEGAS · 28 JUN 2006'),(29.45,31.25,'VITOR BELFORT','LAS VEGAS · 5 FEV 2011'),(41.85,44.45,'SILVA x WEIDMAN','LAS VEGAS · 6 JUL 2013')]
def over(img,t):
    def S(s,size,cx,cy,t0,t1,col=WH,**k):
        r=slam(t,t0,t1,**k)
        if r: put(img,txt(s,size,col),cx,cy,*r)
    S('ANDERSON',420,960,810,3.70,5.35,big=2.3);S('SPIDER',500,960,790,6.42,7.84,RED,big=2.4);S('SILVA',560,960,780,7.92,9.56,big=2.4)
    if 15.15<=t<19.55:
        p=min(1,(t-15.15)/2.75);n=int(round(2457*(1-(1-p)**2)));u=t-17.9;sc=1+(.12*np.exp(-u*9) if u>0 else 0);al=min(1,(t-15.15)/.12)*min(1,(19.55-t)/.12)
        put(img,txt(f'{n:,}'.replace(',','.'),430,RED if n==2457 else WH),960,640,sc,al);S('DIAS COM O CINTURÃO',120,960,925,17.7,19.55)
    S('16 VITÓRIAS',330,960,640,19.68,22.0);S('SEGUIDAS',230,960,905,20.85,22.0,RED)
    S('10 DEFESAS',330,960,640,22.1,23.86);S('DE TÍTULO',230,960,905,22.95,23.86,RED)
    if 26.95<=t<29.3:
        n=int(np.clip((t-27.0)/1.35*49,0,49));u=t-28.35;sc=1+(.18*np.exp(-u*9) if u>0 else 0)
        put(img,txt(f'0:{n:02d}',430,RED if n==49 else WH),960,770,sc,1)
        S('49 SEGUNDOS',84,960,985,28.35,29.3)
    S('UM CHUTE',400,960,800,33.12,33.95,RED,big=2.0)
    S('ANDERSON',420,960,810,38.64,39.78,big=2.2);S('SILVA',560,960,780,39.80,41.32,RED,big=2.4)
    for a,z,s in SUB:
        if a<=t<z: put(img,txt(s,62,WH,'Inter-ExtraBold.ttf'),960,925,1,min(1,(t-a)/.12,(z-t)/.1))
    for a,z,s,q in TAG:
        if a<=t<z:
            al=min(1,(t-a)/.25,(z-t)/.2);dx=-60*(1-min(1,(t-a)/.3))**2
            cv2.rectangle(img,(int(92+dx),124),(int(100+dx),232),tuple(float(c)*al for c in RED),-1)
            put(img,txt(s,58,WH),122+dx,148,1,al,'l');put(img,txt(q,34,(225,225,225),'Inter-SemiBold.ttf',2),122+dx,208,1,al,'l')
    if t>=52.55:
        u=t-52.55;p=min(1,u/.16);sc=1+1.0*(1-p)**3+.012*u;al=min(1,(END-t)/.6)
        put(img,txt('ANDERSON SILVA',278,WH,shadow=False),960,500,sc,al*min(1,u/.06+.3))
        if u>.55:
            a2=min(1,(u-.55)/.5)*al;w=int(560*min(1,(u-.55)/.5));cv2.rectangle(img,(960-w,716),(960+w,722),tuple(float(c)*a2 for c in RED),-1)
            put(img,txt('ASCENSÃO, QUEDA E LEGADO',58,(230,230,230),'Oswald-VF.ttf',8,shadow=False),960,790,1,a2)
    return img
def load(i,sh,n):
    t,src,ss,v,dy,e=sh
    if src is None:return None
    w,h,x,y=crop(src,ss)
    need=n/FPS*v+.2;hw,hh=(1440,810)
    vf=[]
    if src in('p25','p21','fry'):vf.append('bwdif=mode=send_frame')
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
            if 33.99<=t<34.0: img*=.92
            img+=GR[(a+j)%6]*(9 if e.get('bw') else 6)
            if fl>0: img=img+(255-img)*fl
            if 48.7<=t<49.4: img*=max(0,(49.4-t)/.7)
            if 49.4<=t<52.55: img*=min(1,(t-49.4)/.7)*min(1,(52.55-t)/.35)
            if 41.72<=t<42.2: img*=(t-41.72)/.48
        img=np.ascontiguousarray(np.clip(img,0,255).astype(np.float32));img=over(img,t)
        if 41.72<=t<52.55: img[:100]=0;img[-100:]=0
        if 46.4<=t<52.1:   # legenda sobre a barra
            pass
        p.stdin.write(np.clip(img,0,255).astype(np.uint8).tobytes())
    p.stdin.close();p.wait();return i,n
if __name__=='__main__':
    os.makedirs('seg',exist_ok=True);ids=[int(x) for x in sys.argv[1:]] or range(len(A))
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(job,ids): print(r[0],end=' ',flush=True)
    print()
