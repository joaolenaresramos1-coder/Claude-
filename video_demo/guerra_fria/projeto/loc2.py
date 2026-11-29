import json,subprocess,sys,re,os,urllib.parse
from concurrent.futures import ThreadPoolExecutor
L=sys.argv[1];OK=('/cph/','/ds/','/fsa/','/highsm/','/npcc/','/ppmsc/','/cwpb/','/van/')
def curl(u,out=None):
  a=['curl','-s','-L','--max-time','40']+(['-o',out] if out else [])+[u]
  r=subprocess.run(a,capture_output=True);return r.stdout
mf=f'{L}/licencas.json';meta=json.load(open(mf)) if os.path.exists(mf) else {}
seen=set(v.get('url') for v in meta.values())
def job(q):
  pre,qq,n=q;n=int(n);res=[]
  try:d=json.loads(curl('https://www.loc.gov/pictures/search/?'+urllib.parse.urlencode({'q':qq,'fo':'json','c':40})))
  except Exception:return res
  k=0
  for r in d.get('results',[]):
    if k>=n:break
    full=r.get('image',{}).get('full','')
    if not any(c in full for c in OK) or full in seen:continue
    base=re.sub(r'(_150px|r|v|t)\.jpg$','',full)
    name=f"{pre}_{k}_{re.sub(r'[^a-z0-9]+','_',r.get('title','').lower())[:40].strip('_')}.jpg"
    for suf in ('v.jpg','r.jpg'):
      curl(base+suf,f'{L}/img/{name}')
      if os.path.exists(f'{L}/img/{name}') and os.path.getsize(f'{L}/img/{name}')>30000:break
    else:
      if os.path.exists(f'{L}/img/{name}'):os.remove(f'{L}/img/{name}')
      continue
    seen.add(full);k+=1;res.append((name,{'file':r.get('title',''),'license':'Library of Congress — sem restrições conhecidas','artist':r.get('creator','') or 'Library of Congress','url':full}))
  print(qq,k,flush=True);return res
Q=[l.split('|') for l in sys.argv[2].split(';')]
with ThreadPoolExecutor(6) as ex:
  for res in ex.map(job,Q):
    for n,m in res:meta[n]=m
json.dump(meta,open(mf,'w'),indent=1,ensure_ascii=False);print('FIM',len(meta))
