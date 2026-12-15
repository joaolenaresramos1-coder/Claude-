# Lista os cards de imagem na linha do tempo e acusa repetições (<120 s) e uso >2x.
import json,sys
s=open(sys.argv[1]).read();tl=json.loads(s[s.index('['):]);last={};uses={}
for t0,t1,k,img in tl:
  if not img: continue
  uses[img]=uses.get(img,0)+1
  flag=' <<< REPETE <120s' if img in last and t0-last[img]<120 else ''
  print(f'{t0:7.1f} {t1:7.1f} {k:8s} {img[:50]}{flag}');last[img]=t1
for k,v in uses.items():
  if v>2: print('USO >2:',k,v)
