import json,re,numpy as np,collections
from plan3 import SRC,Q,M,PRE
from shots import SH
from fit import PIP
from voz3 import L1,L3
FPS=30;tl=json.load(open('tl3.json'));IT=tl['it'];END=tl['END'];MU=tl['mus'];q=lambda t:round(t*FPS)/FPS
NB=json.load(open('nb.json'));BAN=set("27 31 37 42 43 124 129 150 153 204 205 666 682 709 713 724 725 722 732 736 740 744 779 786 789 794 796 800 838 848 850 860 874 884 892 893 908 911 914 922 926 929 953 957 970 988 985 991 992 995 996 1002 1004 1015 1018 1027 1029 1033 1034 1036 1041 1045 1047 1048 1050 1051 1052 1054 1056 1057 1069 1070 1079 1083 1085 1087 1088 1089 1396 1425 1441 1442 1459 1410 1411 1430 1432 688 704 733 739 804 790 844 1058 1059 1060 1066 154 156 247 248 249 226 227 229 230 231 357 358 360 477 485 491 521 522 520 524 434 432 464 460 1019 1020 1008 1424 1426 1440 1455 968 512 514 513".split());BAN=set(map(int,BAN))
FI='BSDHJLUR';BY=collections.defaultdict(list)
for i,(s,a,b,l,m,sd) in enumerate(NB):BY[s].append((a,b,i,l,m,sd))
used=collections.Counter()
def scene(s,t):
    c=[x for x in BY[s] if x[0]-.25<=t+.2<=x[1]];return min(c,key=lambda x:x[1]-x[0]) if c else None
def tok(x):
    m=re.match(r'(\w):([\w.]+?)([!~btdx]*)(?:@(.+))?$',x);return m[1],m[2],m[3],m[4]
QB={'pombo':'Q 1:534 Q 1:670 Q Q','respeito':'Q 1:968 Q Q 1:1036 Q Q','estomago':'Q F:368 Q F:428! Q Q F:365 Q','maluco':'Q Q F:1458 Q Q 1:1036 Q','tijolo':'Q Q Q Q Q','cus':'Q Q Q F:1757 Q Q Q Q','perdi':'Q Q Q Q Q','criancas':'Q F:2236 Q Q','medo':'Q Q Q Q Q Q Q Q Q Q','monstros':'Q 1:8890 Q','fe':'Q D:2388 Q D:2397 Q F:1782 Q','estrela':'Q Q F:5410 Q','revidar':'Q J:1228 Q Q Q','nunca_bati':'Q Q Q Q','nao_sou':'Q 1:7942 Q Q Q','so_ele':'B:754.6 1:8176 1:8214 1:8189','so_ele_2':'B:754.6 1:8176 1:8214 B:142.3','douglas':'D:2357! D:2360 D:2363 D:2369 D:2378 D:2405 D:2411 D:2366','berbick':'Q','campeao':'Q Q Q','spinks':'Q','mordida':'Q','toquio_8':'Q','toquio_ko':'Q','lewis_ko':'Q'}
HIT=dict(berbick=[552.35],spinks=[95.0,109.75],toquio_8=[1955.75],toquio_ko=[2333.35,2334.6,2335.35,2336.0],lewis_ko=[2170.9],mordida=[1199.2],tijolo=[1595.6])
CB={'C2':'F:777 F:1452 F:806 F:492 F:1766','C3':'1:2354! F:1704! B:101 1:2390! F:1826!','C4':'S:33 F:2396! S:95! F:2140 S:109.7!','C5':'F:3234 F:3284 D:108 D:565! D:2340','C6':'F:5331 F:4211 F:5350 F:5410 2:6756','C7':'J:200 2:3425! H:597! J:960! J:1228','C8':'L:2176 2:8476 J:1648 L:1656! N:93','C9':'N:93 1:9015 N:29.5 1:10175 N:108','C10':'1:8177 1:3411 B:755 1:8189 1:8214'}
sh=[]
def grid(t):
    m=[x for x in MU if x[0]<=t+.05];return (m[-1][0],m[-1][4]) if m else (0,.4)
def beats(a,b):
    t0,p=grid(a);k=np.arange(np.ceil((a-t0)/p),np.floor((b-t0)/p)+1);return t0+k*p
def add(a,b,s,st,f='',pun=0,v=1.,**k):
    s0=s.upper()
    if 't' not in f and s in PIP and any(u<=st<=z for u,z in PIP[s]):f+='t'
    sh.append(dict(a=q(a),b=q(b),src=s,st=round(st,3),v=round(v,3),f=f,pun=pun,**k))
def place(a,b,s,ss,f,pun=0,skip=0.,**k):
    """cena exata em volta de ss, sem corte interno"""
    L=q(b)-q(a);c=scene(s.upper(),ss);v=.5 if '~' in f else 1.
    if 'x' in f or not c:add(a,b,s,ss+skip,f,pun,v,**k);return
    A,B=c[0]+.04,c[1]-.06;st=max(A,min(ss+skip,B-L*v))
    if B-A<L*v:st=A;v=max(.5,(B-A)/L)
    used[(s.upper(),c[2])]+=1;add(a,b,s,st,f,pun,v,**k)
def near(s,ss,fight):
    c0=scene(s,ss);R=[]
    for a,b,i,l,m,sd in BY[s]:
        if c0 and i==c0[2]:continue
        if l<14 or sd<9 or b-a<.62 or (i in BAN and s not in FI):continue
        if s=='F' and 3400<a<5230:continue
        d=a-ss
        if (-1<d<9 if fight else -7<d<9):R.append((used[(s,i)]*4+abs(d)/6+(1.2 if d<0 else 0)-min(m,12)/14,a,b,i))
    return sorted(R)
