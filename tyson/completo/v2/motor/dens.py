import json,numpy as np
from voz3 import L1,L3
S=json.load(open('sh3.json'));tl=json.load(open('tl3.json'));MU=tl['mus'];IT=tl['it'];FPS=30
def item(t):return [x for x in IT if x['t']-.35<=t][-1]
def beats(a,b):
    m=[x for x in MU if x[0]<=a+.05];t0,p=(m[-1][0],m[-1][4]) if m else (0,.4);k=np.arange(np.ceil((a-t0)/p),np.floor((b-t0)/p)+1);return t0+k*p
out=[]
for o in S:
    x=item(o['a']+.02);L=o['b']-o['a'];pid=x['id'];o.pop('i')
    calm=x['k']=='nar' and pid in L1
    mx=None if o['src']=='X' or o.get('m') or o.get('hits') or (x['k']=='som' and L>5) else 3.0 if calm else 1.75 if x['k']=='som' else 1.12
    if not mx or L<=mx or '~' in o['f'] and calm:out.append(o);continue
    n=int(np.ceil(L/mx));T=[o['a']]
    for j in range(1,n):
        g=o['a']+L*j/n;c=[z for z in beats(o['a']+.4,o['b']-.4) if abs(z-g)<.2];z=round((min(c,key=lambda z:abs(z-g)) if c else g)*FPS)/FPS
        if z-T[-1]>=.4 and o['b']-z>=.4:T.append(z)
    T.append(o['b'])
    for j in range(len(T)-1):
        q=dict(o,a=T[j],b=T[j+1],st=round(o['st']+(T[j]-o['a'])*o['v'],3))
        if j:q['f']=o['f'].replace('!','');q['pun']=(0 if o['pun'] else 1) if j%2 else (o['pun'] or 2)
        out.append(q)
for i,o in enumerate(out):o['i']=i
assert all(abs(a['b']-b['a'])<.001 for a,b in zip(out,out[1:]))
json.dump(out,open('sh4.json','w'));d=np.array([o['b']-o['a'] for o in out]);print(len(out),'media',d.mean().round(2),'mediana',np.median(d).round(2))
for A,B in((57,213),(213,389),(389,730),(730,921),(921,1158),(1158,1297),(1297,1510)):print(A,round(np.mean([o['b']-o['a'] for o in out if A<=o['a']<B]),2),end=' | ')
