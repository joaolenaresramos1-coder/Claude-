import numpy as np,cv2,subprocess,sys,os,glob,json,re,math
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ProcessPoolExecutor
from dados import SRC,Q,OV,L1,M
cv2.setNumThreads(1)
F=glob.glob('/root/.claude/plugins/synced/*/documentario-negocios/skills/documentario-negocios/assets/fontes')[0]
W,H,FPS=1920,1080,30
RED=(226,24,28);WH=(255,255,255);GY=(205,205,205)
tl=json.load(open('tl.json'));IT=tl['it'];END=tl['END'];SHT=json.load(open('sh.json'))
E7=(1240,698,20,11)
CR=dict(belf=(1880,1058,20,11),wei=(1880,1058,20,11),w2=(1880,1058,20,11),fin=(1880,1058,20,11),top=(1880,1058,20,11),hof=(1880,1058,20,11),u64=E7,u67=E7,u73=E7,u77=E7,u82=E7,u90=E7,u97=E7,pr=E7,mino=E7,grif=E7,prom=E7,b1=E7,b2=E7,b6=E7,b8=E7,b10=E7,b11=E7,b13=E7,b16=E7,rio=(770,433,30,46),p25=(600,337,23,60),p26=(600,337,20,62),p21=(590,332,17,62),sho=(440,247,10,36),fry=(300,169,8,20),box=(300,169,14,50),taty=(600,337,20,60),wm=(780,439,20,40),sem=(1540,866,190,0),like=(832,468,10,6))
from src import FT
CR.update({k:(1920,1080,0,0) for k in FT})
CR.update(spk=(480,270,16,46),tkd=(400,225,40,110),chn=(352,198,80,60),cd=(600,337,20,11),dzf=(480,270,16,6),dz=(1040,585,120,12),mj=(700,394,10,3),hr=(620,349,10,6),bg=(1680,945,120,30),bi=(452,254,30,6),cpc=(820,461,14,2),brn=(440,248,10,30),est=(1160,652,60,20),adf=(1050,590,30,40),adr=(1050,590,30,40),jp=(1240,698,20,11),pol=(1880,1058,20,11),
hf=(720,405,0,40),hh=(720,405,0,30),ho=(720,405,0,30),hn=(480, 270, 0, 19),ja=(860,484,83,0),jb=(1000,563,15,8),jc=(780,439,120,0),ort=(540,304,0,165),wk=(1040,585,200,0),wr=(1240,698,20,11),wi=(1240,698,20,11))
def crop(s,t):
    if s=='spk' and 1083.4<t<1087:return (480,270,16,0)
    if s=='spk' and 1050<t<1055:return (480,270,16,8)
    if s=='fin' and t<27.5:return (1400,788,260,50)
    if s=='pr' and t<28:return (960,540,0,0)
    if s=='rio' and t<6440:return (590,332,105,60)
    if s=='rio' and 6920<t<6935:return (670,377,20,6)
    return CR[s]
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
        s,seg,sub,who=Q[x['id']][:4];t=x['t'];tot=sum(b-a for a,b in seg)
        for a_,b_,z in sub:
            c=t
            for u_,v_ in seg:
                if u_-.05<=a_<v_:EV.append((c+a_-u_,c+min(b_,v_)-u_-.02,z,'sub'))
                c+=v_-u_
        if who:EV.append((t+.1,t+min(4.,tot),who,'who'))
    if x['k']=='mont':
        tx=M[next(k for k in M if M[k][0]==x['id'])][3]
        if tx:EV+=[(x['t']+i*x['p'],x['t']+(i+1)*x['p'],f'{i+1}|{z}','lst') for i,z in enumerate(tx)]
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
CT=(wt(80,'like')-.25,wt(80,'inscreve')-.1,next(x['t']+x['d'] for x in IT if x['k']=='nar' and x['id']==80));CS=wt(80,'lembrança')+.2
CQ=(wt(144,'onde')-.05,next(x['t']+x['d'] for x in IT if x['k']=='nar' and x['id']==144)+.25)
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
    u=(t-a-.4)/max(.5,z-a-1.2);W3=['Na sala, com o meu pai','No bar, com a turma','Acordei a casa toda!'];k=min(2,int(max(0,u)*3));v=max(0,u)*3-k;s=W3[k][:max(0,int(min(1,v*1.7)*len(W3[k])+.5))]
    if s:put(img,txt(s,56,(25,25,28),IN,0,0),650,y,1,1,'l')
    if int(t*3)%2==0 or v<.6:
        w=(txt(s,56,(25,25,28),IN,0,0)[1].shape[1]-100) if s else 0;rect(img,656+w,y-34,661+w,y+34,(60,60,64))
