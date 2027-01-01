import json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
S=json.load(open('sh.json'));import sys;S=[S[int(x)] for x in sys.argv[1:]]
D={o['i']:o for o in S}
def f(o):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',f"seg/{o['i']:04d}.mp4",'-vf','scale=64:36,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,36,64).astype(float);l=g[:,8:28].mean((1,2));d=np.abs(np.diff(g[:,6:22],axis=0)).mean((1,2)) if len(g)>1 else np.zeros(1)
    c=[int(k)+1 for k in range(len(d)) if d[k]>22 and d[k]>5*np.median(d)+3]
    return o['i'],len(g),round(o['b']*30)-round(o['a']*30),l.min(),(l<9).sum(),c
with ThreadPoolExecutor(4) as e:R=list(e.map(f,S))
print('quadros errados',[r[:3] for r in R if r[1]!=r[2]],sum(r[1] for r in R)+1710)
print('escuros',[(r[0],int(r[4]),r[1],D[r[0]]['src'],D[r[0]]['st']) for r in R if r[4]>4 and D[r[0]]['src']!='X'])
print('corte interno',[(r[0],r[5],r[1],D[r[0]]['src'],D[r[0]]['st']) for r in R if r[5] and 'Q' not in D[r[0]]['f'] and not D[r[0]].get('hits') and D[r[0]]['src']!='X'])
