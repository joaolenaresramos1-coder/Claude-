import json,re,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from plan import SRC
from shots import SH
T=set()
for k,v in SH.items():
    for x in v.split():
        m=re.match(r'(\w):([\d.]+)',x)
        if m:T.add((m[1].upper(),float(m[2])))
for x in "N:15.8 N:19.3 N:20.4 N:22 N:23.6 N:11.9 N:35.6 N:38.6 1:9972 S:44 B:756 B:348.5 B:616 1:9942".split():T.add((x[0],float(x[2:])))
# janelas unidas por fonte
W={}
for s,t in sorted(T):
    a,b=max(0,t-9),t+13
    L=W.setdefault(s,[])
    if L and a<=L[-1][1]+2:L[-1][1]=max(L[-1][1],b)
    else:L.append([a,b])
J=[]
for s,L in W.items():
    for a,b in L:
        while b-a>120:J.append((s,a,a+121));a+=120
        J.append((s,a,b))
def f(j):
    s,a,b=j;r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',str(a),'-t',str(b-a),'-i',SRC[s],'-an','-vf','fps=20,scale=48:27:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,27,48).astype(np.float32)
    if len(g)<6:return []
    d=np.abs(np.diff(g,axis=0)).mean((1,2));c=[0]+[i+1 for i in range(len(d)) if d[i]>13 and d[i]>=2.1*np.median(d[max(0,i-8):i+9])+2]+[len(g)]
    return [(s,round(a+(u+1)/20,2),round(a+(v-1)/20,2),round(float(g[u:v].mean()),1),round(float(d[u+1:v-2].mean()) if v-u>5 else 0,1),round(float(g[u:v].std((1,2)).mean()),1)) for u,v in zip(c,c[1:]) if v-u>=12]
i=int(sys.argv[1]);J=J[i::2]
with ThreadPoolExecutor(3) as e:R=sum(e.map(f,J),[])
json.dump(R,open(f'nb{i}.json','w'));print(len(J),'janelas',round(sum(b-a for _,a,b in J)),'s',len(R),'cenas')
