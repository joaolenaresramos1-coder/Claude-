import json,subprocess,sys,os,glob
from concurrent.futures import ThreadPoolExecutor
from plan import SRC
import r2
S=json.load(open('sh.json'));it=json.load(open('tl.json'))['it'];ids=set(map(int,sys.argv[1:])) 
os.system('rm -rf cs;mkdir cs')
def who(t): x=[x for x in it if x['t']-.3<=t][-1];return str(x['id'])
def g(o):
    if o['src']=='X':return
    s=o['src'];w,h,x,y=r2.TI if 't' in o['f'] and s in '12' else (r2.NW if s=='1' and 430<o['st']<1110 else r2.CR[s]);t=o['st']+(o['b']-o['a'])*o['v']*.5
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',SRC[s.upper()],'-frames:v','1','-vf',f"crop={w}:{h}:{x}:{y},scale=176:99,drawtext=text='{o['i']} p{who(o['a']+.1)}':fontcolor=yellow:fontsize=15:x=1:y=1:box=1:boxcolor=black",f"cs/{o['i']:04d}.png"])
with ThreadPoolExecutor(6) as e:list(e.map(g,[o for o in S if not ids or o['i'] in ids]))
L=sorted(glob.glob('cs/*.png'));N=143
for k in range(0,len(L),N):
    open('cs/l.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in L[k:k+N]));subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','cs/l.txt','-vf','tile=11x13','-frames:v','1',f'cs_{k//N}.jpg'])
print(len(L))
