import numpy as np,cv2,subprocess,sys,os,glob,json,re,math
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor
from plan3 import SRC,Q
from ov3 import OV,MT
from voz3 import L1,L3
cv2.setNumThreads(1)
F=glob.glob('/root/.claude/plugins/synced/*/documentario-negocios/skills/documentario-negocios/assets/fontes')[0]
W,H,FPS=1920,1080,30
RED=(226,24,28);WH=(255,255,255);GY=(205,205,205)
tl=json.load(open('tl3.json'));IT=tl['it'];END=tl['END'];SHT=json.load(open('sh4.json'))
CR={'1':(584,328,28,58),'2':(584,328,28,58),'F':(424,238,28,48),'D':(608,342,16,66),'H':(1880,1058,20,11),'J':(464,261,8,50),'L':(600,337,20,10),'U':(576,324,32,30),'R':(600,337,20,6),'B':(930,523,175,60),'S':(690,456,16,10),'N':(890,500,112,42),'n':(660,371,308,60),'G':(640,360,1180,130),'g':(640,360,1180,130)}
TI=(462,260,60,58);NW=(530,298,40,88)
_f={}
def font(n,s):
    if (n,s) not in _f:_f[n,s]=ImageFont.truetype(f'{F}/{n}',s)
    return _f[n,s]
AN,IN,IS,OS='Anton-Regular.ttf','Inter-ExtraBold.ttf','Inter-SemiBold.ttf','Oswald-VF.ttf'
_c={}
def txt(s,size,col=WH,fn=AN,sp=0,sh=1,maxw=1760,lsp=1.1):
    k=(s,size,col,fn,sp,sh)
    if k in _c:return _c[k]
    ls=s.split('\n')
    while True:
        f=font(fn,size);w=[f.getlength(l)+sp*(len(l)-1) for l in ls]
        if max(w)<=maxw:break
        size=int(size*.95)
    a,d=f.getmetrics();lh=int(size*lsp);P=50;A=Image.new('L',(int(max(w))+2*P,lh*(len(ls)-1)+a+d+2*P),0);dr=ImageDraw.Draw(A)
    for i,l in enumerate(ls):
        x=P+(max(w)-w[i])/2;y=P+i*lh
        if sp:
            for c in l:dr.text((x,y),c,255,font=f);x+=f.getlength(c)+sp
        else:dr.text((x,y),l,255,font=f)
    bb=A.getbbox();A=np.asarray(A.crop((0,bb[1]-P if bb[1]>P else 0,A.width,min(A.height,bb[3]+P)))).astype(np.float32)/255
    S=np.clip(cv2.GaussianBlur(A,(0,0),14)*1.3+cv2.GaussianBlur(A,(0,0),3)*.7,0,.85)*sh
    al=1-(1-A)*(1-S);rgb=A[...,None]*np.array(col,np.float32)
    _c[k]=(rgb,al);return _c[k]
def comp(img,rgb,al,x,y,op=1.):   # rgb pre-multiplicado
    h,w=al.shape;x=int(round(x));y=int(round(y));x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0 or op<=0:return
    r=rgb[y0-y:y1-y,x0-x:x1-x];a=al[y0-y:y1-y,x0-x:x1-x,None]*op;d=img[y0:y1,x0:x1]
    img[y0:y1,x0:x1]=np.clip(d*(1-a)+r*op,0,255).astype(np.uint8)
def put(img,T,cx,cy,sc=1.,op=1.,an='c'):
    rgb,al=T;h,w=al.shape
    if abs(sc-1)>.004:
        nw,nh=max(2,int(w*sc)),max(2,int(h*sc));it=cv2.INTER_AREA if sc<1 else cv2.INTER_LINEAR;rgb=cv2.resize(rgb,(nw,nh),interpolation=it);al=cv2.resize(al,(nw,nh),interpolation=it);h,w=nh,nw
    comp(img,rgb,al,(cx-50 if an=='l' else cx-w/2),cy-h/2,op)
