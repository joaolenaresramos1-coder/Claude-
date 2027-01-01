import sys,subprocess,json,numpy as np
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
S=json.load(open('sh.json'));ids=list(map(int,sys.argv[2:]))
def f(i):
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',f'seg/{i:04d}.mp4','-vf','scale=192:108','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    g=np.frombuffer(r,np.uint8).reshape(-1,108,192,3);n=len(g);k=[0,1,2]+[round(x) for x in np.linspace(4,n-3,8)]+[n-2,n-1]
    im=Image.fromarray(np.hstack([g[min(max(j,0),n-1)] for j in k]));ImageDraw.Draw(im).text((3,92),f"{i} {S[i]['src']}:{S[i]['st']} n{n}",fill=(255,255,0));return np.array(im)
with ThreadPoolExecutor(4) as e:Image.fromarray(np.vstack(list(e.map(f,ids)))).save(sys.argv[1],quality=85)