def slam(t,a,b,big=1.7,out=.12):
    u=t-a;p=min(1,u/.3);return 1+(big-1)*(1-p)**3+.02*u,min(1,u/.18)*min(1,max(0,(b-t)/.2))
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
        elif st=='lst':
            n,m=s.split('|');u=t-a;dark_bottom(img);al=min(1,u/.08);put(img,txt(m,170,WH),W/2,905,1.0+.03*(1-ez(u/.3)),al);put(img,txt(f'{n}ª VITÓRIA',54,RED if n=='16' else (232,232,232),IN),W/2,765,1,al)
        elif st=='cont':
            u=t-a;n=int(s);put(img,txt(s,640,RED if n==12 else WH),W/2,460,1,1);put(img,txt('NO 1º ROUND',150,WH),W/2,890)
        elif st in('x','xr'):
            sc,al=slam(t,a,b,2.4);put(img,txt(s,480,RED if st=='xr' else WH),W/2,H/2+150,sc,al)
        else:
            sc,al=slam(t,a,b,1.22,.18);n=s.count('\n');sz=(300 if len(s)<=7 else 250 if len(s)<=10 else 205) if n==0 else 185;put(img,txt(s,sz,RED if st=='bigr' else WH),W/2,(850 if n==0 else 760),sc,al)
    cta(img,t);coment(img,t)
