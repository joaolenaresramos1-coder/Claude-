import json,bisect,numpy as np,collections
from voz3 import L1,L3
FPS=30;q=lambda t:round(t*FPS)/FPS
tl=json.load(open('tl3.json'));IT=tl['it'];S=json.load(open('sh3f.json'));PN={o['id']:o for o in json.load(open('voz5/par3.json'))}
A=json.load(open('sh3.json'));assert len(A)==len(S) and all(a['src']==b['src'] and abs(a['st']-b['st'])<.01 for a,b in zip(A,S)),'diverge do corte revisado'
# --- nova linha do tempo: voz mais solta e mais respiro
KO=[57.5];KN=[57.5];t=57.5;N=[]
for i,x in enumerate(IT):
    y=dict(x);prev=IT[i-1] if i else None
    g=x['t']-(prev['t']+prev['d'] if prev else 57.5)
    if prev and prev['k']=='nar' and x['k'] in('nar','som'):g=max(g,.52 if prev['id'] in L1 else .40)
    if prev and prev['k']=='som':g=max(g,.35)
    t+=g;y['t']=round(t,3)
    if x['k']=='nar':
        p=PN[x['id']];y.update(d=round(p['d'],3),pos=p['pos'],w=[[w,round(t+a,3),round(t+z,3)] for w,a,z in p['w']])
    KO+=[x['t'],x['t']+x['d']];KN+=[y['t'],y['t']+y['d']];t+=y['d'];N.append(y)
END=t+3.4;KO.append(tl['END']);KN.append(END);M=lambda z:float(np.interp(z,KO,KN))
MU=[[round(M(m[0]),3)]+m[1:] for m in tl['mus']]
json.dump(dict(it=N,END=END,mus=MU),open('tl5.json','w'),ensure_ascii=False)
# --- cenas
BY=collections.defaultdict(list)
for s,a,b,*_ in json.load(open('nb.json')):BY[s].append((a,b))
def scene(s,z):
    c=[x for x in BY[s.upper()] if x[0]-.25<=z+.2<=x[1]];return min(c,key=lambda x:x[1]-x[0]) if c else None
def item(z):return [x for x in IT if x['t']-.35<=z][-1]
from ov3 import MT
R=[];mt=[o for o in S]
i=0
def cap(o,x):
    if x['k']=='som':return 3.6
    return 4.6 if x['id'] in L1 else 2.5 if x['id'] in L3 else 3.1
while i<len(S):
    o=S[i];x=item(o['a']+.02)
    if o.get('m'):   # montagem/cartao: metade dos planos
        j=i
        while j<len(S) and S[j].get('m')==o['m']:j+=1
        G=S[i:j];gr=[]
        if x['k']=='card':gr=[(0,len(G))]
        else:
            m=MT[x['id']];ed=[(a,z) for a,z,_,_ in m] if m!='cont' else []
            k=0
            for a,z in ed+[(len(G),len(G))]:
                if k<a:gr.append((k,a))
                if a<z:gr.append((a,z))
                k=z
        for a,z in gr:
            n=max(1,min(2,z-a)) if x['k']=='card' else max(1,(z-a+1)//2)
            T=np.linspace(G[a]['a'],G[z-1]['b'],n+1)
            for k in range(n):
                c=dict(G[a+min(z-a-1,round(k*(z-a)/n))]);c['a'],c['b']=float(T[k]),float(T[k+1]);c['pun']=0;R.append(c)
        i=j;continue
    c=dict(o);i+=1
    while i<len(S) and not S[i].get('m') and not c.get('hits') and c['src']!='X':
        p=S[i];y=item(p['a']+.02)
        if y is not x or p['src']=='X' or p.get('hits') or p.get('fix'):break
        same=p['src']==c['src'] and abs(p['st']-(c['st']+(p['a']-c['a'])*c['v']))<.9
        if not(p.get('fil') or(x['k']=='som' and same)):break
        L=M(p['b'])-M(c['a']);sc=scene(c['src'],c['st'])
        if L>cap(c,x):break
        if x['k']=='som' and 'Q' in c['f']:
            if not(same and 'Q' in p['f']):break
        elif not sc or sc[1]-sc[0]-.12<L*min(c['v'],1)*.8:break
        c['b']=p['b'];i+=1
    R.append(c)
out=[]
for o in R:
    L0=o['b']-o['a'];o['a'],o['b']=q(M(o['a'])),q(M(o['b']));L=o['b']-o['a']
    if o['src']!='X' and 'Q' not in o['f'] and not o.get('hits'):
        sc=scene(o['src'],o['st'])
        if sc and 'x' not in o['f'] and not o.get('fix'):
            a,b=sc[0]+.04,sc[1]-.08;o['st']=round(max(a,min(o['st'],b-L*o['v'])),3)
            if b-a<L*o['v']:o['v']=round(max(.5,(b-a)/L),3)
        elif L>L0:o['v']=round(max(.4,o['v']*L0/L),3)
    o['pun']=0 if 'Q' not in o['f'] else int(bool(o['pun']));o.pop('fil',0);o.pop('fix',0);out.append(o)
for k,o in enumerate(out):o['i']=k
for a,b in zip(out,out[1:]):
    if abs(a['b']-b['a'])>.001:print('BURACO',a['i'],a['b'],b['a'])
json.dump(out,open('sh5.json','w'));d=np.array([o['b']-o['a'] for o in out])
print(len(out),'planos media',d.mean().round(2),'mediana',np.median(d).round(2),'min',d.min().round(2),'<.7:',(d<.7).sum(),'| fim',int(END//60),round(END%60,1),'| >4.5',[(o['i'],o['src'],round(o['b']-o['a'],1)) for o in out if o['b']-o['a']>4.5])
for f in range(57,int(END),190):print(f,round(np.mean([o['b']-o['a'] for o in out if f<=o['a']<f+190]),2),end=' | ')