def rect(img,x0,y0,x1,y1,col,op=1.):
    x0,y0,x1,y1=[int(round(v)) for v in(x0,y0,x1,y1)];x0,y0=max(0,x0),max(0,y0);d=img[y0:min(H,y1),x0:min(W,x1)]
    if d.size:d[:]=(d*(1-op)+np.array(col)*op).astype(np.uint8)
def mask_img(fn,w,h):
    im=Image.new('L',(w*4,h*4),0);fn(ImageDraw.Draw(im),4);return np.asarray(im.resize((w,h),Image.LANCZOS)).astype(np.float32)/255
def shape(img,m,x,y,col,op=1.): comp(img,m[...,None]*np.array(col,np.float32),m,x,y,op)
ez=lambda p:1-(1-min(1,max(0,p)))**3
def back(p):
    p=min(1,max(0,p));return 1+2.2*(p-1)**3+1.2*(p-1)**2
GB=(1-np.linspace(0,1,460)[:,None]**1.4*.72).astype(np.float32)
def dark_bottom(img,op=1.): img[H-460:]=(img[H-460:]*(1-(1-GB)*op)[...,None]).astype(np.uint8)
# ---------- textos globais ----------
EV=[]
for x in IT:
    if x['k']=='nar':
        ws=[(re.sub(r"[^\w']",'',w[0]),w[1]) for w in x['w']]
        L=[]
        for a,s,st,d in OV.get(x['id'],[]):
            k=1
            if a[-1].isdigit():k=int(a[-1]);a=a[:-1]
            t=[w[1] for w in ws if w[0]==a][k-1]-.06;L.append([t,s,st,d+.12])
        L.sort();big=[l for l in L if l[2]!='tag']
        for i,l in enumerate(big):
            if i+1<len(big):l[3]=min(l[3],big[i+1][0]-l[0])
        EV+=[(l[0],l[0]+l[3],l[1],l[2]) for l in L]
    if x['k']=='som':
        s,seg,sub,who=Q[x['id']];t=x['t'];tot=sum(b-a for a,b in seg)
        if x['id']=='abertura':
            EV+=[(t+.1,t+1.95,sub[0],'sub')]+[(t+2.0,t+3.06,'IRON','xr'),(t+3.08,t+4.84,'MIKE','x'),(t+4.86,t+6.35,'TYSON','xr')];continue
        n=[len(z) for z in sub]
        if sub:
            # divide pelos segmentos proporcionalmente
            c=0;tt=t
            for z,l in zip(sub,n):
                d=tot*l/sum(n);EV.append((tt,tt+d,z,'sub'));tt+=d
            if who:EV.append((t+.1,t+min(3.4,tot),who,'who'))
SUBT=dict(maluco=[1520,1523.4,1526.2,1530.6,1534.3],cus=[1699.2,1702.6,1709.5,1712.8,1716.4,1719.2],pombo=[546.05,549.0,553.5,555.2],respeito=[989,991.1,994.1,996.6,1001.8],tijolo=[1588.2,1590.3,1597,1599.9],medo=[0,3.4,9.6,11.9,17.1],douglas=[8354.2,8358.2,8360.5,8366.6],fe=[0,3.9,6.85,11.7],revidar=[0,3.35,7.4,8.36],estomago=[0,3.6,8.7,13.4],nunca_bati=[0,3.9,6.8],nao_sou=[0,6.6,11.2],perdi=[0,5.05,11.1],criancas=[0,4.2,7.2],estrela=[0,4.0,6.6],so_ele=[0,2.3,4.55],so_ele_2=[0,2.3,4.55],campeao=[0,3.0,5.8],monstros=[0,2.6,5.2])
for x in IT:
    if x['k']=='som' and x['id'] in SUBT:
        sub=Q[x['id']][2];EV=[e for e in EV if not(e[3]=='sub' and e[2] in sub and x['t']-.05<=e[0]<x['t']+x['d'])]
        b=SUBT[x['id']];z=b[0];EV+=[(x['t']+b[i]-z,x['t']+b[i+1]-z,s,'sub') for i,s in enumerate(sub)]
    if x['k']=='mont':
        m=MT[x['id']]
        if m=='cont':EV+=[(x['t']+i*x['p'],x['t']+(i+1)*x['p'],str(i+1),'cont') for i in range(len(x['K']))]
        else:EV+=[(x['t']+a*x['p'],x['t']+z*x['p'],q_,k_) for a,z,q_,k_ in m]
