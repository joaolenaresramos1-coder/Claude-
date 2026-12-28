import re,json
from r2 import IT,Q,EV
from plan import END
f=lambda t:f'{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t%1*1000):03}'
L=[]
for x in IT:
    if x['k']!='nar':continue
    w=x['w'];c=[]
    for i,q in enumerate(w):
        c.append(q);s=' '.join(a[0] for a in c)
        if i==len(w)-1 or (len(s)>28 and re.search(r'[.!?:,]$',q[0])) or len(s)+len(w[i+1][0])>62:L.append([c[0][1],max(c[-1][2],c[0][1]+.7),s]);c=[]
L+=[[a,b-.02,s] for a,b,s,k in EV if k=='sub'];L.sort()
for a,b in zip(L,L[1:]):a[1]=min(a[1],b[0]-.02)
open('legendas_tyson.srt','w').write('\n'.join(f"{i}\n{f(a)} --> {f(b)}\n"+(s if len(s)<42 else re.sub(r'^(.{%d,}?) '%(len(s)//2-4),r'\1\n',s,count=1))+'\n' for i,(a,b,s) in enumerate(L,1)))
m=lambda t:f'{int(t//60):02}:{int(t%60):02}'
print('\n'.join(['00:00 Iron Mike Tyson']+[m(x['t'])+' '+x['tit'].capitalize() for x in IT if x['k']=='card']));print(len(L),'legendas',min(b-a for a,b,_ in L),round(END))