# ---------- quadros gráficos ----------
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rad=np.clip(1-np.sqrt(((xx-W/2)/1250)**2+((yy-H/2)/800)**2),0,1)
BG=(np.stack([18+30*rad,16+8*rad,18+9*rad],-1)).astype(np.uint8);BG[::4]=(BG[::4]*.86).astype(np.uint8)
def fmt(v):return f'{int(v):,}'.replace(',','.')
BGV=dict(chonan=('p25',990,5.5,8),golpes=('fin',246,8,8),diaz=('hof',21.6,1.5,9),doping=('sem',402,8,14),bisping=('sem',643.6,6,9),cormier=('sem',721,7,9),adesanya=('hof',30,1.2,8),hall=('sem',757,6,9),chavez=('box',231,6,5),ortiz=('box',300,3,5),paul=('box',610,6,5),woodley=('box',571,5,5),hof=('hof',5.4,2.4,9),policia=('sem',49.5,1.4,9))
CUR=None
VS=dict(chonan=('RYO CHONAN','PRIDE  ·  JAPÃO, 31 DE DEZEMBRO DE 2004','DERROTA  ·  FINALIZAÇÃO, 3º ROUND',(32,'Uma'),0),
diaz=('NICK DIAZ','LAS VEGAS  ·  31 DE JANEIRO DE 2015',None,None,0),
bisping=('MICHAEL BISPING','LONDRES  ·  27 DE FEVEREIRO DE 2016','JOELHADA VOADORA NO FIM DO 3º ROUND',(124,'joelhada'),1),
cormier=('DANIEL CORMIER','UFC 200  ·  LAS VEGAS, 9 DE JULHO DE 2016','2 DIAS DE AVISO  ·  DERROTA POR PONTOS',(125,'dois'),0),
adesanya=('ISRAEL ADESANYA','MELBOURNE  ·  FEVEREIRO DE 2019',None,None,0),
hall=('URIAH HALL','LAS VEGAS  ·  31 DE OUTUBRO DE 2020',None,None,0),
chavez=('CHÁVEZ JR.','GUADALAJARA  ·  19 DE JUNHO DE 2021',None,None,0),
ortiz=('TITO ORTIZ','SETEMBRO DE 2021  ·  BOXE',None,None,0),
paul=('JAKE PAUL','OUTUBRO DE 2022  ·  BOXE','DERROTA POR PONTOS, AOS 47 ANOS',(133,'pontos'),0),
woodley=('TYRON WOODLEY','MIAMI  ·  DEZEMBRO DE 2025',None,None,0))
def gfx(k,u,d,t):
    img=BG.copy();o=min(1,u/.2)
    if CUR is not None and k in BGV:img=np.clip(CUR.mean(2,keepdims=True)*np.array([.40,.31,.30],np.float32)+BG*.42,0,255).astype(np.uint8)
    if k in VS:
        n,sb,rs,w,vd=VS[k];x=ez(u/.5);put(img,txt('ANDERSON SILVA',150,WH),W/2-700*(1-x),330,1,x);put(img,txt('x',100,RED),W/2,480,1,o);put(img,txt(n,190,WH),W/2+700*(1-x),650,1,x);put(img,txt(sb,46,(226,226,226),IS),W/2,825,1,min(1,max(0,(u-.35)/.35)))
        if rs:
            q=t-wt(*w)
            if q>0:put(img,txt(rs,56,(236,72,66) if not vd else WH,IN),W/2,925,1,min(1,q/.3))
    elif k=='golpes':
        a=ez((t-wt(72,'duzentos')+.1)/1.0);b=ez((t-wt(72,'duzentos',2)+.1)/1.2);put(img,txt('GOLPES SOFRIDOS POR ANDERSON SILVA',50,GY,IS),W/2,170,1,o)
        for y,l,v,p,c in((400,'TODAS AS LUTAS ANTERIORES NO UFC, SOMADAS',208,a,(196,196,200)),(730,'SÓ NAQUELA NOITE, CONTRA SONNEN',289,b,RED)):
            q=min(1,p*4)
            if q<=0:continue
            put(img,txt(l,44,WH,IS),230,y-112,1,q,'l');rect(img,230,y-60,230+1130*v/289*p,y+60,c,q);put(img,txt(str(int(round(v*p))),150,c if c==RED else WH),230+1130*v/289*p+40,y,1,q,'l')
    elif k=='doping':
        put(img,txt('COMISSÃO ATLÉTICA DE NEVADA  ·  AGOSTO DE 2015',46,GY,IS),W/2,190,1,o)
        for i,(s_,w) in enumerate((('1 ANO DE SUSPENSÃO',(122,'suspensão')),('US$ 380.000 DE MULTA',(122,'trezentos')),('A VITÓRIA APAGADA',(122,'vitória')))):
            q=t-wt(*w)+(.55 if i==0 else .05)
            if q>0:put(img,txt(s_,150,WH if i<2 else RED),W/2-60*(1-ez(q/.4)),390+i*205,1,min(1,q/.3))
    elif k=='hof':
        put(img,txt('HALL DA FAMA DO UFC',170,WH),W/2,300,1,o)
        for i,(s_,q_) in enumerate((('2023','ANDERSON SILVA'),('2024','A LUTA CONTRA CHAEL SONNEN'))):
            q=u-.35-i*(max(.5,wt(135,'segunda')-wt(135,'Duas')))
            if q>0:put(img,txt(s_,130,RED),330,540+i*200,1,min(1,q/.3),'l');put(img,txt(q_,60,WH,IN),660,545+i*200,1,min(1,q/.3),'l')
    elif k=='policia':
        put(img,txt('ACADEMIA DE POLÍCIA',210,WH),W/2,460,1+.05*(1-ez(u/.5)),o);put(img,txt('BEVERLY HILLS, CALIFÓRNIA  ·  2026',60,(226,226,226),IS),W/2,680,1,min(1,max(0,(u-.4)/.4)));z=420*ez((u-.2)/.5);rect(img,W/2-z,595,W/2+z,603,RED)
    elif k=='fim':
        g=globals().setdefault('_fim',None)
        if g is None:
            b=subprocess.run(['ffmpeg','-v','error','-ss','243.7','-i',SRC['belf'],'-frames:v','1','-vf','scale=1920:1080,hue=s=0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
            g=globals()['_fim']=(np.frombuffer(b,np.uint8).reshape(H,W,3)*.27).astype(np.uint8)
        zz=1.04+.012*u;img=cv2.warpAffine(g,np.float32([[zz,0,W/2*(1-zz)],[0,zz,H/2*(1-zz)]]),(W,H))
        k1=wt(145,'qual')-.1-(t-u)
        if u>k1:put(img,txt('QUEM DEVE SER',150,WH),W/2,250,1+.12*(1-ez((u-k1)/.4)),min(1,(u-k1)/.25))
        k2=wt(145,'próximo')-.45-(t-u)
        if u>k2:put(img,txt('O PRÓXIMO?',300,RED),W/2,480,(1+.12*(1-ez((u-k2)/.4)))*(1+.004*u),min(1,(u-k2)/.25))
        for i,s in enumerate(('MUHAMMAD ALI','MINOTAURO','WANDERLEI','KHABIB','McGREGOR')):
            q=u-k2-.7-i*.22
            if q>0:put(img,txt(s,52,GY,OS,2),(330,680,980,1270,1570)[i],720+20*(1-ez(q/.3)),1,min(1,q/.25))
        k0=k2+1.9
        if u>k0:
            y=880+80*(1-back((u-k0)/.4));shape(img,BQ,470,y-85,(246,246,248),min(.97,(u-k0)/.2));cv2.circle(img,(565,int(y)),46,RED,-1,cv2.LINE_AA);put(img,txt('?',60,WH,IN,0,0),565,y)
            s='Escreve o nome aqui embaixo';n=int(max(0,(u-k0-.3)*24));s2=s[:n]
            if s2.strip():put(img,txt(s2,50,(25,25,28),IN,0,0),650,y,1,1,'l')
    return img
def card(img,t,c):
    n=next(x for x in IT if x['k']=='card' and x['id']==c);u=t-n['t'];d=n['d'];img=(img*.42).astype(np.uint8)
    al=min(1,u/.3)*min(1,max(0,(d-u)/.25));sc=1+.10*(1-min(1,u/.5))**3+.02*u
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
    i=o['i'];a,z=round(o['a']*FPS),round(o['b']*FPS);n=z-a;out=f'seg/{i:04d}.mp4';s=o['src'];f=o['f'];d=o['b']-o['a'];pr=None
    if s!='X':
        w,h,x,y=(700,394,66,4) if s=='like' and 'Q' in f else crop(s,o['st']);v=o['v'];S_=SRC[s]
        g=f"lut3d=g{int('b' in f)}{int('d' in f)}.cube"
        vf=(['bwdif=mode=send_frame:deint=interlaced'] if s in('sho','p21','p25','p26','box','taty','fry') else [])+[f'crop={w}:{h}:{x}:{y}']+(['hqdn3d=2:1.5:4:4'] if w<1200 else [])+([f'setpts=PTS/{v}'] if v!=1 else [])+(['scale=960:540','minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=fdiff'] if v<.7 else [f'fps={FPS}'])+[f'scale={W}:{H}:flags=bicubic','unsharp=7:7:.85:3:3:0',g,'vignette=PI/4.5','noise=alls=5:allf=t']
        pr=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',f"{o['st']:.3f}",'-t',f'{n/FPS*v+.4:.3f}','-i',S_,'-an','-vf',','.join(vf),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if s=='X' and o['gx'] in BGV:
        q,st,ln,bl=BGV[o['gx']];w,h,x,y=crop(q,st);v=min(1,ln/(d+.1));pr2=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',str(st),'-t',str(ln),'-i',SRC[q],'-an','-vf',f'crop={w}:{h}:{x}:{y},setpts=PTS/{v},fps=30,scale={W}:{H}:flags=bicubic'+(f',gblur={bl*2}' if bl else ''),'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    else:pr2=None
    e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-g','60','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-threads','2','-video_track_timescale','15360',out],stdin=subprocess.PIPE)
    rng=np.random.default_rng(i);last=None;got=0;zi=i%3;base={0:1.02,1:1.32,2:1.13}[int(o.get('pun') or 0)];ox=(rng.random()-.5)*2*(base-1.02)*W*.28;HT=[0.]*('!' in f)+list(o.get('hits') or []);flp='!' in f and (o.get('m') or round(o['a'],6) in NOVO)
    for j in range(n):
        t=(a+j)/FPS;u=j/FPS
        if pr:
            b=pr.stdout.read(W*H*3)
            if len(b)==W*H*3:last=np.frombuffer(b,np.uint8).reshape(H,W,3);got+=1
            if last is None:raise RuntimeError(f"{o} {pr.stderr.read()[-300:]}")
            r=j/max(1,n);CALM_=any(a_<=t<=b_ for a_,b_ in SECO);A_=min(.075,.028*max(1,n/FPS));zz=base+(A_*r if zi!=1 else A_*(1-r))+(0 if o.get('card') else 0);w_=0;dx=w_*(9*math.sin(t*5.1+i)+5*math.sin(t*11.3));dy=w_*(6*math.sin(t*4.3+2*i)+4*math.sin(t*9.7));k=0
            for h in HT:
                if 0<=u-h+1e-6<.6:k=max(k,math.exp(-(u-h)*9))
            k2=max([g_*math.exp(-(t-e_)*11) for e_,g_ in BUMP if 0<=t-e_+1e-6<.5] or [0])*.55;K=max(k,k2)
            K=k if o.get('hits') else 0
            if K>.02:zz+=.035*K
            e_=0
            if False and not CALM_ and not o.get('card') and not o.get('hits'):
                e_=(1-u/.17)**2
                if i%4==1 and not o.get('pun') and '!' not in f:dx+=(1 if i%8==1 else -1)*W*.30*e_
                else:zz+=.17*e_;e_=0
            M=np.float32([[zz,0,W/2*(1-zz)+dx+ox],[0,zz,H/2*(1-zz)+dy]]);img=cv2.warpAffine(last,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
            if e_>.05:img=cv2.blur(img,(int(190*e_)|1,1))
            ca=0
            if ca>1:img=np.stack([np.roll(img[...,0],ca,1),img[...,1],np.roll(img[...,2],-ca,1)],-1)
            fl_=max([.5*math.exp(-(u-h)*30) for h in HT if 0<=u-h+1e-6<.2] or [0])
            fl_=0
            if fl_>.02:img=cv2.addWeighted(img,1-fl_,np.full_like(img,255),fl_,0)
            if o.get('card'):img=card(np.ascontiguousarray(img),t,o['card'])
        else:
            if pr2:
                b=pr2.stdout.read(W*H*3)
                if len(b)==W*H*3:globals()['CUR']=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)
            else:globals()['CUR']=None
            img=gfx(o['gx'],u,d,t);ZG=1+.0075*u
            if o['gx'] !='fim':img=cv2.warpAffine(img,np.float32([[ZG,0,W/2*(1-ZG)],[0,ZG,H/2*(1-ZG)]]),(W,H))
        
        if t>END-1.2:img=(img*max(0,(END-t)/1.2)).astype(np.uint8)
        if not o.get('card'):
            img=np.ascontiguousarray(img)
            br=max([min(1,max(0,(t-a_)/.35),1)*min(1,max(0,(b_-t)/.3)) for a_,b_ in BARS if a_<=t<=b_] or [0])
            if br>0:h_=int(92*br);img[:h_]=0;img[H-h_:]=0
            over(img,t)
        e.stdin.write(img.tobytes())
    if pr:pr.kill()
    e.stdin.close();e.wait();return i,n,got
if __name__=='__main__':
    os.makedirs('seg',exist_ok=True);A=sys.argv[1:]
    if A and A[0]=='falta':L=[o for o in SHT if not os.path.exists(f"seg/{o['i']:04d}.mp4")]
    else:L=[SHT[int(x)] for x in A] if A else SHT
    k=0
    with ProcessPoolExecutor(4) as ex:
        for i,n,g in ex.map(job,L):
            k+=1
            if SHT[i]['src']!='X' and g<n-2:print('curto',i,g,n,flush=True)
            if k%50==0:print(k,flush=True)
    print('fim',len(L))