EV=[tuple(e) for e in EV];EV.sort()
BUMP=[(e[0],1. if e[3]=='bigr' else .55) for e in EV if e[3] in('big','bigr')]
SECO=[(x['t'],x['t']+x['d']) for x in IT if x['k']=='nar' and x['id'] in L1]
BARS=[]
for a,b in SECO:
    if BARS and a-BARS[-1][1]<1.2:BARS[-1][1]=b
    else:BARS.append([a,b])
BARS=[b for b in BARS if b[1]-b[0]>3]
def wt(i,w,k=1):
    x=next(x for x in IT if x['k']=='nar' and x['id']==i);return [y for y in x['w'] if re.sub(r"[^\w']",'',y[0])==w][k-1][1]
CT=(wt(40,'like')-.25,wt(40,'inscreve')-.1,next(x['t']+x['d'] for x in IT if x['k']=='nar' and x['id']==40));CS=wt(40,'segunda')
CQ=(wt(169,'Me')-.05,next(x['t']+x['d'] for x in IT if x['k']=='nar' and x['id']==169)+.25)
def thumb(d,k):
    s=k;d.rounded_rectangle((8*s,46*s,28*s,100*s),5*s,fill=255)
    d.polygon([(34*s,50*s),(52*s,8*s),(66*s,6*s),(70*s,20*s),(64*s,42*s),(98*s,42*s),(104*s,54*s),(94*s,98*s),(84*s,102*s),(34*s,96*s)],fill=255);d.ellipse((92*s,40*s,108*s,58*s),fill=255);d.ellipse((50*s,2*s,72*s,24*s),fill=255)
TH=mask_img(thumb,112,108)
def rr(w,h,r): return mask_img(lambda d,k:d.rounded_rectangle((2*k,2*k,(w-2)*k,(h-2)*k),r*k,fill=255),w,h)
BB=rr(150,150,75);BS=rr(470,130,65);BP=rr(760,190,95)
def bell(d,k):
    d.pieslice((14*k,8*k,66*k,70*k),180,360,fill=255);d.rectangle((14*k,38*k,66*k,58*k),fill=255);d.rounded_rectangle((6*k,56*k,74*k,66*k),5*k,fill=255);d.ellipse((32*k,64*k,48*k,78*k),fill=255);d.ellipse((35*k,1*k,45*k,12*k),fill=255)
BE=mask_img(bell,80,80)
cur=mask_img(lambda d,k:d.polygon([(6*k,4*k),(6*k,58*k),(19*k,46*k),(28*k,68*k),(38*k,64*k),(29*k,43*k),(47*k,43*k)],fill=255),52,72)
def cta(img,t):
    a,b,z=CT;t0=CS-.1;t1=max(b+1.5,z-1.6)
    if not t0<=t<=t1:return
    u=t-t0;p=back(u/.4);q=min(1,(t1-t)/.25);y=870+(1-p)*260+(1-q)*220
    shape(img,cv2.GaussianBlur(BP,(0,0),10),580,y-95+8,(0,0,0),.5);shape(img,BP,580,y-95,(18,18,20),.93)
    lk=t>=a+.25;s=1+(.28*math.exp(-(t-a-.25)*7) if lk else 0)
    c=RED if lk else (70,70,74);m=cv2.resize(BB,None,fx=s,fy=s);shape(img,m,690-m.shape[1]/2,y-m.shape[0]/2,c)
    m=cv2.resize(TH,None,fx=.86*s,fy=.86*s);shape(img,m,692-m.shape[1]/2,y-6*s-m.shape[0]/2+4,WH)
    if lk:
        for k in range(8):
            v=min(1,(t-a-.25)/.5)
            if v<1:
                g=k*math.pi/4;r=80+70*ez(v);cv2.circle(img,(int(690+r*math.cos(g)),int(y+r*math.sin(g))),int(9*(1-v))+1,RED,-1,cv2.LINE_AA)
    sb=t>=b+.2;s=1+(-.08*math.exp(-(t-b-.2)*9) if sb else 0);m=cv2.resize(BS,None,fx=s,fy=s);shape(img,m,1040-m.shape[1]/2,y-m.shape[0]/2,(70,70,74) if sb else RED)
    put(img,txt('INSCRITO' if sb else 'INSCREVA-SE',50,WH,IN,0,0),1040-(34 if sb else 0),y,s)
    if sb:
        g=math.sin((t-b)*38)*14*math.exp(-(t-b-.2)*3);M=cv2.getRotationMatrix2D((40,8),g,.74);shape(img,cv2.warpAffine(BE,M,(80,80)),1170,y-32,WH)
    cp=ez((t-(b-.45))/.55)
    if t>b-.5 and t<b+.8: shape(img,cv2.GaussianBlur(cur,(0,0),2),1160+(1-cp)*320+3,y+8+(1-cp)*190+4,(0,0,0),.6);shape(img,cur,1160+(1-cp)*320,y+8+(1-cp)*190,WH)
