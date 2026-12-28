import subprocess,numpy as np,json,glob
from concurrent.futures import ThreadPoolExecutor
def f(p):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',p,'-frames:v','4','-vf','scale=64:36,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,36,64).astype(float);return p,g[0].mean(),g[1].mean(),np.abs(g[0]-g[1]).mean(),np.abs(g[2]-g[1]).mean()
with ThreadPoolExecutor(4) as e:
    for r in e.map(f,sorted(glob.glob('seg/*.mp4'))+sorted(glob.glob('ab/seg/*.mp4'))):
        if r[3]>8 and r[3]>4*r[4]+2:print(r[0],*[round(x,1) for x in r[1:]])
