import json,re,numpy as np,collections,os
from dados import *
FPS=30;q=lambda t:round(t*FPS)/FPS
P={o['id']:o for o in json.load(open('voz/par3.json'))};BT=json.load(open('../w/beats.json'))
it=[];mus=[];t=PRE;grid=None
def cue(k,t):
    global grid
    if k in CUE:
        f,o,g=CUE[k];b,ph,_=BT.get(f,(100,0,0));p=60/b;o=max(0,ph+round((o-ph)/p)*p)
        if f in CALM:p=.55
        if p>.62:p/=2
        grid=(t,p);mus.append([round(t,3),f,round(o,3),g,round(p,4)])
snap=lambda t:t if not grid else grid[0]+round((t-grid[0])/grid[1])*grid[1]
cue(7,t);t+=.35
for n in range(7,146):
    if n in CARDS:
        k,ti=CARDS[n];t=snap(t+.5);cue(f'C{k}',t);it.append(dict(k='card',id=f'C{k}',num=k,tit=ti,t=t,d=CARD));t+=CARD+.08
    if n>7:cue(n,t)
    o=P[n];it.append(dict(k='nar',id=n,t=t,d=o['d'],pos=o['pos'],w=[[w,round(t+a,3),round(t+z,3)] for w,a,z in o['w']]))
    t+=o['d']+(.62 if n in L1 else .44)
    if n in(10,15,20,58,79,87,111,130):t+=.35
    if n in(114,):t+=.5
    if n in(115,117,118,140):t+=.6
    if n in XS:
        k=XS[n];s=Q[k];d=sum(z-a for a,z in s[1]);it.append(dict(k='som',id=k,t=t,d=d));t+=d+.4
    if n in M:
        nm,p,K,tx=M[n];K=K.split();t=snap(t+.1);cue(nm,t);p=max(1,round(p/grid[1]))*grid[1];it.append(dict(k='mont',id=nm,t=t,d=len(K)*p,p=p,K=K));t+=len(K)*p+.12
END=t+3.4
it=[{a:(round(b,3) if isinstance(b,float) else b) for a,b in x.items()} for x in it]
json.dump(dict(it=it,END=END,mus=mus),open('tl.json','w'),ensure_ascii=False);IT=it
# ---- cenas
BY={}
for f in os.listdir('cen'):BY[f[:-5]]=[tuple(x) for x in json.load(open('cen/'+f))]
FI=set('belf fin top wei fry u64 u67 u73 u77 u82 u90 p25 p26 p21 sho w2 box pr sem'.split())
LIM=dict(fin=[31,48,64,70,97,101,127,130,163,170,182,202,238,242,279,301,327,361],top=[41,118,161,187,228,275,350,409,461,537,600],pr=[97.8,131,158.5,183,190],u73=[2092],u67=[],b11=[])
BAD=dict(belf=[(311,400)],wei=[(478,999)],u67=[(1255,1290),(1380,1450)],u77=[(845,880),(1070,1100),(1590,1620),(1780,1800)],u90=[(900,983),(1565,1622),(1240,1275)],fin=[(27.4,28.4),(48.6,50),(127,130)],p25=[(0,170),(195,212)],p21=[(0,30)],fry=[(0,1)])
used=collections.Counter()
def scene(s,z):
    c=[x for x in BY.get(s,[]) if x[0]-.25<=z+.2<=x[1]];return min(c,key=lambda x:x[1]-x[0]) if c else None
def tok(x):
    m=re.match(r'(\w+):([\w.]+?)([~btdx]*)(?:@(.+?)(\d?))?$',x);return m[1],m[2],m[3],m[4],int(m[5] or 1)
def beats(a,b):
    m=[x for x in mus if x[0]<=a+.05];t0,p=(m[-1][0],m[-1][4]) if m else (0,.4);k=np.arange(np.ceil((a-t0)/p),np.floor((b-t0)/p)+1);return t0+k*p
sh=[]
def add(a,b,s,st,f='',pun=0,v=1.,**k):sh.append(dict(a=q(a),b=q(b),src=s,st=round(st,3),v=round(v,3),f=f,pun=pun,**k))
AV=[]
def place(a,b,s,ss,f,pun=0,skip=0.,**k):
    L=q(b)-q(a);c=scene(s,ss);v=.55 if '~' in f and L>1.6 else 1.
    if 'x' in f or not c:
        if not c and 'x' not in f:AV.append(('sem cena',s,ss))
        add(a,b,s,ss+skip,f,pun,v,**k);return
    A,B=c[0]+.06,c[1]-.1;st=max(A,min(ss+skip-(.0 if '~' in f else .1),B-L*v))
    if B-A<L*v:
        st=A;v=max(.36,(B-A)/L)
        if (B-A)/L<.36:AV.append(('curta',s,ss,round(B-A,2),round(L,2),k))
    used[(s,c[0])]+=1;add(a,b,s,st,f,pun,v,**k)
