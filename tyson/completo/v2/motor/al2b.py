import json,re,unicodedata,difflib,wave,numpy as np
T=open('/home/user/Claude-/tyson/completo/v2/narracao.txt').read().strip().split('\n\n')
nz=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
R=[(pi,wi,w) for pi,p in enumerate(T,1) for wi,w in enumerate(p.split())]
W=sorted(sum([json.load(open(f'voz3/w{i}.json')) for i in range(4)],[]))
W=[w for w in W if nz(w[2])]
a=[nz(r[2]) for r in R];b=[nz(w[2]) for w in W]
tm=[None]*len(R)
for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
    if op=='equal':
        for k in range(i2-i1): tm[i1+k]=W[j1+k][:2]
    elif op=='replace':
        A,Z=W[j1][0],W[j2-1][1];n=sum(len(a[i])+1 for i in range(i1,i2));c=0
        for i in range(i1,i2): l=len(a[i])+1;tm[i]=(A+(Z-A)*c/n,A+(Z-A)*(c+l)/n);c+=l
print('sem tempo',sum(t is None for t in tm),'casadas exatas',round(sum(difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks()[k].size for k in range(len(difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks())))/len(a),3))
for i in range(len(tm)):
    if tm[i] is None:
        p=next((tm[k][1] for k in range(i-1,-1,-1) if tm[k]),0);n=next((tm[k][0] for k in range(i+1,len(tm)) if tm[k]),p+.2);tm[i]=(p,min(n,p+.3))
w=wave.open('voz3/parte0.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768.;h=240;e=20*np.log10(np.sqrt((x[:len(x)//h*h].reshape(-1,h)**2).mean(1))+1e-7)
P=[]
for pi in range(1,len(T)+1):
    ix=[k for k,r in enumerate(R) if r[0]==pi];P.append([tm[ix[0]][0],tm[ix[-1]][1],[(R[k][2],*tm[k]) for k in ix]])
# fronteiras: maior silencio entre paragrafos
B=[]
for k in range(len(P)-1):
    z,a0=P[k][1],P[k+1][0];lo,hi=int((min(z,a0)-.45)*100),int((max(z,a0)+.45)*100);q=e[lo:hi]<-42
    best=(0,lo);c=0
    for i,v in enumerate(list(q)+[False]):
        if v:c+=1
        else:
            if c>best[0]:best=(c,lo+i-c)
            c=0
    B.append((best[1]/100,(best[1]+best[0])/100))
out=[];ini=max(0,np.argmax(e>-42)/100)
for k in range(len(P)):
    s=ini if k==0 else B[k-1][1];f=B[k][0] if k<len(B) else (len(e)-np.argmax(e[::-1]>-42))/100
    out.append(dict(i=k+1,s=round(s-.04,3),e=round(f+.10,3),w=P[k][2],t=T[k]))
json.dump(out,open('voz3/par.json','w'),ensure_ascii=False)
g=[B[k][1]-B[k][0] for k in range(len(B))];print('pausas <0.15:',[(k+1,round(v,2)) for k,v in enumerate(g) if v<.15],'media',np.mean(g).round(2),'max',max(g))
d=[(o['e']-o['s'])/max(1,len(o['t'].split())) for o in out];print('s/palavra estranhos',[(o['i'],round(v,2)) for o,v in zip(out,d) if v<.24 or v>.75])
print('total falado',round(sum(o['e']-o['s'] for o in out)/60,2))
bl=[(R[i1][0],' '.join(r[2] for r in R[i1:i2]),' '.join(w[2] for w in W[j1:j2])) for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes() if op!='equal']
for q in bl: print(q)
