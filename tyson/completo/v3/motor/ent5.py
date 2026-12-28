import re,json
from r5 import IT,Q,EV
import json as _j;END=_j.load(open('tl5.json'))['END']
f=lambda t:f'{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t%1*1000):03}'
P3=json.load(open('voz3/par3.json'));IT0=[dict(k='nar',id=0,w=[[w,t0+a/T,t0+z/T] for w,a,z in P3[k]['w']]) for k,(t0,T) in enumerate(((15.75,1.10),(21.65,1.08),(25.7,1),(30.2,1),(42.15,1),(52.4,1)))]
L=[[2.15,3.95,'Senhoras e senhores, apresentando…'],[4.0,8.3,'IRON MIKE TYSON!'],[35.15,38.2,'“…e o mais jovem e NOVO campeão mundial'],[38.2,39.7,'dos pesos-pesados…'],[39.78,41.68,'MICHAEL TYSON!”'],[46.45,49.15,'“A única coisa que pode vencer'],[49.15,52.05,'Mike Tyson… é o próprio Mike Tyson.”']]
CP=[(57.5,'O menino dos pombos')]
for x in IT0+IT:
    if x['k']!='nar':continue
    w=x['w'];c=[]
    for i,q in enumerate(w):
        c.append(q);s=' '.join(a[0] for a in c)
        if i==len(w)-1 or (len(s)>28 and re.search(r'[.!?:,]$',q[0])) or len(s)+len(w[i+1][0])>62:L.append([c[0][1],max(c[-1][2],c[0][1]+.7),s]);c=[]
L+=[[a,b-.02,s] for a,b,s,k in EV if k=='sub'];L.sort()
for a,b in zip(L,L[1:]):a[1]=min(a[1],b[0]-.02)
open('legendas_tyson.srt','w').write('\n'.join(f"{i}\n{f(a)} --> {f(b)}\n"+(s if len(s)<42 else re.sub(r'^(.{%d,}?) '%(len(s)//2-4),r'\1\n',s,count=1))+'\n' for i,(a,b,s) in enumerate(L,1)))
m=lambda t:f'{int(t//60):02}:{int(t%60):02}'
print('\n'.join(['00:00 Iron Mike Tyson']+['00:57 O menino dos pombos']+[m(x['t'])+' '+x['tit'].capitalize() for x in IT if x['k']=='card']));print(len(L),'legendas',min(b-a for a,b,_ in L),round(END))