BQ=rr(980,170,40)
def coment(img,t):
    a,z=CQ
    if not a<=t<=z:return
    p=back((t-a)/.4);q=min(1,(z-t)/.25);y=880+(1-p)*260+(1-q)*220;shape(img,cv2.GaussianBlur(BQ,(0,0),10),470,y-77,(0,0,0),.5);shape(img,BQ,470,y-85,(246,246,248),.97)
    cv2.circle(img,(565,int(y)),46,RED,-1,cv2.LINE_AA);put(img,txt('?',60,WH,IN,0,0),565,y)
    u=(t-a-.4)/max(.5,z-a-1.2);W3=['Berbick, 1986','Spinks, 1988','Holyfield, 1997'];k=min(2,int(max(0,u)*3));v=max(0,u)*3-k;s=W3[k][:max(0,int(min(1,v*1.7)*len(W3[k])+.5))]
    if s:put(img,txt(s,64,(25,25,28),IN,0,0),650,y,1,1,'l')
    if int(t*3)%2==0 or v<.6:
        w=(txt(s,64,(25,25,28),IN,0,0)[1].shape[1]-100) if s else 0;rect(img,656+w,y-34,661+w,y+34,(60,60,64))
def slam(t,a,b,big=1.7,out=.12):
    u=t-a;p=min(1,u/.13);return 1+(big-1)*(1-p)**3+.025*u,min(1,u/.06+.3)*min(1,max(0,(b-t)/out))
def over(img,t):
    act=[e for e in EV if e[0]<=t<e[1]]
    if any(e[3]=='sub' for e in act):dark_bottom(img)
    for a,b,s,st in act:
        if st=='tag':
            m,q=s.split('|');al=min(1,(t-a)/.25)*min(1,(b-t)/.25);dx=-90*(1-ez((t-a)/.35));rect(img,92+dx,122,102+dx,242,RED,al)
            put(img,txt(m,62,WH),124+dx,152,1,al,'l');put(img,txt(q,33,(232,232,232),IS),124+dx,217,1,al*ez((t-a-.12)/.3),'l')
        elif st=='who':
            al=min(1,(t-a)/.2)*min(1,(b-t)/.25);rect(img,92,124,102,184,RED,al);put(img,txt(s,46,WH),124,153,1,al,'l')
        elif st=='sub':
            put(img,txt(s,60,WH,IN,maxw=1700),W/2,925,1,min(1,(t-a)/.1)*min(1,max(0,(b-t)/.08)))
        elif st=='cont':
            u=t-a;n=int(s);put(img,txt(s,640,RED if n==12 else WH),W/2,460,1+.12*math.exp(-u*12),1);put(img,txt('NO 1º ROUND',150,WH),W/2,890)
        elif st in('x','xr'):
            sc,al=slam(t,a,b,2.4);put(img,txt(s,480,RED if st=='xr' else WH),W/2,H/2+150,sc,al)
        else:
            sc,al=slam(t,a,b,1.95,.07);n=s.count('\n');sz=(400 if len(s)<=7 else 320 if len(s)<=10 else 250) if n==0 else 230;put(img,txt(s,sz,RED if st=='bigr' else WH),W/2,(830 if n==0 else 740)-(20 if sz>300 else 0),sc,al)
    cta(img,t);coment(img,t)
