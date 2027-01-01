# folha previa: 1 quadro do meio de cada plano, com o paragrafo
import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
from dados import SRC
from crops import crop
import ast
S=json.load(open('sh.json'));IT=[x for x in json.load(open('tl.json'))['it']]
def pid(t):
    c=[x for x in IT if x['t']<=t+.3];return str(c[-1]['id'])
os.system(f'rm -rf pv{sys.argv[1]};mkdir pv{sys.argv[1]}')
A,Z=int(sys.argv[1]),int(sys.argv[2]);L=[o for o in S[A:Z] if o['src']!='X']
def f(k):
    o=L[k];m=o['st']+(o['b']-o['a'])/2*o['v']
    subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-ss',f'{m:.2f}','-i',SRC[o['src']],'-frames:v','1','-vf',"crop=%d:%d:%d:%d,"%crop(o['src'],o['st'])+f"scale=232:130,drawtext=text='{o['i']} p{pid((o['a']+o['b'])/2)} {o['src']}':fontcolor=yellow:fontsize=15:x=2:y=2:box=1:boxcolor=black",f'pv{sys.argv[1]}/{k:04d}.jpg'],stderr=subprocess.DEVNULL)
with ThreadPoolExecutor(2) as e:list(e.map(f,range(len(L))))
subprocess.run(['ffmpeg','-v','error','-y','-i',f'pv{sys.argv[1]}/%04d.jpg','-vf',f'tile=11x{-(-len(L)//11)}','-frames:v','1',sys.argv[3]])
