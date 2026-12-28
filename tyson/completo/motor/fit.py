import json,re,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from plan import SRC,Q
from shots import SH
FPS=30
PIP={'1':[(1265,1410),(1500,1752),(3515,3962),(7465,7575),(7922,8030),(8255,8510),(8660,8692),(9138,9240),(9328,9525),(9725,9760),(10076,10112)],'2':[(1414,1465),(1500,1562),(2484,2607)]}
CB={'C1':'1:661','C2':'F:777','C3':'B:101','C4':'S:33','C5':'F:3284','C6':'F:5411','C7':'J:200','C8':'L:2176','C9':'N:92','C10':'1:8177'}
tl=json.load(open('tl.json'));it=tl['it'];END=tl['END'];q=lambda t:round(t*FPS)/FPS
sh=[]
def tok(x):
    m=re.match(r'(\w):([\w.]+?)([!~btdx]*)(?:@(.+))?$',x);return m[1],m[2],m[3],m[4]
for k,x in enumerate(it):
    a=q(x['t']) if k else 0.;b=q(it[k+1]['t']) if k+1<len(it) else q(END)
    if x['k']=='card': sh.append(dict(a=a,b=b,src=CB[x['id']][0],ss=float(CB[x['id']][2:]),f='',card=x['id']));continue
    if x['k']=='som' and x['id'] not in SH:
        s,seg,_,_=Q[x['id']];t=x['t'];T=[]
        for i,(u,v) in enumerate(seg): T.append((t,u,v));t+=v-u
        for i,(t0,u,v) in enumerate(T):
            z=q(T[i+1][0]) if i+1<len(T) else b;t0=a if i==0 else q(t0);u=u-(x['t']-a) if i==0 else u
            n=max(1,round((z-t0)/3.4)) if s!='B' and s!='S' and s!='J' else 1
            sh+= [dict(a=q(t0+(z-t0)*j/n),b=q(t0+(z-t0)*(j+1)/n),src=s,ss=u+q((z-t0)*j/n),f='',fix=1,pun=j%2) for j in range(n)]
        continue
    K=SH[x['id']].split();n=len(K);T=[None]*n;T[0]=a
    ws=x.get('w',[])
    for i,y in enumerate(K):
        an=tok(y)[3]
        if an: T[i]=q(next(w[1] for w in ws if re.sub(r"[^\w']",'',w[0])==an)-.08)
    T.append(b)
    i=0
    while i<n:
        j=i+1
        while T[j] is None:j+=1
        for m in range(i+1,j):
            g=T[i]+(T[j]-T[i])*(m-i)/(j-i)
            c=[w[1] for w in ws if abs(w[1]-g)<.45];T[m]=q(min(c,key=lambda v:abs(v-g))-.05) if c else q(g)
        i=j
    for i,y in enumerate(K):
        s,ss,f,_=tok(y);L=T[i+1]-T[i];parts=1 if s in 'X' or '~' in f else max(1,int(np.ceil((L-.4)/3.0)))
        for p in range(parts):
            u,v=q(T[i]+L*p/parts),q(T[i]+L*(p+1)/parts)
            if s=='X': sh.append(dict(a=u,b=v,src='X',ss=ss,f=f))
            else: sh.append(dict(a=u,b=v,src=s,ss=float(ss),f=f if p==0 else f.replace('!',''),sub=p,off=u-q(T[i]),tot=L,pun=p%2))
def look(o):
    if o['src']=='X' or o.get('fix'):return o
    s=o['src'].upper();v=.5 if '~' in o['f'] else 1.;D=o.get('tot',o['b']-o['a'])*v;ss=o['ss'];lo=max(0,ss-3)
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(lo),'-t',str(D+7),'-i',SRC[s],'-an','-vf','fps=30,scale=48:27,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,27,48).astype(float)
    d=np.abs(np.diff(g,axis=0)).mean((1,2));c=[i+1 for i in range(len(d)) if d[i]>14 and d[i]>=2.2*np.median(d[max(0,i-8):i+9])+2]
    e=[0]+c+[len(g)];p=int((ss-lo)*30)+6;k=next((i for i in range(len(e)-1) if e[i]<=p<e[i+1]),len(e)-2);A,Z=e[k]/30+.07,e[k+1]/30-.07
    if k+1==len(e)-1: Z+=.07
    L=Z-A;w=v
    if 'x' in o['f']:o['st']=round(ss+o.get('off',0),3);o['v']=1.;o['lum']=99;return o
    if L>=D: st=min(max(A,ss-lo),Z-D)
    elif L>=.55*D: st=A;w=v*L/D
    else: st=max(A,min(ss-lo,Z-D)) if Z-D>A else A;o['w']='corte no meio'
    o['st']=round(lo+st+o.get('off',0)*w,3);o['v']=round(w,3)
    y=g[int(st*30):int((st+D)*30)+1].mean() if len(g) else 0;o['lum']=round(float(y),1);return o
if __name__=='__main__':
    import os
    C=json.load(open('fc.json')) if os.path.exists('fc.json') else {}
    kk=lambda o:json.dumps([o['src'],o['ss'],o['f'],round(o['b']-o['a'],3),round(o.get('off',0),3),round(o.get('tot',0),3)])
    with ThreadPoolExecutor(8) as ex: 
        def L(o):
            k=kk(o)
            if k in C:o.update(C[k]);return o
            r=look(dict(o));C[k]={q:r[q] for q in('st','v','lum','w') if q in r};return r
        sh=list(ex.map(L,sh))
    json.dump(C,open('fc.json','w'))
    for i,o in enumerate(sh):
        o['i']=i;s=o['src']
        if o.get('fix'):o['st']=o['ss'];o['v']=1.
        if s in PIP and any(a<=o['st']<=b for a,b in PIP[s]):o['f']+='t'
    json.dump(sh,open('sh.json','w'))
    d=[o['b']-o['a'] for o in sh];print(len(sh),'planos; mediana',np.median(d).round(2),'min',min(d).__round__(2),'max',max(d).__round__(2))
    print('curtos',[(o['i'],round(o['b']-o['a'],2)) for o in sh if o['b']-o['a']<.6]);print('corte',[(o['i'],o['src'],o['ss']) for o in sh if o.get('w')]);print('escuros',[(o['i'],o['src'],o['ss'],o['lum']) for o in sh if o.get('lum',99)<9])