# ---------- quadros gráficos ----------
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rad=np.clip(1-np.sqrt(((xx-W/2)/1250)**2+((yy-H/2)/800)**2),0,1)
BG=(np.stack([18+30*rad,16+8*rad,18+9*rad],-1)).astype(np.uint8);BG[::4]=(BG[::4]*.86).astype(np.uint8)
def fmt(v):return f'{int(v):,}'.replace(',','.')
BGV=dict(fala=('2',7953.5,9.6,0),ganhou=('F',2342.3,3.0,0),devia=('2',7963.9,3.9,0),odds=('D',556.5,20,2),tape=('U',1070.2,7.3,2),mcbride=('L',2162.2,4.5,9))
CUR=None
def gfx(k,u,d,t):
    img=BG.copy()
    if CUR is not None and k in BGV:img=np.clip(CUR.mean(2,keepdims=True)*np.array([.34,.27,.27],np.float32)*(1.25 if k=='fala' and t<wt(144,'eu') else .8)+BG*.45,0,255).astype(np.uint8);o=min(1,u/.2)
    if k=='odds':
        n=int(np.clip(1+41*ez(u/1.1),1,42));put(img,txt('QUEM APOSTASSE NO DOUGLAS',56,GY,IS),W/2,200,1,o);put(img,txt(f'{n} : 1',430,RED if n==42 else WH,sh=0),W/2,540,1+.1*math.exp(-max(0,u-1.1)*8)*(u>1.1),o);put(img,txt('US$ 1 virava US$ 42  ·  cassino The Mirage, 1990',46,WH,IS),W/2,870,1,min(1,max(0,(u-.8)/.3)))
    elif k=='ganhou':
        p=ez(u/1.9);put(img,txt('GANHOS NA CARREIRA (ESTIMATIVA)',54,GY,IS),W/2,220,1,o);put(img,txt(f'US$ {fmt(300*p)} MILHÕES'+(' +' if p>=.995 else ''),250,WH,sh=0),W/2,500,1,o);rect(img,260,740,1660,800,(60,60,64),o);rect(img,260,740,260+1400*p,800,(46,160,86),o)
    elif k=='devia':
        a=ez(u/1.6);put(img,txt('AGOSTO DE 2003  ·  PEDIDO DE FALÊNCIA',54,GY,IS),W/2,220,1,o);v=300-323*a
        put(img,txt(('– ' if v<0 else '')+f'US$ {fmt(abs(v))} MILHÕES',250,RED if v<0 else WH,sh=0),W/2,500,1+.08*math.exp(-max(0,u-1.6)*7)*(u>1.6),o);rect(img,260,740,1660,800,(60,60,64),o);rect(img,260,740,260+max(0,1400*v/300),800,(46,160,86),o)
        if v<0:put(img,txt('EM DÍVIDAS',96,WH,OS,8),W/2,880,1,min(1,(u-1.5)/.3))
    elif k=='mcbride':
        x=ez(u/.45);put(img,txt('MIKE TYSON',190,WH),W/2-1100*(1-x),360);put(img,txt('x',120,RED),W/2,530,1,o);put(img,txt('KEVIN McBRIDE',190,WH),W/2+1100*(1-x),700);put(img,txt('WASHINGTON  ·  11 DE JUNHO DE 2005',50,GY,IS),W/2,890,1,min(1,max(0,(u-.4)/.3)))
    elif k=='fala':
        L=[(wt(144,'eu'),'“EU NÃO TENHO MAIS\nESTÔMAGO PARA ISSO.”',150),(wt(144,'Não')-.1,'“Não vou desrespeitar o esporte perdendo\npara lutador desse nível.”',68)]
        for i,(a,s,z) in enumerate(L):
            if t>=a:sc=1+.12*(1-ez((t-a)/.3));put(img,txt(s,z,WH,AN if i==0 else IS,lsp=1.25),W/2,400 if i==0 else 740,sc,min(1,(t-a)/.2))
        q=t-wt(144,'eu')-.5
        if q>0:put(img,txt('MIKE TYSON  ·  11 DE JUNHO DE 2005',42,RED,IN),W/2,930,1,min(1,q/.4))
    elif k in('exodus','exodus2'):
        img=(np.stack([10+34*rad**2,10+30*rad**2,14+36*rad**2],-1)*(1 if k=='exodus' else max(.25,1-u/6))).astype(np.uint8);a=wt(146,'Exodus') if k=='exodus' else t-9
        if t>a:put(img,txt('EXODUS',130,(236,236,240),OS,34),W/2,H/2,1+.012*(t-a),min(1,(t-a)/1.4)*(1 if k=='exodus' else max(0,1-u/3.6)))
    elif k=='tape':
        x=ez(u/.4)
        for s,cx,n,a in((-1,480,'JAKE PAUL','27'),(1,1440,'MIKE TYSON','58')):put(img,txt(n,120,WH),cx+s*900*(1-x),260);put(img,txt(a,460,RED if a=='58' else WH,sh=0),cx+s*900*(1-x),590);put(img,txt('ANOS',90,GY,OS,10),cx+s*900*(1-x),890)
        rect(img,W/2-3,160,W/2+3,160+780*x,RED)
    elif k=='fim':
        g=globals().setdefault('_fim',None)
        if g is None:
            b=subprocess.run(['ffmpeg','-v','error','-ss','11','-i',SRC['G'],'-frames:v','1','-vf','crop=640:360:1180:130,scale=1920:1080:flags=bicubic,hue=s=0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
            g=globals()['_fim']=(np.frombuffer(b,np.uint8).reshape(H,W,3)*.2).astype(np.uint8)
        zz=1.04+.012*u;img=cv2.warpAffine(g,np.float32([[zz,0,W/2*(1-zz)],[0,zz,H/2*(1-zz)]]),(W,H))
        put(img,txt('QUEM DEVE SER',150,WH),W/2,250,1+.6*(1-ez(u/.2)),min(1,u/.12))
        if u>.35:put(img,txt('O PRÓXIMO?',300,RED),W/2,480,(1+.8*(1-ez((u-.35)/.2)))*(1+.006*u),min(1,(u-.35)/.12))
        for i,s in enumerate(('MUHAMMAD ALI','ANDERSON SILVA','KHABIB','McGREGOR')):
            q=u-1.3-i*.4
            if q>0:put(img,txt(s,54,GY,OS,2),(345,790,1185,1535)[i],720+40*(1-ez(q/.3)),1,min(1,q/.25))
        k0=wt(170,'Escreve')-.15-(t-u)
        if u>k0:
            y=880+80*(1-back((u-k0)/.4));shape(img,BQ,470,y-85,(246,246,248),min(.97,(u-k0)/.2));cv2.circle(img,(565,int(y)),46,RED,-1,cv2.LINE_AA);put(img,txt('?',60,WH,IN,0,0),565,y)
            s='Escreve o nome aqui embaixo';n=int(max(0,(u-k0-.35)*22));s2=s[:n]
            if s2.strip():put(img,txt(s2,50,(25,25,28),IN,0,0),650,y,1,1,'l')
    return img
def card(img,t,c):
    n=next(x for x in IT if x['k']=='card' and x['id']==c);u=t-n['t'];d=n['d'];img=(img*.42).astype(np.uint8)
    al=min(1,u/.07+.3)*min(1,max(0,(d-u)/.1));sc=1+1.0*(1-min(1,u/.13))**3+.03*u
    put(img,txt(str(n['num']),760,(150,14,18),sh=0),W/2,H/2-10,1.1-.05*u,al*.8);put(img,txt(n['tit'],250,WH),W/2,H/2+10,sc,al);w=560*ez((u-.15)/.3);rect(img,W/2-w,H/2+190,W/2+w,H/2+200,RED,al);return img
def lut(fn,bw,dk):
    if os.path.exists(fn):return
    n=33;g=np.linspace(0,1,n,dtype=np.float32);b,gg,r=np.meshgrid(g,g,g,indexing='ij');f=np.stack([r,gg,b],-1).reshape(-1,3)
    l=(f@np.array([.3,.59,.11],np.float32))[:,None]
    if bw:f=l*np.array([1.02,1,.97])
    else:
        r_=np.clip((f[:,:1]-np.maximum(f[:,1:2],f[:,2:3]))*2.6,0,1);f=l+(f-l)*(.50+.70*r_)
    f=np.clip(f,0,1);f=np.clip((f-.03)*1.14,0,1)**.92;c=f*f*(3-2*f);f=.42*f+.58*c
    if not bw:f=f*np.array([1.05,.985,.95])+(1-f)*np.array([.012,.002,.004])
    if dk:f=f*.72
    f=np.clip(f,0,1);open(fn,'w').write(f'LUT_3D_SIZE {n}\n'+'\n'.join('%.5f %.5f %.5f'%tuple(v) for v in f)+'\n')
for q_ in(0,1):
    for z_ in(0,1):lut(f'g{q_}{z_}.cube',q_,z_)
yy_,xx_=np.mgrid[0:H,0:W]
MU_=tl['mus']
def pulso(t):
    m=[x for x in MU_ if x[0]<=t+.02]
    if not m or any(a<=t<=b for a,b in SECO):return 0
    t0,p=m[-1][0],m[-1][4];P=p*2 if p<.45 else p;u=(t-t0)%P;return math.exp(-u*8)
NOVO={round(round(x['t']*FPS)/FPS,6) for x in IT if x['k']=='nar'}
def job(o):
    i=o['i'];a,z=round(o['a']*FPS),round(o['b']*FPS);n=z-a;out=f'seg4/{i:04d}.mp4';s=o['src'];f=o['f'];d=o['b']-o['a'];pr=None
    if s!='X':
        w,h,x,y=o['cr'] if o.get('cr') else TI if 't' in f and s in '12' else (NW if s=='1' and 430<o['st']<1110 else (384,216,48,46) if s=='F' and 116<o['st']<123 else (690,388,270,97) if s=='N' and 103<o['st']<120 else CR[s]);v=o['v'];S_=SRC[s.upper()]
        g=f"lut3d=g{int('b' in f)}{int('d' in f)}.cube"
        vf=(['bwdif=mode=send_frame'] if s=='S' else [])+[f'crop={w}:{h}:{x}:{y}']+(['hqdn3d=2:1.5:4:4'] if w<1200 else [])+([f'setpts=PTS/{v}'] if v!=1 else [])+(['scale=960:540','minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=fdiff'] if v<.7 else [f'fps={FPS}'])+[f'scale={W}:{H}:flags=bicubic','unsharp=7:7:.85:3:3:0',g,'vignette=PI/4.5','noise=alls=5:allf=t']
        pr=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',f"{o['st']:.3f}",'-t',f'{n/FPS*v+.4:.3f}','-i',S_,'-an','-vf',','.join(vf),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if s=='X' and o['gx'] in BGV:
        q,st,ln,bl=BGV[o['gx']];w,h,x,y=CR[q];v=min(1,ln/(d+.1));pr2=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',str(st),'-t',str(ln),'-i',SRC[q],'-an','-vf',f'crop={w}:{h}:{x}:{y},setpts=PTS/{v},fps=30,scale={W}:{H}:flags=bicubic'+(f',gblur={bl*2}' if bl else ''),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    else:pr2=None
    e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-g','60','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-threads','2','-video_track_timescale','15360',out],stdin=subprocess.PIPE)
    rng=np.random.default_rng(i);last=None;got=0;zi=i%3;base={0:1.02,1:1.32,2:1.13}[int(o.get('pun') or 0)];ox=(rng.random()-.5)*2*(base-1.02)*W*.28;HT=[0.]*('!' in f)+list(o.get('hits') or []);flp='!' in f and (o.get('m') or round(o['a'],6) in NOVO)
    for j in range(n):
        t=(a+j)/FPS;u=j/FPS
        if pr:
            b=pr.stdout.read(W*H*3)
            if len(b)==W*H*3:last=np.frombuffer(b,np.uint8).reshape(H,W,3);got+=1
            if last is None:raise RuntimeError(f"{o} {pr.stderr.read()[-300:]}")
            r=j/max(1,n);CALM_=any(a_<=t<=b_ for a_,b_ in SECO);A_=.055 if CALM_ else min(.13,.10*max(.7,n/FPS));zz=base+(A_*r if zi!=1 else A_*(1-r))+(0 if o.get('card') else .055*pulso(t));w_=0 if CALM_ else 1;dx=w_*(9*math.sin(t*5.1+i)+5*math.sin(t*11.3));dy=w_*(6*math.sin(t*4.3+2*i)+4*math.sin(t*9.7));k=0
            for h in HT:
                if 0<=u-h+1e-6<.6:k=max(k,math.exp(-(u-h)*9))
            k2=max([g_*math.exp(-(t-e_)*11) for e_,g_ in BUMP if 0<=t-e_+1e-6<.5] or [0])*.55;K=max(k,k2)
            if K>.02:zz+=.11*K;dx+=rng.normal()*24*K;dy+=rng.normal()*18*K
            e_=0
            if u<.17 and not CALM_ and not o.get('card') and not o.get('hits'):
                e_=(1-u/.17)**2
                if i%4==1 and not o.get('pun') and '!' not in f:dx+=(1 if i%8==1 else -1)*W*.30*e_
                else:zz+=.17*e_;e_=0
            M=np.float32([[zz,0,W/2*(1-zz)+dx+ox],[0,zz,H/2*(1-zz)+dy]]);img=cv2.warpAffine(last,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
            if e_>.05:img=cv2.blur(img,(int(190*e_)|1,1))
            ca=int(12*k)
            if ca>1:img=np.stack([np.roll(img[...,0],ca,1),img[...,1],np.roll(img[...,2],-ca,1)],-1)
            fl_=max([.5*math.exp(-(u-h)*30) for h in HT if 0<=u-h+1e-6<.2] or [0])
            if flp and j<2:fl_=(.7,.38)[j]
            if fl_>.02:img=cv2.addWeighted(img,1-fl_,np.full_like(img,255),fl_,0)
            if o.get('card'):img=card(np.ascontiguousarray(img),t,o['card'])
        else:
            if pr2:
                b=pr2.stdout.read(W*H*3)
                if len(b)==W*H*3:globals()['CUR']=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)
            else:globals()['CUR']=None
            img=gfx(o['gx'],u,d,t);ZG=1+.0075*u
            if o['gx'] not in('fim','exodus','exodus2'):img=cv2.warpAffine(img,np.float32([[ZG,0,W/2*(1-ZG)],[0,ZG,H/2*(1-ZG)]]),(W,H))
        
        if t>END-1.2:img=(img*max(0,(END-t)/1.2)).astype(np.uint8)
        if not o.get('card'):
            img=np.ascontiguousarray(img)
            br=max([min(1,max(0,(t-a_)/.35),1)*min(1,max(0,(b_-t)/.3)) for a_,b_ in BARS if a_<=t<=b_] or [0])
            if br>0:h_=int(92*br);img[:h_]=0;img[-h_:]=0
            over(img,t)
        e.stdin.write(img.tobytes())
    if pr:pr.kill()
    e.stdin.close();e.wait();return i,n,got
if __name__=='__main__':
    os.makedirs('seg4',exist_ok=True);A=sys.argv[1:]
    if A and A[0]=='falta':L=[o for o in SHT if not os.path.exists(f"seg4/{o['i']:04d}.mp4")]
    else:L=[SHT[int(x)] for x in A] if A else SHT
    k=0
    with ProcessPoolExecutor(4) as ex:
        for i,n,g in ex.map(job,L):
            k+=1
            if SHT[i]['src']!='X' and g<n-2:print('curto',i,g,n,flush=True)
            if k%50==0:print(k,flush=True)
    print('fim',len(L))