def split(a,b,tg):
    L=b-a;n=max(1,int(round(L/tg)));B=beats(a+.3,b-.3);T=[a]
    for j in range(1,n):
        g=a+L*j/n;c=[x for x in B if abs(x-g)<max(.22,grid(a)[1]*.55)];x=min(c,key=lambda x:abs(x-g)) if c else g
        if x-T[-1]>=.42 and b-x>=.42:T.append(x)
    return T+[b]
for k,x in enumerate(IT):
    a=q(x['t']) if k else PRE;b=q(IT[k+1]['t']) if k+1<len(IT) else q(END)
    if x['k'] in('mont','card'):
        K=(x['K'] if x['k']=='mont' else CB[x['id']].split());p=x.get('p') or (b-a)/len(K)
        for j,y in enumerate(K):
            s,ss,f,_=tok(y);u=a+j*p;z=b if j==len(K)-1 else a+(j+1)*p
            place(u,z,s,float(ss),f,j%2 and '!' not in f,m=x['id'],**({'card':x['id']} if x['k']=='card' else {}))
        continue
    if x['k']=='som':
        s,seg,_,_=Q[x['id']];K=QB[x['id']].split();tt=x['t'];E=[]
        for u,v in seg:E.append((tt,u,v));tt+=v-u
        if K==['Q']:
            for i,(t0,u,v) in enumerate(E):
                z=E[i+1][0] if i+1<len(E) else b;t0_=a if i==0 else t0;u_=u-(x['t']-a) if i==0 else u
                add(t0_,z,s,u_,'Q',0,1.,hits=[round(h-u_,3) for h in HIT.get(x['id'],[]) if u<=h<=v])
            continue
        n=len(K);T=[a+(b-a)*j/n for j in range(n)]+[b]
        for i,(t0,u,v) in enumerate(E[1:],1):   # troca de segmento cai num corte
            j=min(range(1,n),key=lambda j:abs(T[j]-t0));T[j]=t0
        T=sorted(T)
        for j,y in enumerate(K):
            if y=='Q':
                m=(T[j]+.02);t0,u,v=[e for e in E if e[0]<=max(m,E[0][0])+.01][-1];add(T[j],T[j+1],s,u+T[j]-t0,'Q',j%2,1.,hits=[round(h-(u+T[j]-t0),3) for h in HIT.get(x['id'],[]) if 0<=h-(u+T[j]-t0)<T[j+1]-T[j]])
            else:
                s2,ss,f,_=tok(y);place(T[j],T[j+1],s2,float(ss),f)
        continue
    pid=x['id'];K=SH[pid].split();n=len(K);T=[None]*n;T[0]=a;ws=x['w'];cl=lambda w:re.sub(r"[^\w']",'',w)
    for i,y in enumerate(K):
        an=tok(y)[3]
        if an and i:T[i]=q(next(w[1] for w in ws if cl(w[0])==an)-.06)
    T.append(b);i=0
    while i<n:
        j=i+1
        while T[j] is None:j+=1
        for m in range(i+1,j):
            g=T[i]+(T[j]-T[i])*(m-i)/(j-i);B=[z for z in beats(T[i]+.4,T[j]-.4) if abs(z-g)<.3];T[m]=min(B,key=lambda z:abs(z-g)) if B else g
        i=j
    tg=2.5 if pid in L1 else .85 if pid in L3 else 1.2
    for i,y in enumerate(K):
        s,ss,f,_=tok(y)
        if s=='X':add(T[i],T[i+1],'X',0,f,gx=ss);sh[-1]['a']=q(T[i]);continue
        ss=float(ss);S=s.upper();C=[T[i],T[i+1]] if '~' in f and pid not in L3 else split(T[i],T[i+1],tg);fight=S in FI or '!' in f
        for j in range(len(C)-1):
            if j==0:place(C[0],C[1],s,ss,f);continue
            N_=near(S,ss,fight);N_=[z for z in N_ if z[2]-z[1]>=(C[j+1]-C[j])*.8]
            if 'x' in f:N_=[]
            if N_ and (j%2 or fight) and N_[0][0]<5:
                _,A,B,_i=N_[0];place(C[j],C[j+1],s,A+min(.15,(B-A)/6),'!' if fight and pid in L3 and j%2==0 else '',fil=1)
            else:place(C[j],C[j+1],s,ss,f.replace('!',''),1 if j%2 else 2,skip=C[j]-C[0]+.35,fil=1)
for i,o in enumerate(sh):o['i']=i
for a_,b_ in zip(sh,sh[1:]):
    if abs(a_['b']-b_['a'])>.001:print('BURACO',a_,b_)
json.dump(sh,open('sh3f.json','w'))
d=np.array([o['b']-o['a'] for o in sh]);print(len(sh),'planos | media',d.mean().round(2),'mediana',np.median(d).round(2),'min',d.min().round(2),'| <.4:',(d<.4).sum(),'| >3.5:',[(o['i'],o['src'],round(o['b']-o['a'],1)) for o in sh if o['b']-o['a']>3.5])
for A,B in((57,211),(211,385),(385,560),(560,740),(740,900),(900,1130),(1130,1260),(1260,1500)):
    e=[o['b']-o['a'] for o in sh if A<=o['a']<B];print(A,B,round(np.mean(e),2),end=' | ')
