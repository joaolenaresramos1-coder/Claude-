import json,subprocess,sys,re,os,urllib.parse
L=sys.argv[1];LIC={4:'CC BY 2.0',5:'CC BY-SA 2.0',9:'CC0',10:'Domínio público (PDM)'}
mf=f'{L}/licencas.json';meta=json.load(open(mf)) if os.path.exists(mf) else {}
seen=set(v.get('url') for v in meta.values())
def curl(u,out=None):
  r=subprocess.run(['curl','-s','-L','--max-time','60','-A','Mozilla/5.0']+(['-o',out] if out else [])+[u],capture_output=True);return r.stdout.decode('utf8','ignore') if not out else None
for item in sys.argv[2].split(';'):
  pre,q,n=(item.split('|')+['1'])[:3] if item.count('|')==2 else item.split('|')[:3];pg=item.split('|')[3] if item.count('|')>2 else '1';n=int(n);k=0
  html=curl('https://www.flickr.com/search/?'+urllib.parse.urlencode({'text':q,'license':'4,5,9,10','sort':'relevance','page':pg}))
  for blk in html.split('"_flickrModelRegistry":"photo-lite-models"')[1:]:
    if k>=n:break
    g=lambda key:(re.search(r'"%s":"((?:[^"\\]|\\.)*)"'%key,blk) or [None,''])[1]
    lic=re.search(r'"license":(\d+)',blk)
    if not lic or int(lic.group(1)) not in LIC:continue
    m=re.search(r'"l":\{"data":\{"displayUrl":"([^"]+)"',blk) or re.search(r'"c":\{"data":\{"displayUrl":"([^"]+)"',blk)
    if not m:continue
    url='https:'+m.group(1).replace('\\/','/')
    if url in seen:continue
    title=json.loads('"'+g('title')+'"') if g('title') else '';user=json.loads('"'+(g('realname') or g('username'))+'"')
    name=f"{pre}_f{k}_{re.sub(r'[^a-z0-9]+','_',title.lower())[:36].strip('_')}.jpg"
    curl(url,f'{L}/img/{name}')
    if not os.path.exists(f'{L}/img/{name}') or os.path.getsize(f'{L}/img/{name}')<20000:
      if os.path.exists(f'{L}/img/{name}'):os.remove(f'{L}/img/{name}')
      continue
    seen.add(url);k+=1;__import__('time').sleep(12);meta[name]={'file':title,'license':LIC[int(lic.group(1))],'artist':user,'url':url,'flickr_owner':g('ownerNsid'),'flickr_id':''}
  json.dump(meta,open(mf,'w'),indent=1,ensure_ascii=False);print(q,k,flush=True)
print('FIM',len(meta))