def near(s,ss,need):
    if s not in FI:return []
    c0=scene(s,ss);R=[];lim=LIM.get(s,[]);seg=lambda z:sum(z>=l for l in lim)
    for x in BY[s]:
        a,b,l,m,sd=x
        if c0 and x[0]==c0[0]:continue
        if l<16 or sd<11 or b-a<need*.8 or seg(a)!=seg(ss) or any(u<=a<=v for u,v in BAD.get(s,[])):continue
        d=a-ss
        if -14<d<28:R.append((used[(s,a)]*3+abs(d)/9+(.7 if d<0 else 0)-min(m,12)/14,a,b))
    return sorted(R)
for k,x in enumerate(IT):
    a=q(x['t']) if k else PRE;b=q(IT[k+1]['t']) if k+1<len(IT) else q(END)
    if x['k']=='card':
        s,ss,f,_,_=tok(CB[x['id']]);place(a,b,s,float(ss),f,card=x['id']);continue
    if x['k']=='mont':
        for j,y in enumerate(x['K']):
            s,ss,f,_,_=tok(y);u=a+j*x['p'];z=b if j==len(x['K'])-1 else a+(j+1)*x['p'];place(u,z,s,float(ss),f,m=x['id'],j=j)
        continue
    if x['k']=='som':
        s,seg=Q[x['id']][:2];tt=x['t']
        for i,(u,v) in enumerate(seg):
            z=tt+v-u;t0=a if i==0 else tt;t1=b if i==len(seg)-1 else z;add(t0,t1,s,u-(tt-t0),'Q',0,1.,som=x['id']);tt=z
        continue
    pid=x['id'];K=SH[pid].split();n=len(K);T=[None]*n;T[0]=a;cl=lambda w:re.sub(r"[^\w']",'',w)
    for i,y in enumerate(K):
        _,_,_,an,nth=tok(y)
        if an and i:
            c=[w[1] for w in x['w'] if cl(w[0])==an]
            if len(c)<nth:print('FALTA',pid,an,nth,' '.join(cl(w[0]) for w in x['w']));continue
            T[i]=q(c[nth-1]-.08)
    T.append(b)
    for i in range(n):
        if T[i] is None:
            j=i
            while T[j] is None:j+=1
            T[i]=T[i-1]+(T[j]-T[i-1])/(j-i+1)
    for i in range(n-1):
        if T[i+1]-T[i]<.75:AV.append(('curto',pid,K[i],round(T[i+1]-T[i],2)))
    tg=3.6 if pid in L1 else 2.1;mx=4.8 if pid in L1 else 3.1
    for i,y in enumerate(K):
        s,ss,f,_,_=tok(y);L=T[i+1]-T[i]
        if s=='X':add(T[i],T[i+1],'X',0,f,gx=ss);continue
        if ss=='hen1':ss=HEN
        ss=float(ss);n_=1 if L<=mx or '~' in f and L<5.6 else max(1,int(round(L/tg)));C=[T[i]]
        for j in range(1,n_):
            g=T[i]+L*j/n_;B=[z for z in beats(T[i]+.8,T[i+1]-.8) if abs(z-g)<.35];C.append(min(B,key=lambda z:abs(z-g)) if B else g)
        C.append(T[i+1]);place(C[0],C[1],s,ss,f)
        for j in range(1,len(C)-1):
            N=near(s,ss,C[j+1]-C[j])
            if N and N[0][0]<4:place(C[j],C[j+1],s,N[0][1]+.15,f.replace('~',''))
            else:place(C[j],C[j+1],s,ss,f,2 if j%2 else 0,skip=(C[j]-C[0])+1.)
for i,o in enumerate(sh):o['i']=i
PT={('cd',284.95):(0,.9),('rio', 6316.233):(.07,.97),('u67', 2532.9):(.07,.97),('like', 91.497):(.07,.97),('like', 127.83):(.07,.97),('u64',228.233):(.33,.78),('sho',4819.9):(.1,.8),('p25',184.0):(.08,1),('hof',21.23):(.05,.94),('hof',1.083):(.05,.94),('rio',7926.66):(0,.78),('like',51.59):(0,.88),('like',20.13):(0,.82),('prom',2.79):(0,.93)}
for o in sh:
    if (o['src'],o['st']) in PT:a_,b_=PT[o['src'],o['st']];o['st']=round(o['st']+a_,3);o['v']=round(o['v']*b_,3)
for u,v in zip(sh,sh[1:]):
    if abs(u['b']-v['a'])>.001:print('BURACO',u,v)
json.dump(sh,open('sh.json','w'));d=np.array([o['b']-o['a'] for o in sh])
print(len(sh),'planos media',d.mean().round(2),'mediana',np.median(d).round(2),'min',d.min().round(2),'fim',int(END//60),round(END%60,1),'>4.6',[(o['i'],o['src'],o.get('gx',o.get('som','')),round(o['b']-o['a'],1)) for o in sh if o['b']-o['a']>4.6])
for a in AV:print(*a)
print('mais usadas',[(k[0],k[1],n) for k,n in used.most_common(60) if n>2])
